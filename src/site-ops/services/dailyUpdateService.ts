import { and, asc, desc, eq, lt } from "drizzle-orm";
import type { Request, Response } from "express";
import { db } from "../../db";
import {
  dailyIssueUpdates,
  dailyMaterialUpdates,
  dailySiteProgressUpdates,
  dailyUpdatePhotos,
  materialTotals,
} from "../../shared/site-ops-schema";
import { isSiteOpsAdmin } from "../middleware";
import { sendSiteOpsResponse } from "../response";
import { normalizeDateOnly, siteExists } from "../utils";

const toNumber = (value: unknown) => {
  const parsed = parseFloat(String(value));
  return Number.isFinite(parsed) ? parsed : 0;
};
const normalizeProductId = (value: unknown) => String(value ?? "").trim();
const normalizeRole = (value: unknown) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");

const ALLOWED_DAILY_UPDATE_ROLES = new Set([
  "admin",
  "supervisor",
  "super_admin",
  "site_engineer",
  "sr_engineer",
  "director",
  "purchaser",
  "account",
]);

const hasDailyUpdateAccess = (role: string | undefined) =>
  isSiteOpsAdmin(role) || ALLOWED_DAILY_UPDATE_ROLES.has(normalizeRole(role));

const getTodayUtcDateOnly = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};

const getLatestPreviousUpdate = async (siteId: number, date: Date) => {
  const [row] = await db
    .select()
    .from(dailyMaterialUpdates)
    .where(and(eq(dailyMaterialUpdates.siteId, siteId), lt(dailyMaterialUpdates.date, date)))
    .orderBy(desc(dailyMaterialUpdates.date))
    .limit(1);
  return row || null;
};

const getTemplateRows = async (siteId: number) => {
  const [totalMaterial] = await db
    .select()
    .from(materialTotals)
    .where(eq(materialTotals.siteId, siteId))
    .limit(1);
  const materialRows = Array.isArray(totalMaterial?.data) ? (totalMaterial.data as any[]) : [];
  return materialRows.map((item) => {
    const totalQty = toNumber(item.quantity ?? item.qty);
    const usedQty = toNumber(item.approved_qty ?? item.used_qty);
    const remainingQty =
      item?.remaining_material !== undefined
        ? toNumber(item.remaining_material)
        : Math.max(totalQty - usedQty, 0);
    return {
      productId: item.productId,
      system_site_qty: parseFloat(usedQty.toFixed(6)),
      prev_remaining_qty: 0,
      prev_site_used_qty: 0,
      opening_qty: 0,
      received_qty: parseFloat(usedQty.toFixed(6)),
      site_used_qty: 0,
      damaged_qty: 0,
      closing_qty: parseFloat(remainingQty.toFixed(6)),
      remarks: "",
    };
  });
};

const mergeRows = (templateRows: any[], payloadRows: any[], previousRows: any[] = []) => {
  const previousMap = new Map(
    (previousRows || []).map((row) => [normalizeProductId(row.productId), row]),
  );
  const payloadMap = new Map(
    (payloadRows || []).map((row) => [normalizeProductId(row.productId), row]),
  );
  return templateRows.map((templateRow) => {
    const productKey = normalizeProductId(templateRow.productId);
    const previous = previousMap.get(productKey);
    const payload = payloadMap.get(productKey) || {};
    const hasPayloadClosing =
      payload.closing_qty !== undefined &&
      payload.closing_qty !== null &&
      payload.closing_qty !== "";
    const resolvedSystemSiteQty =
      payload.system_site_qty !== undefined
        ? toNumber(payload.system_site_qty)
        : toNumber(templateRow.system_site_qty);
    const previousRemainingQty = previous ? toNumber(previous.closing_qty) : 0;
    const previousUsedQty = previous ? toNumber(previous.site_used_qty) : 0;
    const received =
      payload.received_qty !== undefined
        ? toNumber(payload.received_qty)
        : toNumber(templateRow.received_qty ?? resolvedSystemSiteQty);
    const damaged = toNumber(payload.damaged_qty);
    let closing = hasPayloadClosing
      ? toNumber(payload.closing_qty)
      : previous
        ? previousRemainingQty
        : 0;
    if (closing > received) closing = received;
    if (closing < 0) closing = 0;
    const consumed = received - closing;
    return {
      productId: templateRow.productId,
      system_site_qty: parseFloat(resolvedSystemSiteQty.toFixed(6)),
      prev_remaining_qty: parseFloat(previousRemainingQty.toFixed(6)),
      prev_site_used_qty: parseFloat(previousUsedQty.toFixed(6)),
      opening_qty: parseFloat(previousRemainingQty.toFixed(6)),
      received_qty: parseFloat(received.toFixed(6)),
      site_used_qty: parseFloat(consumed.toFixed(6)),
      damaged_qty: parseFloat(damaged.toFixed(6)),
      closing_qty: parseFloat(closing.toFixed(6)),
      remarks: payload.remarks || "",
    };
  });
};

const makeIssueId = () => `iss_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

export const dailyUpdateService = {
  upsertBySiteDate: async (req: Request, res: Response) => {
    try {
      if (!hasDailyUpdateAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          message:
            "Only admin, supervisor, super admin, site engineer, and director can access daily updates",
          status: 403,
        });
      }
      const siteId = Number(req.body?.siteId);
      const date = normalizeDateOnly(req.body?.date);
      const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
      if (!Number.isFinite(siteId) || siteId <= 0 || !date) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400,
        });
      }
      if (date.getTime() > getTodayUtcDateOnly().getTime()) {
        return sendSiteOpsResponse(req, res, {
          message: "Future date is not allowed",
          status: 400,
        });
      }
      if (!(await siteExists(siteId))) {
        return sendSiteOpsResponse(req, res, { message: "Site not found", status: 404 });
      }
      const previousUpdate = await getLatestPreviousUpdate(siteId, date);
      const templateRows = await getTemplateRows(siteId);
      const mergedRows = mergeRows(
        templateRows,
        rows,
        Array.isArray(previousUpdate?.rows) ? (previousUpdate!.rows as any[]) : [],
      );
      if (mergedRows.some((row) => toNumber(row?.closing_qty) > toNumber(row?.received_qty))) {
        return sendSiteOpsResponse(req, res, {
          message: "Remaining on site cannot be greater than received",
          status: 400,
        });
      }

      const actorId = String(req.siteOpsUser?.id || "");
      const actorName = String((req as any).user?.name || req.siteOpsUser?.email || "");
      const [existing] = await db
        .select({ id: dailyMaterialUpdates.id })
        .from(dailyMaterialUpdates)
        .where(
          and(eq(dailyMaterialUpdates.siteId, siteId), eq(dailyMaterialUpdates.date, date)),
        )
        .limit(1);

      let saved;
      if (existing) {
        [saved] = await db
          .update(dailyMaterialUpdates)
          .set({
            rows: mergedRows,
            updatedBy: actorId || null,
            updatedByName: actorName || null,
            updatedAt: new Date(),
          })
          .where(eq(dailyMaterialUpdates.id, existing.id))
          .returning();
      } else {
        [saved] = await db
          .insert(dailyMaterialUpdates)
          .values({
            siteId,
            date,
            rows: mergedRows,
            createdBy: actorId || null,
            createdByName: actorName || null,
            updatedBy: actorId || null,
            updatedByName: actorName || null,
          })
          .returning();
      }
      return sendSiteOpsResponse(req, res, {
        message: "Daily update saved successfully",
        status: 200,
        data: saved,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to save daily update",
        status: 500,
        error: error.message,
      });
    }
  },

  getBySiteDate: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.siteId);
      const date = normalizeDateOnly(req.query.date);
      if (!Number.isFinite(siteId) || !date) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400,
        });
      }
      const [saved] = await db
        .select()
        .from(dailyMaterialUpdates)
        .where(
          and(eq(dailyMaterialUpdates.siteId, siteId), eq(dailyMaterialUpdates.date, date)),
        )
        .limit(1);
      if (saved) {
        return sendSiteOpsResponse(req, res, {
          message: "Daily update fetched",
          status: 200,
          data: saved,
        });
      }
      const previousUpdate = await getLatestPreviousUpdate(siteId, date);
      const templateRows = await getTemplateRows(siteId);
      const mergedRows = mergeRows(
        templateRows,
        [],
        Array.isArray(previousUpdate?.rows) ? (previousUpdate!.rows as any[]) : [],
      );
      return sendSiteOpsResponse(req, res, {
        message: "Daily update draft",
        status: 200,
        data: { siteId, date, rows: mergedRows, draft: true },
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch daily update",
        status: 500,
        error: error.message,
      });
    }
  },

  getHistoryBySite: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.siteId);
      const rows = await db
        .select()
        .from(dailyMaterialUpdates)
        .where(eq(dailyMaterialUpdates.siteId, siteId))
        .orderBy(desc(dailyMaterialUpdates.date));
      return sendSiteOpsResponse(req, res, {
        message: "Daily update history fetched",
        status: 200,
        data: rows,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch history",
        status: 500,
        error: error.message,
      });
    }
  },

  upsertIssuesBySiteDate: async (req: Request, res: Response) => {
    try {
      if (!hasDailyUpdateAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, { message: "Unauthorized", status: 403 });
      }
      const siteId = Number(req.body?.siteId);
      const date = normalizeDateOnly(req.body?.date);
      let rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
      if (!Number.isFinite(siteId) || !date) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400,
        });
      }
      rows = rows.map((r: any) => ({
        ...r,
        id: r.id || makeIssueId(),
      }));
      const actorId = String(req.siteOpsUser?.id || "");
      const actorName = String((req as any).user?.name || req.siteOpsUser?.email || "");
      const [existing] = await db
        .select({ id: dailyIssueUpdates.id })
        .from(dailyIssueUpdates)
        .where(and(eq(dailyIssueUpdates.siteId, siteId), eq(dailyIssueUpdates.date, date)))
        .limit(1);
      let saved;
      if (existing) {
        [saved] = await db
          .update(dailyIssueUpdates)
          .set({
            rows,
            updatedBy: actorId || null,
            updatedByName: actorName || null,
            updatedAt: new Date(),
          })
          .where(eq(dailyIssueUpdates.id, existing.id))
          .returning();
      } else {
        [saved] = await db
          .insert(dailyIssueUpdates)
          .values({
            siteId,
            date,
            rows,
            createdBy: actorId || null,
            createdByName: actorName || null,
            updatedBy: actorId || null,
            updatedByName: actorName || null,
          })
          .returning();
      }
      return sendSiteOpsResponse(req, res, {
        message: "Issues saved",
        status: 200,
        data: saved,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to save issues",
        status: 500,
        error: error.message,
      });
    }
  },

  getIssuesBySiteDate: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.siteId);
      const date = normalizeDateOnly(req.query.date);
      if (!Number.isFinite(siteId) || !date) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400,
        });
      }
      const [row] = await db
        .select()
        .from(dailyIssueUpdates)
        .where(and(eq(dailyIssueUpdates.siteId, siteId), eq(dailyIssueUpdates.date, date)))
        .limit(1);
      return sendSiteOpsResponse(req, res, {
        message: "Issues fetched",
        status: 200,
        data: row || { siteId, date, rows: [] },
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch issues",
        status: 500,
        error: error.message,
      });
    }
  },

  getIssuesHistoryBySite: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.siteId);
      const rows = await db
        .select()
        .from(dailyIssueUpdates)
        .where(eq(dailyIssueUpdates.siteId, siteId))
        .orderBy(desc(dailyIssueUpdates.date));
      return sendSiteOpsResponse(req, res, {
        message: "Issue history fetched",
        status: 200,
        data: rows,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch issue history",
        status: 500,
        error: error.message,
      });
    }
  },

  getAllIssuesHistory: async (req: Request, res: Response) => {
    try {
      const rows = await db
        .select()
        .from(dailyIssueUpdates)
        .orderBy(desc(dailyIssueUpdates.date))
        .limit(200);
      return sendSiteOpsResponse(req, res, {
        message: "All issue history fetched",
        status: 200,
        data: rows,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch issue history",
        status: 500,
        error: error.message,
      });
    }
  },

  upsertSiteProgressBySiteDate: async (req: Request, res: Response) => {
    try {
      if (!hasDailyUpdateAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, { message: "Unauthorized", status: 403 });
      }
      const siteId = Number(req.body?.siteId);
      const date = normalizeDateOnly(req.body?.date);
      const stage = String(req.body?.stage || "");
      const workSummary = String(req.body?.workSummary || req.body?.work_summary || "");
      if (!Number.isFinite(siteId) || !date) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400,
        });
      }
      const actorId = String(req.siteOpsUser?.id || "");
      const actorName = String((req as any).user?.name || req.siteOpsUser?.email || "");
      const [existing] = await db
        .select({ id: dailySiteProgressUpdates.id })
        .from(dailySiteProgressUpdates)
        .where(
          and(
            eq(dailySiteProgressUpdates.siteId, siteId),
            eq(dailySiteProgressUpdates.date, date),
          ),
        )
        .limit(1);
      let saved;
      if (existing) {
        [saved] = await db
          .update(dailySiteProgressUpdates)
          .set({
            stage,
            workSummary,
            updatedBy: actorId || null,
            updatedByName: actorName || null,
            updatedAt: new Date(),
          })
          .where(eq(dailySiteProgressUpdates.id, existing.id))
          .returning();
      } else {
        [saved] = await db
          .insert(dailySiteProgressUpdates)
          .values({
            siteId,
            date,
            stage,
            workSummary,
            createdBy: actorId || null,
            createdByName: actorName || null,
            updatedBy: actorId || null,
            updatedByName: actorName || null,
          })
          .returning();
      }
      return sendSiteOpsResponse(req, res, {
        message: "Site progress saved",
        status: 200,
        data: saved,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to save site progress",
        status: 500,
        error: error.message,
      });
    }
  },

  getSiteProgressBySiteDate: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.siteId);
      const date = normalizeDateOnly(req.query.date);
      if (!Number.isFinite(siteId) || !date) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400,
        });
      }
      const [row] = await db
        .select()
        .from(dailySiteProgressUpdates)
        .where(
          and(
            eq(dailySiteProgressUpdates.siteId, siteId),
            eq(dailySiteProgressUpdates.date, date),
          ),
        )
        .limit(1);
      return sendSiteOpsResponse(req, res, {
        message: "Site progress fetched",
        status: 200,
        data: row || { siteId, date, stage: "", workSummary: "" },
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch site progress",
        status: 500,
        error: error.message,
      });
    }
  },

  getSiteProgressHistoryBySite: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.siteId);
      const rows = await db
        .select()
        .from(dailySiteProgressUpdates)
        .where(eq(dailySiteProgressUpdates.siteId, siteId))
        .orderBy(desc(dailySiteProgressUpdates.date));
      return sendSiteOpsResponse(req, res, {
        message: "Site progress history fetched",
        status: 200,
        data: rows,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch site progress history",
        status: 500,
        error: error.message,
      });
    }
  },

  getAllSiteProgressHistory: async (req: Request, res: Response) => {
    try {
      const rows = await db
        .select()
        .from(dailySiteProgressUpdates)
        .orderBy(desc(dailySiteProgressUpdates.date))
        .limit(200);
      return sendSiteOpsResponse(req, res, {
        message: "All site progress history fetched",
        status: 200,
        data: rows,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch site progress history",
        status: 500,
        error: error.message,
      });
    }
  },

  uploadPhotos: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.body?.siteId);
      const date = normalizeDateOnly(req.body?.date);
      const photos = Array.isArray(req.body?.photos) ? req.body.photos : [req.body].filter(Boolean);
      if (!Number.isFinite(siteId) || !date) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400,
        });
      }
      const actorId = String(req.siteOpsUser?.id || "");
      const actorName = String((req as any).user?.name || req.siteOpsUser?.email || "");
      const created = [];
      for (const photo of photos) {
        const base64 = photo?.data || photo?.base64;
        if (!base64) continue;
        const raw = String(base64).includes(",") ? String(base64).split(",")[1] : String(base64);
        const buffer = Buffer.from(raw, "base64");
        if (!buffer.length) continue;
        const [row] = await db
          .insert(dailyUpdatePhotos)
          .values({
            siteId,
            date,
            category: String(photo.category || "site_progress"),
            caption: photo.caption || null,
            issueId: photo.issueId || null,
            fileName: String(photo.fileName || `photo-${Date.now()}.webp`),
            mimeType: String(photo.mimeType || "image/webp"),
            size: buffer.length,
            data: buffer,
            uploadedBy: actorId || null,
            uploadedByName: actorName || null,
          })
          .returning({
            id: dailyUpdatePhotos.id,
            siteId: dailyUpdatePhotos.siteId,
            date: dailyUpdatePhotos.date,
            category: dailyUpdatePhotos.category,
            caption: dailyUpdatePhotos.caption,
            issueId: dailyUpdatePhotos.issueId,
            fileName: dailyUpdatePhotos.fileName,
            mimeType: dailyUpdatePhotos.mimeType,
            size: dailyUpdatePhotos.size,
            uploadedBy: dailyUpdatePhotos.uploadedBy,
            uploadedByName: dailyUpdatePhotos.uploadedByName,
            createdAt: dailyUpdatePhotos.createdAt,
          });
        created.push(row);
      }
      return sendSiteOpsResponse(req, res, {
        message: "Photos uploaded",
        status: 201,
        data: created,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to upload photos",
        status: 500,
        error: error.message,
      });
    }
  },

  getPhotoFile: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const [row] = await db
        .select()
        .from(dailyUpdatePhotos)
        .where(eq(dailyUpdatePhotos.id, id))
        .limit(1);
      if (!row?.data) {
        return sendSiteOpsResponse(req, res, { message: "Photo not found", status: 404 });
      }
      res.setHeader("Content-Type", row.mimeType || "image/webp");
      return res.send(Buffer.from(row.data as Buffer));
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch photo",
        status: 500,
        error: error.message,
      });
    }
  },

  getPhotosGallery: async (req: Request, res: Response) => {
    try {
      const rows = await db
        .select({
          id: dailyUpdatePhotos.id,
          siteId: dailyUpdatePhotos.siteId,
          date: dailyUpdatePhotos.date,
          category: dailyUpdatePhotos.category,
          caption: dailyUpdatePhotos.caption,
          issueId: dailyUpdatePhotos.issueId,
          fileName: dailyUpdatePhotos.fileName,
          mimeType: dailyUpdatePhotos.mimeType,
          size: dailyUpdatePhotos.size,
          uploadedBy: dailyUpdatePhotos.uploadedBy,
          uploadedByName: dailyUpdatePhotos.uploadedByName,
          createdAt: dailyUpdatePhotos.createdAt,
        })
        .from(dailyUpdatePhotos)
        .orderBy(desc(dailyUpdatePhotos.createdAt))
        .limit(100);
      return sendSiteOpsResponse(req, res, {
        message: "Gallery fetched",
        status: 200,
        data: rows,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch gallery",
        status: 500,
        error: error.message,
      });
    }
  },

  getPhotosBySite: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.siteId);
      const rows = await db
        .select({
          id: dailyUpdatePhotos.id,
          siteId: dailyUpdatePhotos.siteId,
          date: dailyUpdatePhotos.date,
          category: dailyUpdatePhotos.category,
          caption: dailyUpdatePhotos.caption,
          issueId: dailyUpdatePhotos.issueId,
          fileName: dailyUpdatePhotos.fileName,
          mimeType: dailyUpdatePhotos.mimeType,
          size: dailyUpdatePhotos.size,
          uploadedBy: dailyUpdatePhotos.uploadedBy,
          uploadedByName: dailyUpdatePhotos.uploadedByName,
          createdAt: dailyUpdatePhotos.createdAt,
        })
        .from(dailyUpdatePhotos)
        .where(eq(dailyUpdatePhotos.siteId, siteId))
        .orderBy(desc(dailyUpdatePhotos.createdAt));
      return sendSiteOpsResponse(req, res, {
        message: "Photos fetched",
        status: 200,
        data: rows,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch photos",
        status: 500,
        error: error.message,
      });
    }
  },

  getPhotosBySiteDate: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.siteId);
      const date = normalizeDateOnly(req.query.date);
      if (!Number.isFinite(siteId) || !date) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400,
        });
      }
      const rows = await db
        .select({
          id: dailyUpdatePhotos.id,
          siteId: dailyUpdatePhotos.siteId,
          date: dailyUpdatePhotos.date,
          category: dailyUpdatePhotos.category,
          caption: dailyUpdatePhotos.caption,
          issueId: dailyUpdatePhotos.issueId,
          fileName: dailyUpdatePhotos.fileName,
          mimeType: dailyUpdatePhotos.mimeType,
          size: dailyUpdatePhotos.size,
          uploadedBy: dailyUpdatePhotos.uploadedBy,
          uploadedByName: dailyUpdatePhotos.uploadedByName,
          createdAt: dailyUpdatePhotos.createdAt,
        })
        .from(dailyUpdatePhotos)
        .where(and(eq(dailyUpdatePhotos.siteId, siteId), eq(dailyUpdatePhotos.date, date)))
        .orderBy(asc(dailyUpdatePhotos.id));
      return sendSiteOpsResponse(req, res, {
        message: "Photos fetched",
        status: 200,
        data: rows,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch photos",
        status: 500,
        error: error.message,
      });
    }
  },

  updatePhotoCaption: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const caption = String(req.body?.caption ?? req.body?.note ?? "");
      const [updated] = await db
        .update(dailyUpdatePhotos)
        .set({ caption })
        .where(eq(dailyUpdatePhotos.id, id))
        .returning({
          id: dailyUpdatePhotos.id,
          caption: dailyUpdatePhotos.caption,
        });
      if (!updated) {
        return sendSiteOpsResponse(req, res, { message: "Photo not found", status: 404 });
      }
      return sendSiteOpsResponse(req, res, {
        message: "Caption updated",
        status: 200,
        data: updated,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to update caption",
        status: 500,
        error: error.message,
      });
    }
  },

  deletePhoto: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      await db.delete(dailyUpdatePhotos).where(eq(dailyUpdatePhotos.id, id));
      return sendSiteOpsResponse(req, res, {
        message: "Photo deleted",
        status: 200,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to delete photo",
        status: 500,
        error: error.message,
      });
    }
  },
};
