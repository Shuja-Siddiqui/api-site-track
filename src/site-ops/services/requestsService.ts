import { and, count, desc, eq, inArray, or, sql } from "drizzle-orm";
import type { Request, Response } from "express";
import { db } from "../../db";
import { productNominals, productsInventory, users } from "../../shared/schema";
import {
  constructionSites,
  materialRequests,
  materialTotals,
  requestImages,
  requestStages,
  stageMaterials,
} from "../../shared/site-ops-schema";
import { sendSiteOpsResponse } from "../response";
import { canUserAccessSite, coerceUserId, wantsTruthyQuery } from "../utils";
import { loadFulfillmentsForRequest } from "./fulfillmentService";

const coerceInventoryProductId = (value: unknown): string | null => {
  const id = String(value ?? "").trim();
  return id || null;
};

const STAGE_NAMES = [
  "QA",
  "ACCOUNT",
  "PURCHASER",
  "SUPERVISOR",
  "RECEIVING",
  "PURCHASER_REISSUE",
  "RECEIVING_REISSUE",
] as const;
type StageName = (typeof STAGE_NAMES)[number];
type RequestStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "APPROVED"
  | "REJECTED"
  | "COMPLETED"
  | "CONFLICT";

const toFloat = (v: unknown) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const VALID_PRIORITIES = ["low", "medium", "high"];
const STEEL_SIZE_FACTOR: Record<number, number> = {
  8: 1.2125,
  6: 0.6825,
  5: 0.47,
  4: 0.3,
  3: 0.175,
  2: 0.09,
};
const roundSteelQty = (value: number) =>
  Number((Number(value || 0) + Number.EPSILON).toFixed(2));

const normalizeStatus = (status: unknown): RequestStatus => {
  if (!status) return "IN_PROGRESS";
  const value = String(status).toUpperCase().replace(/[\s-]+/g, "_");
  if (value === "PENDING") return "IN_PROGRESS";
  const allowed: RequestStatus[] = [
    "PENDING",
    "IN_PROGRESS",
    "APPROVED",
    "REJECTED",
    "COMPLETED",
    "CONFLICT",
  ];
  return (allowed.includes(value as RequestStatus) ? value : "IN_PROGRESS") as RequestStatus;
};

const normalizeStageName = (stageName: unknown): StageName | null => {
  if (!stageName) return null;
  const value = String(stageName).toUpperCase();
  return (STAGE_NAMES.includes(value as StageName) ? value : null) as StageName | null;
};

const normalizeSteelItemsPayload = (items: unknown = []) =>
  (Array.isArray(items) ? items : [])
    .map((item: any) => {
      const size = toFloat(item?.size ?? item?.steel_size ?? item?.steelSize);
      const length = toFloat(item?.length ?? item?.steel_length ?? item?.steelLength);
      const factor = (size != null && STEEL_SIZE_FACTOR[size]) || 0;
      const totalKg =
        size != null &&
        length != null &&
        size > 0 &&
        length > 0 &&
        factor > 0
          ? roundSteelQty(factor * length)
          : null;
      return { size, length, totalKg };
    })
    .filter(
      (item) =>
        item.size != null &&
        item.length != null &&
        item.totalKg != null &&
        item.size > 0 &&
        item.length > 0 &&
        item.totalKg > 0,
    );

const serializeSteelItems = (steelItes: unknown) =>
  normalizeSteelItemsPayload(Array.isArray(steelItes) ? steelItes : []);

const normalizeStageStatus = (status: unknown) => {
  const value = String(status || "PENDING").toUpperCase();
  // ISSUE is used by FE receiving "not in good condition" path.
  if (["APPROVED", "REJECTED", "PENDING", "CONFLICT", "ISSUE"].includes(value)) {
    return value;
  }
  return "PENDING";
};

const toDate = (value: unknown) => {
  if (!value) return null;
  const d = new Date(value as any);
  return Number.isNaN(d.getTime()) ? null : d;
};

const stagePayloadToRows = (requestId: number, payload: any = {}, currentUserId: string) => {
  const arrayRows = Array.isArray(payload.stages)
    ? payload.stages
        .map((item: any) => {
          const stageName = normalizeStageName(item?.stageName);
          const userId =
            coerceUserId(item?.userId ?? item?.user_id) ||
            coerceUserId(currentUserId);
          if (!stageName || !userId) return null;
          return {
            requestId,
            stageName,
            status: normalizeStageStatus(item?.status),
            comment: item?.comment || null,
            userId,
            stageImageId:
              Number(item?.stageImageId ?? item?.stage_image_id ?? item?.imageId) || null,
            receivedAt: toDate(item?.receivedAt ?? item?.received_at),
            forwardAt: toDate(item?.forwardAt ?? item?.forward_at),
          };
        })
        .filter(Boolean)
    : [];
  const deduped = new Map<string, any>();
  arrayRows.forEach((row: any) => deduped.set(row.stageName, row));
  return Array.from(deduped.values());
};

const deriveRequestStatus = (request: any, stages: any[] = []): RequestStatus => {
  if (stages.some((s) => String(s.status || "").toUpperCase() === "CONFLICT")) return "CONFLICT";
  if (stages.some((s) => String(s.status || "").toUpperCase() === "REJECTED")) return "REJECTED";
  if (
    stages.some(
      (s) =>
        String(s?.stageName || "").toUpperCase() === "RECEIVING_REISSUE" &&
        String(s?.status || "").toUpperCase() === "APPROVED",
    )
  ) {
    return "APPROVED";
  }
  if (
    stages.some(
      (s) =>
        String(s?.stageName || "").toUpperCase() === "RECEIVING" &&
        String(s?.status || "").toUpperCase() === "APPROVED",
    )
  ) {
    return "APPROVED";
  }
  const reReleasedQty = toFloat(request.reReleasedQty) ?? 0;
  const reReceivedQty = toFloat(request.reReceivedQty) ?? 0;
  if (reReleasedQty > 0 && reReceivedQty > 0 && reReceivedQty >= reReleasedQty) {
    return "APPROVED";
  }
  const releasedQty = toFloat(request.releasedQty) ?? 0;
  const receivedQty = toFloat(request.receivedQty) ?? 0;
  if (releasedQty > 0 && receivedQty > 0 && receivedQty >= releasedQty) return "APPROVED";
  return "IN_PROGRESS";
};

const serializeRequest = (request: any) => {
  const stages = Array.isArray(request?.stages) ? request.stages : [];
  const steelItem = serializeSteelItems(request?.steelItes);
  const sanitaryImage = request?.sanitaryImage || null;
  const stageWiseQty = request?.stageWiseQty || null;
  const totalMaterial = toFloat(request?.qty) ?? 0;
  const releasedQty = toFloat(request?.releasedQty) ?? 0;
  const receivedQty = toFloat(request?.receivedQty) ?? 0;
  const reReleasedQty = toFloat(request?.reReleasedQty) ?? 0;
  const reReceivedQty = toFloat(request?.reReceivedQty) ?? 0;
  const usedMaterial = receivedQty > 0 ? receivedQty : releasedQty;
  const remainingMaterial = Number(Math.max(totalMaterial - usedMaterial, 0).toFixed(6));
  const raw = String(request?.status || "IN_PROGRESS").toLowerCase();
  const receivedInGoodCondition =
    request?.receivedInGoodCondition === null ||
    request?.receivedInGoodCondition === undefined
      ? null
      : Boolean(request.receivedInGoodCondition);
  const receivingIssueReason = String(request?.receivingIssueReason || "").trim();
  const extraStageWiseQty = request?.extraStageWiseQty || null;
  return {
    ...request,
    status: raw === "pending" ? "in_progress" : raw,
    total_material: totalMaterial,
    used_material: usedMaterial,
    remaining_material: remainingMaterial,
    totalMaterial,
    usedMaterial,
    remainingMaterial,
    released_qty: releasedQty,
    received_qty: receivedQty,
    reReleasedQty,
    reReceivedQty,
    re_released_qty: reReleasedQty,
    re_received_qty: reReceivedQty,
    receivedInGoodCondition,
    received_in_good_condition: receivedInGoodCondition,
    receivingIssueReason,
    receiving_issue_reason: receivingIssueReason,
    extraStageWiseQty,
    extra_stage_wise_qty: extraStageWiseQty,
    nominalId: request?.nominalId ?? null,
    nominal_id: request?.nominalId ?? null,
    releaseAllocations: request?.releaseAllocations || null,
    release_allocations: request?.releaseAllocations || null,
    steelItem,
    steel_items: steelItem,
    sanitaryImage,
    sanitary_image: sanitaryImage,
    stageWiseQty,
    stage_wise_qty: stageWiseQty,
    stages,
  };
};

const serializeDashboardRequest = (request: any) => {
  const raw = String(request?.status || "IN_PROGRESS").toLowerCase();
  return {
    id: request?.id,
    siteRequestId: request?.siteRequestId,
    siteId: request?.siteId,
    qty: request?.qty,
    status: raw === "pending" ? "in_progress" : raw,
    stageName: request?.stageName || null,
    stageWiseQty: request?.stageWiseQty || null,
    createdAt: request?.createdAt,
    updatedAt: request?.updatedAt,
    site: request?.site ? { id: request.site.id, name: request.site.name } : null,
    product: request?.product
      ? { id: request.product.id, name: request.product.name, unit: request.product.unit }
      : null,
  };
};

/** Hard stage usage: prefer received (site intake). Fall back for legacy finals. */
const getApprovedQtyForRequest = (request: any) => {
  const received = toFloat(request?.receivedQty);
  if (received && received > 0) return received;
  const released = toFloat(request?.releasedQty);
  if (released && released > 0) return released;
  return toFloat(request?.qty) || 0;
};

/** Soft hold while request is still open (pending / in progress). */
const getHoldQtyForRequest = (request: any) => {
  const qty = toFloat(request?.qty);
  if (qty && qty > 0) return qty;
  const released = toFloat(request?.releasedQty);
  if (released && released > 0) return released;
  return 0;
};

const isOpenRequestHoldStatus = (status: unknown) => {
  const value = String(status || "").toUpperCase();
  return value === "PENDING" || value === "IN_PROGRESS";
};

const normalizeStageLabel = (value: unknown) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\bgorund\b/g, "ground");

const getStageWords = (value: unknown) =>
  normalizeStageLabel(value)
    .split(/\s+/)
    .filter(Boolean);

const scoreStageMatch = (requestStage: unknown, materialStage: unknown) => {
  const requestWords = getStageWords(requestStage);
  const materialWords = getStageWords(materialStage);
  if (!requestWords.length || !materialWords.length) return 0;
  const requestSet = new Set(requestWords);
  const shared = materialWords.filter((word) => requestSet.has(word)).length;
  const exactBonus =
    normalizeStageLabel(requestStage) === normalizeStageLabel(materialStage) ? 1 : 0;
  return shared / Math.max(requestWords.length, materialWords.length, 1) + exactBonus;
};

const resolveStageMaterialKey = (requestStage: unknown, materialStageKeys: string[]) => {
  const trimmed = String(requestStage || "").trim();
  if (!trimmed || !materialStageKeys.length) return null;
  const exact = materialStageKeys.find(
    (key) => normalizeStageLabel(key) === normalizeStageLabel(trimmed),
  );
  if (exact) return exact;
  let bestKey: string | null = null;
  let bestScore = 0;
  materialStageKeys.forEach((key) => {
    const score = scoreStageMatch(trimmed, key);
    if (score > bestScore) {
      bestScore = score;
      bestKey = key;
    }
  });
  return bestScore >= 0.5 ? bestKey : null;
};

const accumulateStageProductQty = (
  target: Map<string, number>,
  req: any,
  demandQty: number,
  materialStageKeys: string[],
  currentStage: string | null,
) => {
  if (!Number.isFinite(demandQty) || demandQty <= 0 || !req?.productId) return;

  const stageWiseQty =
    req?.stageWiseQty && typeof req.stageWiseQty === "object"
      ? (req.stageWiseQty as Record<string, unknown>)
      : null;
  const stageEntries = stageWiseQty
    ? Object.entries(stageWiseQty)
        .map(
          ([stage, qty]) =>
            [resolveStageMaterialKey(stage, materialStageKeys), toFloat(qty) || 0] as const,
        )
        .filter(([stage, qty]) => Boolean(stage) && qty > 0)
    : [];

  if (stageEntries.length > 0) {
    const stageWiseTotal = stageEntries.reduce((sum, [, qty]) => sum + qty, 0);
    const ratio = stageWiseTotal > 0 ? demandQty / stageWiseTotal : 1;
    stageEntries.forEach(([stage, qty]) => {
      const mapKey = `${String(stage).toUpperCase()}::${req.productId}`;
      const normalizedQty = Number((qty * ratio).toFixed(6));
      target.set(
        mapKey,
        Number((Number(target.get(mapKey) || 0) + normalizedQty).toFixed(6)),
      );
    });
    return;
  }

  const resolvedStage = resolveStageMaterialKey(currentStage, materialStageKeys);
  const stageKey = resolvedStage ? String(resolvedStage).toUpperCase() : "";
  if (!stageKey) return;
  const mapKey = `${stageKey}::${req.productId}`;
  target.set(
    mapKey,
    Number((Number(target.get(mapKey) || 0) + demandQty).toFixed(6)),
  );
};

const normalizeConstructionStageStatus = (status: unknown) => {
  const raw = String(status || "").trim().toLowerCase();
  if (raw === "completed") return "completed";
  if (raw === "in progress" || raw === "in_progress") return "in_progress";
  if (raw === "not started" || raw === "not_started") return "not_started";
  return raw;
};

const isConstructionStageCompleted = (section: any) =>
  normalizeConstructionStageStatus(section?.status) === "completed";

const findCompletedStageInRequest = (stageMaterial: any, stageWiseQty: any) => {
  const stageData = stageMaterial?.data;
  if (!stageData || typeof stageData !== "object") return null;
  if (!stageWiseQty || typeof stageWiseQty !== "object") return null;
  const materialStageKeys = Object.keys(stageData);
  const completedKeys = new Set(
    Object.entries(stageData)
      .filter(([, section]) => isConstructionStageCompleted(section))
      .map(([key]) => key),
  );
  for (const requestedStage of Object.keys(stageWiseQty)) {
    if (completedKeys.has(requestedStage)) return requestedStage;
    const resolved = resolveStageMaterialKey(requestedStage, materialStageKeys);
    if (resolved && completedKeys.has(resolved)) return resolved;
  }
  return null;
};

const isRequestQtyCommitted = (request: any) => {
  const status = String(request?.status || "").toUpperCase();
  if (status === "REJECTED") return false;
  return status === "APPROVED" || status === "CONFLICT" || status === "COMPLETED";
};

/**
 * Stage trail:
 * - used_qty / approved_qty = hard deduct after receiving (finalized requests)
 * - reserved_qty = soft hold for open pending/in-progress requests
 * - remaining_material = estimated − used
 * - available_pool = remaining − reserved (what the next request can take)
 * Product inventory is NOT held here; Procure deducts batches on booking/dispatch.
 */
export async function recalculateSiteStageUsage(siteId: number) {
  const [site] = await db
    .select({ currentStage: constructionSites.currentStage })
    .from(constructionSites)
    .where(eq(constructionSites.id, siteId))
    .limit(1);
  const currentStage = site?.currentStage || null;

  const [stageMaterial] = await db
    .select()
    .from(stageMaterials)
    .where(eq(stageMaterials.siteId, siteId))
    .limit(1);
  if (!stageMaterial?.data) return;

  const stageData = JSON.parse(JSON.stringify(stageMaterial.data || {}));
  const materialStageKeys = Object.keys(stageData);

  const siteRequests = await db
    .select({
      productId: materialRequests.productId,
      qty: materialRequests.qty,
      releasedQty: materialRequests.releasedQty,
      receivedQty: materialRequests.receivedQty,
      stageName: materialRequests.stageName,
      stageWiseQty: materialRequests.stageWiseQty,
      status: materialRequests.status,
    })
    .from(materialRequests)
    .where(
      and(
        eq(materialRequests.siteId, siteId),
        inArray(materialRequests.status, [
          "PENDING",
          "IN_PROGRESS",
          "APPROVED",
          "CONFLICT",
          "COMPLETED",
        ]),
      ),
    );

  const approvedByStageProduct = new Map<string, number>();
  const reservedByStageProduct = new Map<string, number>();

  siteRequests.forEach((req) => {
    if (isRequestQtyCommitted(req)) {
      accumulateStageProductQty(
        approvedByStageProduct,
        req,
        getApprovedQtyForRequest(req),
        materialStageKeys,
        currentStage,
      );
      return;
    }
    if (isOpenRequestHoldStatus(req.status)) {
      accumulateStageProductQty(
        reservedByStageProduct,
        req,
        getHoldQtyForRequest(req),
        materialStageKeys,
        currentStage,
      );
    }
  });

  Object.keys(stageData).forEach((stageKey) => {
    const section = stageData[stageKey];
    if (!section || !Array.isArray(section.items)) return;
    const normalizedStageKey = String(stageKey || "").toUpperCase();
    section.items = section.items.map((item: any) => {
      const totalQty = toFloat(item.qty) || 0;
      const mapKey = `${normalizedStageKey}::${item.productId}`;
      const usedQty = Number(approvedByStageProduct.get(mapKey) || 0);
      const remaining = Number(Math.max(totalQty - usedQty, 0).toFixed(6));
      const rawReserved = Number(reservedByStageProduct.get(mapKey) || 0);
      const reservedQty = Number(Math.min(Math.max(rawReserved, 0), remaining).toFixed(6));
      const availablePool = Number(Math.max(remaining - reservedQty, 0).toFixed(6));
      return {
        ...item,
        used_qty: usedQty,
        approved_qty: usedQty,
        reserved_qty: reservedQty,
        remaining_material: remaining,
        available_pool: availablePool,
      };
    });
    stageData[stageKey] = section;
  });

  await db
    .update(stageMaterials)
    .set({ data: stageData, updatedAt: new Date() })
    .where(eq(stageMaterials.siteId, siteId));

  const totalsMap = new Map<string, any>();
  Object.values(stageData || {}).forEach((stage: any) => {
    (stage?.items || []).forEach((item: any) => {
      const productId = coerceInventoryProductId(item?.productId);
      if (!productId) return;
      const qty = toFloat(item?.qty) || 0;
      const usedQty = toFloat(item?.approved_qty ?? item?.used_qty) || 0;
      const reservedQty = toFloat(item?.reserved_qty) || 0;
      const purchaseQty = toFloat(item?.purchase_qty) || 0;
      const amount = toFloat(item?.amount) || 0;
      const rate = toFloat(item?.rate) || 0;
      const prev = totalsMap.get(productId) || {
        productId,
        quantity: 0,
        used_qty: 0,
        approved_qty: 0,
        reserved_qty: 0,
        purchase_qty: 0,
        amount: 0,
        rate: 0,
      };
      totalsMap.set(productId, {
        ...prev,
        quantity: Number((prev.quantity + qty).toFixed(6)),
        used_qty: Number((prev.used_qty + usedQty).toFixed(6)),
        approved_qty: Number((prev.approved_qty + usedQty).toFixed(6)),
        reserved_qty: Number((prev.reserved_qty + reservedQty).toFixed(6)),
        purchase_qty: Number((prev.purchase_qty + purchaseQty).toFixed(6)),
        amount: Number((prev.amount + amount).toFixed(6)),
        rate: rate || prev.rate,
      });
    });
  });

  const materialTotalData = Array.from(totalsMap.values()).map((row) => {
    const remaining = Number(
      Math.max((row.quantity || 0) - (row.used_qty || 0), 0).toFixed(6),
    );
    const reserved = Number(Math.min(row.reserved_qty || 0, remaining).toFixed(6));
    return {
      ...row,
      reserved_qty: reserved,
      remaining_material: remaining,
      available_pool: Number(Math.max(remaining - reserved, 0).toFixed(6)),
    };
  });

  const [existingTotal] = await db
    .select({ id: materialTotals.id })
    .from(materialTotals)
    .where(eq(materialTotals.siteId, siteId))
    .limit(1);
  if (existingTotal) {
    await db
      .update(materialTotals)
      .set({ data: materialTotalData, updatedAt: new Date() })
      .where(eq(materialTotals.siteId, siteId));
  } else {
    await db.insert(materialTotals).values({
      siteId,
      data: materialTotalData,
      file_name: "Auto Synced",
    });
  }
}

async function hydrateRequest(row: any) {
  const productId = coerceInventoryProductId(row.productId);
  const nominalId = Number(row.nominalId);
  const [[site], productRows, nominalRows, stages, fulfillments] = await Promise.all([
    db
      .select({
        id: constructionSites.id,
        name: constructionSites.name,
        status: constructionSites.status,
        accountReceivableId: constructionSites.accountReceivableId,
      })
      .from(constructionSites)
      .where(eq(constructionSites.id, row.siteId))
      .limit(1),
    productId
      ? db
          .select({
            id: productsInventory.id,
            name: productsInventory.name,
            unit: productsInventory.unit,
            company_name: productsInventory.company_name,
            brand: productsInventory.brand,
            nominal_id: productsInventory.nominal_id,
          })
          .from(productsInventory)
          .where(eq(productsInventory.id, productId))
          .limit(1)
      : Promise.resolve([] as any[]),
    Number.isFinite(nominalId) && nominalId > 0
      ? db
          .select({
            id: productNominals.id,
            name: productNominals.name,
            unit: productNominals.unit,
          })
          .from(productNominals)
          .where(eq(productNominals.id, nominalId))
          .limit(1)
      : Promise.resolve([] as any[]),
    db.select().from(requestStages).where(eq(requestStages.requestId, row.id)),
    loadFulfillmentsForRequest(row.id).catch(() => []),
  ]);
  const product = productRows[0] || null;
  const nominal = nominalRows[0] || null;
  const userIds = [...new Set(stages.map((s) => s.userId))];
  const userRows = userIds.length
    ? await db
        .select({ id: users.id, name: users.name, role: users.role })
        .from(users)
        .where(inArray(users.id, userIds))
    : [];
  const userMap = new Map(userRows.map((u) => [u.id, u]));
  return {
    ...row,
    site: site
      ? {
          ...site,
          account_receivable_id: site.accountReceivableId ?? null,
        }
      : null,
    product: product
      ? product
      : nominal
        ? {
            id: `nominal:${nominal.id}`,
            name: nominal.name,
            unit: nominal.unit || "",
            company_name: null,
            isNominal: true,
            nominal_id: nominal.id,
          }
        : null,
    nominal: nominal || null,
    fulfillments: Array.isArray(fulfillments) ? fulfillments : [],
    stages: stages.map((s) => ({
      ...s,
      user: userMap.get(s.userId)
        ? {
            id: userMap.get(s.userId)!.id,
            name: userMap.get(s.userId)!.name,
            role: String(userMap.get(s.userId)!.role).toLowerCase(),
          }
        : null,
    })),
  };
}

async function ensureSiteAccess(req: Request, res: Response, siteId: number) {
  const allowed = await canUserAccessSite({
    userId: String(req.siteOpsUser?.id || ""),
    role: String(req.siteOpsUser?.role || ""),
    siteId,
  });
  if (!allowed) {
    sendSiteOpsResponse(req, res, {
      status: 403,
      message: "You do not have access to this site's material requests",
    });
    return false;
  }
  return true;
}

export const requestsService = {
  uploadSanitaryImage: async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const file = (req as any).file || (req as any).files?.image;
      let buffer: Buffer | null = null;
      let mimeType = "image/webp";
      let fileNameIn = String(body.fileName || `sanitary-${Date.now()}.webp`);

      // Multipart (ST-compatible): multer puts file on req.file
      if (file?.buffer && Buffer.isBuffer(file.buffer)) {
        buffer = file.buffer;
        mimeType = String(file.mimetype || mimeType);
        if (file.originalname) fileNameIn = String(file.originalname);
      } else if (Array.isArray(file) && file[0]?.data) {
        // express-fileupload style
        buffer = Buffer.from(file[0].data);
        mimeType = String(file[0].mimetype || mimeType);
        if (file[0].name) fileNameIn = String(file[0].name);
      } else if (file?.data) {
        buffer = Buffer.from(file.data);
        mimeType = String(file.mimetype || mimeType);
        if (file.name) fileNameIn = String(file.name);
      } else {
        // JSON base64 fallback
        const base64 = body.data || body.base64 || body.image;
        if (!base64 || typeof base64 !== "string") {
          return sendSiteOpsResponse(req, res, {
            status: 400,
            message: "Image file is required",
          });
        }
        const raw = base64.includes(",") ? base64.split(",")[1] : base64;
        buffer = Buffer.from(raw, "base64");
      }

      if (!buffer?.length) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Invalid image data",
        });
      }
      if (mimeType && !String(mimeType).startsWith("image/") && mimeType !== "application/octet-stream") {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Only image files are allowed",
        });
      }

      const storedName = fileNameIn.includes(".")
        ? fileNameIn.replace(/\.[^.]+$/, ".webp")
        : `${fileNameIn}.webp`;
      const [imageRow] = await db
        .insert(requestImages)
        .values({
          fileName: storedName,
          mimeType: "image/webp",
          size: buffer.length,
          data: buffer,
        })
        .returning();
      const fileUrl = `/api/v1/request/sanitary-image/${imageRow.id}`;
      return sendSiteOpsResponse(req, res, {
        status: 201,
        message: "Image uploaded successfully",
        data: {
          id: imageRow.id,
          fileName: imageRow.fileName,
          url: fileUrl,
          type: "image/webp",
          size: buffer.length,
        },
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to upload image",
        error: error.message,
      });
    }
  },

  getSanitaryImage: async (req: Request, res: Response) => {
    try {
      const imageId = Number(req.params.id);
      if (!Number.isFinite(imageId)) {
        return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid image id" });
      }
      const [imageRow] = await db
        .select()
        .from(requestImages)
        .where(eq(requestImages.id, imageId))
        .limit(1);
      if (!imageRow?.data) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Image not found" });
      }
      res.setHeader("Content-Type", imageRow.mimeType || "image/webp");
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      return res.send(Buffer.from(imageRow.data as Buffer));
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to retrieve image",
        error: error.message,
      });
    }
  },

  createRequests: async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const parsedSiteId = Number(body.siteId);
      const parsedProductId = coerceInventoryProductId(body.productId);
      const parsedNominalId = Number(body.nominalId ?? body.nominal_id);
      const hasNominal =
        Number.isFinite(parsedNominalId) && parsedNominalId > 0
          ? parsedNominalId
          : null;
      const parsedQty = toFloat(body.qty);
      const normalizedPriority = String(body.priority || "medium").toLowerCase();
      if (!Number.isFinite(parsedSiteId) || (!parsedProductId && !hasNominal)) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Invalid siteId; provide productId or nominalId",
        });
      }
      if (!VALID_PRIORITIES.includes(normalizedPriority)) {
        return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid priority value" });
      }

      const [[siteExists], productRows, nominalRows] = await Promise.all([
        db
          .select({ id: constructionSites.id })
          .from(constructionSites)
          .where(eq(constructionSites.id, parsedSiteId))
          .limit(1),
        parsedProductId
          ? db
              .select({
                id: productsInventory.id,
                name: productsInventory.name,
                nominal_id: productsInventory.nominal_id,
              })
              .from(productsInventory)
              .where(eq(productsInventory.id, parsedProductId))
              .limit(1)
          : Promise.resolve([] as any[]),
        hasNominal
          ? db
              .select({
                id: productNominals.id,
                name: productNominals.name,
                unit: productNominals.unit,
              })
              .from(productNominals)
              .where(eq(productNominals.id, hasNominal))
              .limit(1)
          : Promise.resolve([] as any[]),
      ]);
      const productExists = productRows[0] || null;
      const nominalExists = nominalRows[0] || null;
      if (!siteExists) {
        return sendSiteOpsResponse(req, res, {
          status: 404,
          message: "Site not found",
        });
      }
      if (parsedProductId && !productExists) {
        return sendSiteOpsResponse(req, res, {
          status: 404,
          message: "Product not found",
        });
      }
      if (hasNominal && !nominalExists) {
        return sendSiteOpsResponse(req, res, {
          status: 404,
          message: "Product nominal not found",
        });
      }
      if (!(await ensureSiteAccess(req, res, parsedSiteId))) return;
      // If SKU selected without nominalId, inherit parent nominal when present.
      const resolvedNominalId =
        hasNominal ||
        (productExists?.nominal_id
          ? Number(productExists.nominal_id)
          : null);

      const requestStageWiseQty =
        body.stageWiseQty && typeof body.stageWiseQty === "object"
          ? body.stageWiseQty
          : body.stage_wise_qty && typeof body.stage_wise_qty === "object"
            ? body.stage_wise_qty
            : null;
      if (requestStageWiseQty && Object.keys(requestStageWiseQty).length > 0) {
        const [stageMaterial] = await db
          .select()
          .from(stageMaterials)
          .where(eq(stageMaterials.siteId, parsedSiteId))
          .limit(1);
        const blockedStage = findCompletedStageInRequest(stageMaterial, requestStageWiseQty);
        if (blockedStage) {
          return sendSiteOpsResponse(req, res, {
            status: 400,
            message: `Cannot create material requests for completed stage: ${blockedStage}`,
          });
        }
      }

      const steelItemsInput = Array.isArray(body.steel_items)
        ? body.steel_items
        : Array.isArray(body.steelItems)
          ? body.steelItems
          : [];
      const normalizedSteelItems = normalizeSteelItemsPayload(steelItemsInput);
      const materialNameForType = String(
        productExists?.name || nominalExists?.name || "",
      ).toLowerCase();
      const isSteelProduct = materialNameForType.includes("steel");
      const isSanitaryProduct = materialNameForType.includes("sanitary");
      const incomingSanitaryImage =
        body.sanitary_image && typeof body.sanitary_image === "object"
          ? body.sanitary_image
          : body.sanitaryImage && typeof body.sanitaryImage === "object"
            ? body.sanitaryImage
            : null;
      const computedSteelItemsQty = normalizedSteelItems.reduce(
        (sum, item) => sum + (toFloat(item?.totalKg) || 0),
        0,
      );
      const steelSizeValue = toFloat(body.steel_size ?? body.steelSize);
      const steelLengthValue = toFloat(body.steel_length ?? body.steelLength);
      const steelSizeFactor = (steelSizeValue != null && STEEL_SIZE_FACTOR[steelSizeValue]) || 0;
      const computedSteelQty =
        isSteelProduct && computedSteelItemsQty > 0
          ? roundSteelQty(computedSteelItemsQty)
          : isSteelProduct &&
              steelSizeValue != null &&
              steelLengthValue != null &&
              steelSizeFactor > 0
            ? roundSteelQty(steelSizeFactor * steelLengthValue)
            : null;
      if (isSanitaryProduct && !incomingSanitaryImage) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Sanitary request requires an image",
        });
      }
      const finalQty = isSteelProduct
        ? computedSteelQty != null && computedSteelQty > 0
          ? computedSteelQty
          : parsedQty
        : isSanitaryProduct
          ? parsedQty || 1
          : parsedQty;
      if (!Number.isFinite(finalQty as number) || (finalQty as number) <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "qty must be greater than 0",
        });
      }

      const actorId = coerceUserId(req.siteOpsUser?.id);
      if (!actorId) {
        return sendSiteOpsResponse(req, res, {
          status: 401,
          message: "Authenticated user required to create material request",
        });
      }
      const incomingStageRows = stagePayloadToRows(0, body, actorId);
      const primaryStageName =
        incomingStageRows[0]?.stageName || normalizeStageName(body.stageName);

      const created = await db.transaction(async (tx) => {
        const [lastRequest] = await tx
          .select({ siteRequestId: materialRequests.siteRequestId })
          .from(materialRequests)
          .where(eq(materialRequests.siteId, parsedSiteId))
          .orderBy(desc(materialRequests.siteRequestId))
          .limit(1);
        const nextSiteRequestId = lastRequest ? lastRequest.siteRequestId + 1 : 1;

        const [createdRow] = await tx
          .insert(materialRequests)
          .values({
            stageName: primaryStageName,
            siteRequestId: nextSiteRequestId,
            productId: parsedProductId || null,
            nominalId:
              Number.isFinite(resolvedNominalId as number) &&
              (resolvedNominalId as number) > 0
                ? (resolvedNominalId as number)
                : null,
            qty: finalQty as number,
            stageWiseQty: requestStageWiseQty,
            steelItes: normalizedSteelItems,
            sanitaryImage: incomingSanitaryImage,
            priority: normalizedPriority,
            releasedQty: toFloat(body.releasedQty ?? body.released_qty),
            receivedQty: toFloat(body.receivedQty ?? body.received_qty),
            status: normalizeStatus(body.status),
            siteId: parsedSiteId,
          })
          .returning();

        const stageRows = incomingStageRows.map((row: any) => ({
          ...row,
          requestId: createdRow.id,
        }));
        const safeStageRows =
          stageRows.length > 0
            ? stageRows
            : [
                {
                  requestId: createdRow.id,
                  stageName: "SUPERVISOR" as StageName,
                  status: "PENDING",
                  comment: null,
                  userId: actorId,
                  stageImageId: null,
                  receivedAt: null,
                  forwardAt: new Date(),
                },
              ];
        for (const row of safeStageRows) {
          await tx.insert(requestStages).values({
            requestId: row.requestId,
            stageName: row.stageName,
            status: row.status,
            comment: row.comment,
            userId: row.userId,
            stageImageId: row.stageImageId || null,
            receivedAt: row.receivedAt,
            forwardAt: row.forwardAt,
          });
        }
        return createdRow;
      });

      const hydrated = await hydrateRequest(created);
      try {
        await recalculateSiteStageUsage(hydrated.siteId);
      } catch (recalcError) {
        console.error(
          `[Request.createRequest] recalculateSiteStageUsage failed for site ${hydrated.siteId}:`,
          recalcError,
        );
      }
      return sendSiteOpsResponse(req, res, {
        status: 201,
        message: "Request created successfully",
        data: serializeRequest(hydrated),
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to create request",
        error: error.message,
      });
    }
  },

  getRequests: async (req: Request, res: Response) => {
    try {
      const dashboardOnly = wantsTruthyQuery(req.query.dashboard || req.query.lite);
      const limitParam = parseInt(String(req.query.limit), 10);
      const take = Number.isFinite(limitParam)
        ? Math.min(100, Math.max(1, limitParam))
        : dashboardOnly
          ? 10
          : undefined;

      let q = db.select().from(materialRequests).$dynamic();
      q = q.orderBy(desc(materialRequests.createdAt));
      if (take != null) q = q.limit(take);
      const rows = await q;
      const hydrated = await Promise.all(rows.map((r) => hydrateRequest(r)));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        data: dashboardOnly
          ? hydrated.map(serializeDashboardRequest)
          : hydrated.map(serializeRequest),
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Could not retrieve requests",
        error: error.message,
      });
    }
  },

  getRequestById: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const siteIdFromQuery = req.query.siteId ? Number(req.query.siteId) : null;
      let row: any = null;
      if (Number.isFinite(siteIdFromQuery) && (siteIdFromQuery as number) > 0) {
        const rows = await db
          .select()
          .from(materialRequests)
          .where(
            and(
              eq(materialRequests.siteId, siteIdFromQuery as number),
              sql`(${materialRequests.id} = ${id} OR ${materialRequests.siteRequestId} = ${id})`,
            ),
          )
          .limit(1);
        row = rows[0] || null;
      } else {
        const rows = await db
          .select()
          .from(materialRequests)
          .where(eq(materialRequests.id, id))
          .limit(1);
        row = rows[0] || null;
      }
      if (!row) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Request not found" });
      }
      if (
        Number.isFinite(siteIdFromQuery as number) &&
        (siteIdFromQuery as number) > 0 &&
        row.siteId !== siteIdFromQuery
      ) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "This material request does not belong to the requested site",
        });
      }
      if (!(await ensureSiteAccess(req, res, row.siteId))) return;
      const hydrated = await hydrateRequest(row);
      return sendSiteOpsResponse(req, res, {
        status: 200,
        data: serializeRequest(hydrated),
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Error retrieving request",
        error: error.message,
      });
    }
  },

  updateRequest: async (req: Request, res: Response) => {
    try {
      const requestId = Number(req.params.id);
      if (!Number.isFinite(requestId)) {
        return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid request id" });
      }
      const [existing] = await db
        .select()
        .from(materialRequests)
        .where(eq(materialRequests.id, requestId))
        .limit(1);
      if (!existing) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Request not found" });
      }
      if (!(await ensureSiteAccess(req, res, existing.siteId))) return;

      const existingTotalMaterial = toFloat(existing.qty) ?? 0;
      const existingReleasedQty = toFloat(existing.releasedQty) ?? 0;
      const existingReceivedQty = toFloat(existing.receivedQty) ?? 0;
      const existingUsedMaterial =
        existingReceivedQty > 0 ? existingReceivedQty : existingReleasedQty;
      const existingRemainingMaterial = Number(
        Math.max(existingTotalMaterial - existingUsedMaterial, 0).toFixed(6),
      );
      const isFinalApprovedStatusLocked =
        existing.status === "APPROVED" && existingRemainingMaterial <= 0;

      const data: Partial<typeof materialRequests.$inferInsert> = { updatedAt: new Date() };
      const body = req.body || {};
      if (body.productId !== undefined) {
        const parsedProductId = coerceInventoryProductId(body.productId);
        // Allow clearing only when a nominal ask remains; otherwise require SKU.
        if (!parsedProductId && body.productId !== null && body.productId !== "") {
          return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid productId" });
        }
        data.productId = parsedProductId;
      }
      if (body.nominalId !== undefined || body.nominal_id !== undefined) {
        const raw = body.nominalId ?? body.nominal_id;
        const n = Number(raw);
        data.nominalId =
          raw === null || raw === "" || !Number.isFinite(n) || n <= 0 ? null : n;
      }
      if (body.releaseAllocations !== undefined || body.release_allocations !== undefined) {
        const alloc = body.releaseAllocations ?? body.release_allocations;
        data.releaseAllocations = Array.isArray(alloc) ? alloc : null;
      }
      if (body.qty !== undefined) data.qty = toFloat(body.qty) ?? existing.qty;
      if (body.stageWiseQty !== undefined || body.stage_wise_qty !== undefined) {
        data.stageWiseQty =
          body.stageWiseQty && typeof body.stageWiseQty === "object"
            ? body.stageWiseQty
            : body.stage_wise_qty && typeof body.stage_wise_qty === "object"
              ? body.stage_wise_qty
              : null;
      }
      if (body.steel_items !== undefined || body.steelItems !== undefined) {
        const payloadSteelItems = Array.isArray(body.steel_items)
          ? body.steel_items
          : Array.isArray(body.steelItems)
            ? body.steelItems
            : [];
        data.steelItes = normalizeSteelItemsPayload(payloadSteelItems);
      }
      if (body.sanitary_image !== undefined || body.sanitaryImage !== undefined) {
        data.sanitaryImage =
          body.sanitary_image && typeof body.sanitary_image === "object"
            ? body.sanitary_image
            : body.sanitaryImage && typeof body.sanitaryImage === "object"
              ? body.sanitaryImage
              : null;
      }
      if (body.releasedQty !== undefined || body.released_qty !== undefined) {
        data.releasedQty = toFloat(body.releasedQty ?? body.released_qty);
      }
      if (body.receivedQty !== undefined || body.received_qty !== undefined) {
        data.receivedQty = toFloat(body.receivedQty ?? body.received_qty);
      }
      if (body.reReleasedQty !== undefined || body.re_released_qty !== undefined) {
        data.reReleasedQty = toFloat(body.reReleasedQty ?? body.re_released_qty);
      }
      if (body.reReceivedQty !== undefined || body.re_received_qty !== undefined) {
        data.reReceivedQty = toFloat(body.reReceivedQty ?? body.re_received_qty);
      }
      if (
        body.receivedInGoodCondition !== undefined ||
        body.received_in_good_condition !== undefined
      ) {
        const raw = body.receivedInGoodCondition ?? body.received_in_good_condition;
        data.receivedInGoodCondition =
          raw === null || raw === undefined || raw === "" ? null : Boolean(raw);
      }
      if (
        body.receivingIssueReason !== undefined ||
        body.receiving_issue_reason !== undefined
      ) {
        data.receivingIssueReason = String(
          body.receivingIssueReason ?? body.receiving_issue_reason ?? "",
        ).trim() || null;
      }
      if (
        body.extraStageWiseQty !== undefined ||
        body.extra_stage_wise_qty !== undefined
      ) {
        const extra =
          body.extraStageWiseQty && typeof body.extraStageWiseQty === "object"
            ? body.extraStageWiseQty
            : body.extra_stage_wise_qty && typeof body.extra_stage_wise_qty === "object"
              ? body.extra_stage_wise_qty
              : null;
        data.extraStageWiseQty = extra;
      }
      if (body.status !== undefined) {
        const requestedStatus = normalizeStatus(body.status);
        if (isFinalApprovedStatusLocked && requestedStatus !== existing.status) {
          return sendSiteOpsResponse(req, res, {
            status: 400,
            message:
              "Status cannot be changed after request is approved and remaining material is zero",
          });
        }
        data.status = requestedStatus;
      }
      if (body.siteId !== undefined) {
        const parsedSiteId = Number(body.siteId);
        if (!Number.isFinite(parsedSiteId)) {
          return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid siteId" });
        }
        data.siteId = parsedSiteId;
      }
      if (body.stageName !== undefined) {
        const parsedStageName = normalizeStageName(body.stageName);
        if (parsedStageName) data.stageName = parsedStageName;
      }
      if (body.priority !== undefined) {
        const normalizedPriority = String(body.priority).toLowerCase();
        if (!VALID_PRIORITIES.includes(normalizedPriority)) {
          return sendSiteOpsResponse(req, res, {
            status: 400,
            message: "Invalid priority value",
          });
        }
        data.priority = normalizedPriority;
      }

      const actorId = String(req.siteOpsUser?.id || "");
      const stageRows = stagePayloadToRows(requestId, body, actorId);
      const receivedQtyForStage =
        toFloat(body.receivedQty ?? body.received_qty) ?? toFloat(existing.receivedQty) ?? 0;
      const releasedQtyForStage =
        toFloat(body.releasedQty ?? body.released_qty) ?? toFloat(existing.releasedQty) ?? 0;
      const shouldUpsertReceivingStage =
        receivedQtyForStage > 0 &&
        releasedQtyForStage > 0 &&
        receivedQtyForStage >= releasedQtyForStage;
      if (shouldUpsertReceivingStage) {
        const existingReceivingIndex = stageRows.findIndex(
          (row: any) => row.stageName === "RECEIVING",
        );
        if (existingReceivingIndex >= 0) {
          stageRows[existingReceivingIndex] = {
            ...stageRows[existingReceivingIndex],
            status: "APPROVED",
            receivedAt: stageRows[existingReceivingIndex].receivedAt || new Date(),
            forwardAt: stageRows[existingReceivingIndex].forwardAt || new Date(),
          };
        } else {
          stageRows.push({
            requestId,
            stageName: "RECEIVING",
            status: "APPROVED",
            comment: null,
            userId: actorId,
            stageImageId: null,
            receivedAt: new Date(),
            forwardAt: new Date(),
          });
        }
      }

      // Deduplicate by stageName (stagePayloadToRows already does; keep map for receiving upsert).
      const dedupedStages = new Map<string, any>();
      stageRows.forEach((row: any) => {
        if (row?.stageName) dedupedStages.set(row.stageName, row);
      });
      const uniqueStageRows = Array.from(dedupedStages.values());

      const updated = await db.transaction(async (tx) => {
        await tx
          .update(materialRequests)
          .set(data)
          .where(eq(materialRequests.id, requestId));

        for (const row of uniqueStageRows) {
          const [existingStage] = await tx
            .select({ id: requestStages.id })
            .from(requestStages)
            .where(
              and(
                eq(requestStages.requestId, requestId),
                eq(requestStages.stageName, row.stageName),
              ),
            )
            .limit(1);
          if (existingStage) {
            await tx
              .update(requestStages)
              .set({
                status: row.status,
                comment: row.comment,
                userId: row.userId,
                stageImageId: row.stageImageId,
                receivedAt: row.receivedAt,
                forwardAt: row.forwardAt,
              })
              .where(eq(requestStages.id, existingStage.id));
          } else {
            await tx.insert(requestStages).values(row);
          }
        }

        const [updatedRow] = await tx
          .select()
          .from(materialRequests)
          .where(eq(materialRequests.id, requestId))
          .limit(1);

        const stageSnapshot = await tx
          .select()
          .from(requestStages)
          .where(eq(requestStages.requestId, requestId));
        const derivedStatus = deriveRequestStatus(updatedRow, stageSnapshot);
        if (!isFinalApprovedStatusLocked && derivedStatus !== updatedRow.status) {
          await tx
            .update(materialRequests)
            .set({ status: derivedStatus, updatedAt: new Date() })
            .where(eq(materialRequests.id, requestId));
          return { ...updatedRow, status: derivedStatus };
        }
        if (isFinalApprovedStatusLocked) {
          return { ...updatedRow, status: existing.status };
        }
        return updatedRow;
      });

      const hydrated = await hydrateRequest(updated);

      try {
        await recalculateSiteStageUsage(hydrated.siteId);
      } catch (recalcError) {
        console.error(
          `[Request.updateRequest] recalculateSiteStageUsage failed for site ${hydrated.siteId}:`,
          recalcError,
        );
      }

      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Request updated",
        data: serializeRequest(hydrated),
      });
    } catch (error: any) {
      console.error("Request update failed:", error);
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: `Update failed: ${error.message}`,
      });
    }
  },

  deleteRequest: async (req: Request, res: Response) => {
    try {
      const requestId = Number(req.params.id);
      if (!Number.isFinite(requestId) || requestId <= 0) {
        return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid request id" });
      }
      const [existing] = await db
        .select()
        .from(materialRequests)
        .where(eq(materialRequests.id, requestId))
        .limit(1);
      if (!existing) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Request not found" });
      }
      if (!(await ensureSiteAccess(req, res, existing.siteId))) return;
      const siteId = existing.siteId;
      await db.delete(requestStages).where(eq(requestStages.requestId, requestId));
      await db.delete(materialRequests).where(eq(materialRequests.id, requestId));
      try {
        await recalculateSiteStageUsage(siteId);
      } catch (recalcError) {
        console.error(
          `[Request.deleteRequest] recalculateSiteStageUsage failed for site ${siteId}:`,
          recalcError,
        );
      }
      return sendSiteOpsResponse(req, res, { status: 200, message: "Request deleted" });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Deletion failed",
        error: error.message,
      });
    }
  },

  getRequestBySiteId: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.siteId);
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid siteId" });
      }
      if (!(await ensureSiteAccess(req, res, siteId))) return;

      const summary = wantsTruthyQuery(req.query.summary);
      const limitRaw = Number(req.query.limit);
      const take =
        Number.isFinite(limitRaw) && limitRaw > 0
          ? Math.min(Math.floor(limitRaw), 200)
          : undefined;

      let q = db
        .select()
        .from(materialRequests)
        .where(eq(materialRequests.siteId, siteId))
        .orderBy(desc(materialRequests.createdAt))
        .$dynamic();
      if (take != null) q = q.limit(take);
      const rows = await q;

      if (summary) {
        const productIds = [
          ...new Set(rows.map((r) => r.productId).filter(Boolean)),
        ] as string[];
        const productRows = productIds.length
          ? await db
              .select({
                id: productsInventory.id,
                name: productsInventory.name,
                unit: productsInventory.unit,
              })
              .from(productsInventory)
              .where(inArray(productsInventory.id, productIds))
          : [];
        const productMap = new Map(productRows.map((p) => [p.id, p]));
        return sendSiteOpsResponse(req, res, {
          status: 200,
          data: rows.map((request) => {
            const raw = String(request?.status || "IN_PROGRESS").toLowerCase();
            const product = request.productId
              ? productMap.get(request.productId) || null
              : null;
            return {
              id: request.id,
              siteRequestId: request.siteRequestId,
              siteId: request.siteId,
              productId: request.productId,
              nominalId: request.nominalId ?? null,
              nominal_id: request.nominalId ?? null,
              qty: request.qty,
              status: raw === "pending" ? "in_progress" : raw,
              priority: request.priority,
              stageName: request.stageName,
              stageWiseQty: request.stageWiseQty,
              stage_wise_qty: request.stageWiseQty,
              createdAt: request.createdAt,
              updatedAt: request.updatedAt,
              product,
            };
          }),
        });
      }

      const hydrated = await Promise.all(rows.map((r) => hydrateRequest(r)));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        data: hydrated.map(serializeRequest),
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch site requests",
        error: error.message,
      });
    }
  },

  getRequestsByStageNameFromBody: async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const stageName = normalizeStageName(body.stageName);
      const siteId = body.siteId != null ? Number(body.siteId) : null;
      if (Number.isFinite(siteId as number) && (siteId as number) > 0) {
        if (!(await ensureSiteAccess(req, res, siteId as number))) return;
      }

      const pageParam = body.page ?? req.query?.page;
      const limitParam = body.limit ?? req.query?.limit;
      const usePagination = pageParam != null || limitParam != null;

      const statusFilterRaw = String(body.status || "").trim();
      const statusFilter = statusFilterRaw ? normalizeStatus(statusFilterRaw) : null;
      const priorityFilter = String(body.priority || "").trim().toLowerCase();
      const search = String(body.search || "").trim();
      const constructionStage = String(
        body.stageFilter || body.constructionStage || "",
      ).trim();

      const conditions: any[] = [];
      if (Number.isFinite(siteId as number) && (siteId as number) > 0) {
        conditions.push(eq(materialRequests.siteId, siteId as number));
      }
      // Optional workflow stage filter (ST: stageName optional for site-wide list).
      if (stageName) {
        conditions.push(
          or(
            eq(materialRequests.stageName, stageName),
            sql`EXISTS (
              SELECT 1 FROM request_stages rs
              WHERE rs.request_id = ${materialRequests.id}
                AND rs.stage_name = ${stageName}
            )`,
          ),
        );
      }
      if (priorityFilter && VALID_PRIORITIES.includes(priorityFilter)) {
        conditions.push(eq(materialRequests.priority, priorityFilter));
      }
      if (constructionStage) {
        conditions.push(
          sql`${materialRequests.stageWiseQty} ? ${constructionStage}`,
        );
      }
      if (search) {
        const searchNum = Number(search);
        const searchConds: any[] = [
          sql`EXISTS (
            SELECT 1 FROM products_inventory p
            WHERE p.id = ${materialRequests.productId}
              AND p.name ILIKE ${`%${search}%`}
          )`,
          sql`EXISTS (
            SELECT 1 FROM construction_sites s
            WHERE s.id = ${materialRequests.siteId}
              AND s.name ILIKE ${`%${search}%`}
          )`,
        ];
        if (Number.isFinite(searchNum) && searchNum > 0) {
          searchConds.push(eq(materialRequests.siteRequestId, searchNum));
          searchConds.push(eq(materialRequests.id, searchNum));
        }
        conditions.push(or(...searchConds));
      }

      const tabWhere = conditions.length ? and(...conditions) : undefined;
      const listConditions = [...conditions];
      if (statusFilter) {
        listConditions.push(eq(materialRequests.status, statusFilter));
      }
      const listWhere = listConditions.length ? and(...listConditions) : undefined;

      if (!usePagination) {
        const rows = await db
          .select()
          .from(materialRequests)
          .where(listWhere)
          .orderBy(desc(materialRequests.createdAt));
        const hydrated = await Promise.all(rows.map((r) => hydrateRequest(r)));
        return sendSiteOpsResponse(req, res, {
          status: 200,
          data: hydrated.map(serializeRequest),
        });
      }

      const page = Math.max(1, parseInt(String(pageParam), 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(String(limitParam), 10) || 10));

      const [totalRow] = await db
        .select({ value: count() })
        .from(materialRequests)
        .where(listWhere);
      const total = Number(totalRow?.value || 0);
      const totalPages = Math.max(1, Math.ceil(total / limit) || 1);
      const safePage = Math.min(page, totalPages);
      const skip = (safePage - 1) * limit;

      const pageRows = await db
        .select()
        .from(materialRequests)
        .where(listWhere)
        .orderBy(desc(materialRequests.createdAt))
        .limit(limit)
        .offset(skip);

      const statusGroups = await db
        .select({
          status: materialRequests.status,
          cnt: count(),
        })
        .from(materialRequests)
        .where(tabWhere)
        .groupBy(materialRequests.status);

      const statusCounts = {
        all: 0,
        pending: 0,
        in_progress: 0,
        approved: 0,
        rejected: 0,
        completed: 0,
        conflict: 0,
      };
      statusGroups.forEach((row) => {
        const key = String(row.status || "")
          .toLowerCase()
          .replace(/\s+/g, "_");
        const c = Number(row.cnt || 0);
        statusCounts.all += c;
        if (Object.prototype.hasOwnProperty.call(statusCounts, key)) {
          (statusCounts as any)[key] = c;
        }
      });

      const hydrated = await Promise.all(pageRows.map((r) => hydrateRequest(r)));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Requests fetched successfully",
        data: {
          items: hydrated.map(serializeRequest),
          pagination: {
            page: safePage,
            limit,
            total,
            totalPages,
            from: total === 0 ? 0 : skip + 1,
            to: Math.min(skip + pageRows.length, total),
          },
          statusCounts,
        },
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch requests by stage",
        error: error.message,
      });
    }
  },

  recalculateSiteUsage: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.siteId);
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid siteId" });
      }
      if (!(await ensureSiteAccess(req, res, siteId))) return;
      await recalculateSiteStageUsage(siteId);
      const [[stageMaterial], [materialTotal]] = await Promise.all([
        db.select().from(stageMaterials).where(eq(stageMaterials.siteId, siteId)).limit(1),
        db.select().from(materialTotals).where(eq(materialTotals.siteId, siteId)).limit(1),
      ]);
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Site material usage recalculated",
        data: {
          stageMaterial: stageMaterial || null,
          materialTotal: materialTotal || null,
        },
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to recalculate site material usage",
        error: error.message,
      });
    }
  },
};
