import { and, desc, eq, inArray } from "drizzle-orm";
import type { Request, Response } from "express";
import { db } from "../../db";
import {
  productNominals,
  productsInventory,
  transactionProductJunction,
  transactions,
} from "../../shared/schema";
import {
  constructionSites,
  materialRequestFulfillments,
  materialRequests,
  requestStages,
} from "../../shared/site-ops-schema";
import { sendSiteOpsResponse } from "../response";
import { canUserAccessSite, coerceUserId } from "../utils";

const serializeFulfillment = (row: any, txn?: any, saleTxn?: any) => ({
  id: row.id,
  materialRequestId: row.materialRequestId,
  material_request_id: row.materialRequestId,
  transactionId: row.transactionId,
  transaction_id: row.transactionId,
  saleTransactionId: row.saleTransactionId ?? null,
  sale_transaction_id: row.saleTransactionId ?? null,
  status: row.status,
  note: row.note ?? null,
  createdBy: row.createdBy ?? null,
  created_by: row.createdBy ?? null,
  createdAt: row.createdAt,
  created_at: row.createdAt,
  transaction: txn
    ? {
        id: txn.id,
        txn_uid: txn.txn_uid,
        type: txn.type,
        total_amount: txn.total_amount,
        purchase_invoice_number: txn.purchase_invoice_number,
        date: txn.date,
        account_payable_id: txn.account_payable_id,
        account_receivable_id: txn.account_receivable_id,
        company_id: txn.company_id,
      }
    : null,
  saleTransaction: saleTxn
    ? {
        id: saleTxn.id,
        txn_uid: saleTxn.txn_uid,
        type: saleTxn.type,
        total_amount: saleTxn.total_amount,
        sale_invoice_number: saleTxn.sale_invoice_number,
        date: saleTxn.date,
      }
    : null,
});

async function ensureRequestAccess(req: Request, res: Response, requestId: number) {
  const [row] = await db
    .select({ id: materialRequests.id, siteId: materialRequests.siteId })
    .from(materialRequests)
    .where(eq(materialRequests.id, requestId))
    .limit(1);
  if (!row) {
    sendSiteOpsResponse(req, res, { status: 404, message: "Request not found" });
    return null;
  }
  const allowed = await canUserAccessSite({
    userId: String(req.siteOpsUser?.id || ""),
    role: String(req.siteOpsUser?.role || ""),
    siteId: row.siteId,
  });
  if (!allowed) {
    sendSiteOpsResponse(req, res, {
      status: 403,
      message: "You do not have access to this site's material requests",
    });
    return null;
  }
  return row;
}

async function loadFulfillmentsForRequest(requestId: number) {
  const rows = await db
    .select()
    .from(materialRequestFulfillments)
    .where(eq(materialRequestFulfillments.materialRequestId, requestId))
    .orderBy(desc(materialRequestFulfillments.createdAt));

  const txnIds = [
    ...new Set(
      rows
        .flatMap((r) => [r.transactionId, r.saleTransactionId])
        .filter(Boolean) as string[],
    ),
  ];
  const txnRows = txnIds.length
    ? await db.select().from(transactions).where(inArray(transactions.id, txnIds))
    : [];
  const txnMap = new Map(txnRows.map((t) => [t.id, t]));

  return rows.map((r) =>
    serializeFulfillment(
      r,
      txnMap.get(r.transactionId),
      r.saleTransactionId ? txnMap.get(r.saleTransactionId) : null,
    ),
  );
}

/** Approve ACCOUNT + PURCHASER after a Direct Delivery is posted for this MR. */
async function approveAccountStageForRequest(opts: {
  requestId: number;
  actorId: string;
  note: string;
  /** Inventory SKU to attach when MR was nominal-only. */
  productId?: string | null;
  /** Qty actually sent on the Direct Delivery (preferred for released_qty). */
  deliveredQty?: number | null;
}) {
  const { requestId, actorId, note, productId, deliveredQty } = opts;
  const stages = await db
    .select()
    .from(requestStages)
    .where(eq(requestStages.requestId, requestId));

  const [mr] = await db
    .select()
    .from(materialRequests)
    .where(eq(materialRequests.id, requestId))
    .limit(1);

  const account = stages.find((s) => String(s.stageName).toUpperCase() === "ACCOUNT");
  const purchaser = stages.find(
    (s) => String(s.stageName).toUpperCase() === "PURCHASER",
  );
  const receiving = stages.find(
    (s) => String(s.stageName).toUpperCase() === "RECEIVING",
  );
  const now = new Date();
  const delivered =
    deliveredQty != null && Number.isFinite(Number(deliveredQty))
      ? Number(deliveredQty)
      : null;
  const purchaserNote = (
    delivered != null && delivered > 0
      ? `Purchaser auto-approved via Direct Delivery (released qty ${delivered}). ${note}`
      : `Purchaser auto-approved via Direct Delivery. ${note}`
  ).trim();

  if (account) {
    const alreadyApproved =
      String(account.status || "").toUpperCase() === "APPROVED";
    if (!alreadyApproved) {
      await db
        .update(requestStages)
        .set({
          status: "APPROVED",
          comment: note,
          userId: actorId,
          forwardAt: now,
        })
        .where(eq(requestStages.id, account.id));
    } else if (note && !String(account.comment || "").includes("Direct Delivery")) {
      await db
        .update(requestStages)
        .set({
          comment: [account.comment, note].filter(Boolean).join("\n"),
        })
        .where(eq(requestStages.id, account.id));
    }
  } else {
    await db.insert(requestStages).values({
      requestId,
      stageName: "ACCOUNT",
      status: "APPROVED",
      comment: note,
      userId: actorId,
      forwardAt: now,
      receivedAt: now,
    });
  }

  if (purchaser) {
    const purchaserApproved =
      String(purchaser.status || "").toUpperCase() === "APPROVED";
    await db
      .update(requestStages)
      .set({
        status: "APPROVED",
        comment: purchaserApproved
          ? [purchaser.comment, purchaserNote].filter(Boolean).join("\n")
          : purchaserNote,
        userId: actorId,
        forwardAt: now,
        receivedAt: purchaser.receivedAt || now,
      })
      .where(eq(requestStages.id, purchaser.id));
  } else {
    await db.insert(requestStages).values({
      requestId,
      stageName: "PURCHASER",
      status: "APPROVED",
      comment: purchaserNote,
      userId: actorId,
      receivedAt: now,
      forwardAt: now,
    });
  }

  // Open receiving for site intake after purchaser auto-approve
  if (receiving) {
    if (!receiving.receivedAt) {
      await db
        .update(requestStages)
        .set({ receivedAt: now })
        .where(eq(requestStages.id, receiving.id));
    }
  } else {
    await db.insert(requestStages).values({
      requestId,
      stageName: "RECEIVING",
      status: "PENDING",
      comment: "",
      userId: actorId,
      receivedAt: now,
    });
  }

  // Prefer qty actually dispatched; fall back to requested qty.
  const requestedQty = Number(mr?.qty || 0);
  const currentReleased = Number(mr?.releasedQty || 0);
  const fromDelivery =
    delivered != null && Number.isFinite(delivered) && delivered > 0
      ? delivered
      : null;
  const nextReleased = Math.max(
    currentReleased,
    fromDelivery != null ? fromDelivery : 0,
    Number.isFinite(requestedQty) && requestedQty > 0 && fromDelivery == null
      ? requestedQty
      : 0,
  );
  const mrPatch: Record<string, unknown> = {
    status: "IN_PROGRESS",
    updatedAt: now,
  };
  if (Number.isFinite(nextReleased) && nextReleased > 0) {
    mrPatch.releasedQty = nextReleased;
  }
  if (!mr?.productId && productId) {
    mrPatch.productId = String(productId);
  }

  await db
    .update(materialRequests)
    .set(mrPatch as any)
    .where(eq(materialRequests.id, requestId));

  return {
    releasedQty: nextReleased,
    productId: (mrPatch.productId as string) || mr?.productId || null,
    deliveredQty: fromDelivery,
  };
}

export const fulfillmentService = {
  listForRequest: async (req: Request, res: Response) => {
    try {
      const requestId = Number(req.params.id);
      if (!Number.isFinite(requestId) || requestId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Invalid request id",
        });
      }
      if (!(await ensureRequestAccess(req, res, requestId))) return;

      const data = await loadFulfillmentsForRequest(requestId);
      return sendSiteOpsResponse(req, res, { status: 200, data });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to list fulfillments",
        error: error.message,
      });
    }
  },

  /**
   * After Procure Direct Delivery is saved:
   * create fulfillment row + auto-approve ACCOUNT with delivery details.
   */
  completeFromDirectDelivery: async (req: Request, res: Response) => {
    try {
      const requestId = Number(req.params.id);
      const body = req.body || {};
      const transactionId = String(body.transactionId || body.transaction_id || "").trim();
      const saleTransactionId = String(
        body.saleTransactionId || body.sale_transaction_id || "",
      ).trim();
      const noteFromBody = String(body.note || "").trim();

      if (!Number.isFinite(requestId) || requestId <= 0 || !transactionId) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "material request id and transactionId are required",
        });
      }
      if (!(await ensureRequestAccess(req, res, requestId))) return;

      const actorId = coerceUserId(req.siteOpsUser?.id);
      if (!actorId) {
        return sendSiteOpsResponse(req, res, {
          status: 401,
          message: "Authenticated user required",
        });
      }

      const [purchaseTxn] = await db
        .select()
        .from(transactions)
        .where(eq(transactions.id, transactionId))
        .limit(1);
      if (!purchaseTxn) {
        return sendSiteOpsResponse(req, res, {
          status: 404,
          message: "Direct Delivery transaction not found",
        });
      }
      const txnType = String(purchaseTxn.type || "");
      if (
        txnType !== "dispatch_purchase" &&
        !(
          txnType === "purchase" &&
          String((purchaseTxn as any).stock_destination || "") === "client"
        )
      ) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Only Direct Delivery (dispatch) purchases can fulfill a material request",
        });
      }

      const [existing] = await db
        .select()
        .from(materialRequestFulfillments)
        .where(eq(materialRequestFulfillments.transactionId, transactionId))
        .limit(1);
      if (existing && existing.materialRequestId !== requestId) {
        return sendSiteOpsResponse(req, res, {
          status: 409,
          message: "This Direct Delivery is already linked to another request",
        });
      }

      const invoice =
        purchaseTxn.purchase_invoice_number || purchaseTxn.txn_uid || transactionId;
      const autoNote =
        noteFromBody ||
        `Direct Delivery ${invoice} posted (txn ${purchaseTxn.txn_uid || transactionId})`;

      let fulfillmentRow = existing;
      if (!fulfillmentRow) {
        const [created] = await db
          .insert(materialRequestFulfillments)
          .values({
            materialRequestId: requestId,
            transactionId,
            saleTransactionId: saleTransactionId || null,
            status: "posted",
            note: autoNote,
            createdBy: actorId,
          })
          .returning();
        fulfillmentRow = created;
      } else {
        const [updated] = await db
          .update(materialRequestFulfillments)
          .set({
            saleTransactionId:
              saleTransactionId || fulfillmentRow.saleTransactionId || null,
            status: "posted",
            note: autoNote,
            updatedAt: new Date(),
          })
          .where(eq(materialRequestFulfillments.id, fulfillmentRow.id))
          .returning();
        fulfillmentRow = updated;
      }

      // SKU + qty actually sent on this Direct Delivery.
      const ddLines = await db
        .select({
          product_id: transactionProductJunction.product_id,
          quantity: transactionProductJunction.quantity,
        })
        .from(transactionProductJunction)
        .where(eq(transactionProductJunction.transaction_id, transactionId));

      const [mrBefore] = await db
        .select({
          productId: materialRequests.productId,
          qty: materialRequests.qty,
        })
        .from(materialRequests)
        .where(eq(materialRequests.id, requestId))
        .limit(1);

      let fulfilledProductId: string | null = mrBefore?.productId
        ? String(mrBefore.productId)
        : null;
      let deliveredQty = 0;
      for (const line of ddLines) {
        const q = Number(line.quantity || 0);
        if (!Number.isFinite(q) || q <= 0) continue;
        if (
          fulfilledProductId &&
          String(line.product_id) === fulfilledProductId
        ) {
          deliveredQty += q;
        } else if (!fulfilledProductId) {
          fulfilledProductId = String(line.product_id);
          deliveredQty += q;
        }
      }
      // If MR already had a product but DD only had other lines, still use first DD line.
      if ((!deliveredQty || deliveredQty <= 0) && ddLines.length > 0) {
        fulfilledProductId = String(ddLines[0].product_id);
        deliveredQty = ddLines.reduce(
          (sum, line) => sum + (Number(line.quantity || 0) || 0),
          0,
        );
      }

      const approval = await approveAccountStageForRequest({
        requestId,
        actorId,
        note: autoNote,
        productId: fulfilledProductId,
        deliveredQty: deliveredQty > 0 ? deliveredQty : null,
      });

      const fulfillments = await loadFulfillmentsForRequest(requestId);
      const [mr] = await db
        .select()
        .from(materialRequests)
        .where(eq(materialRequests.id, requestId))
        .limit(1);

      // Soft hold stays on open request; hard stage deduct waits for receiving.
      if (mr?.siteId) {
        try {
          const { recalculateSiteStageUsage } = await import("./requestsService");
          await recalculateSiteStageUsage(Number(mr.siteId));
        } catch (recalcError) {
          console.error(
            `[fulfillment] recalculateSiteStageUsage failed for site ${mr.siteId}:`,
            recalcError,
          );
        }
      }

      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Direct Delivery linked; Account and Purchaser stages approved",
        data: {
          fulfillment: serializeFulfillment(
            fulfillmentRow,
            purchaseTxn,
            null,
          ),
          fulfillments,
          requestId,
          material_request_id: requestId,
          accountApproved: true,
          purchaserApproved: true,
          releasedQty: approval?.releasedQty ?? mr?.releasedQty ?? null,
          deliveredQty: approval?.deliveredQty ?? deliveredQty ?? null,
          productId: approval?.productId ?? mr?.productId ?? null,
          requestStatus: mr?.status || null,
        },
      });
    } catch (error: any) {
      console.error("[fulfillment] completeFromDirectDelivery failed:", error);
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to link Direct Delivery",
        error: error.message,
      });
    }
  },

  /** Prefill helpers for opening Direct Delivery from ACCOUNT step. */
  getDispatchContext: async (req: Request, res: Response) => {
    try {
      const requestId = Number(req.params.id);
      if (!Number.isFinite(requestId) || requestId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Invalid request id",
        });
      }
      if (!(await ensureRequestAccess(req, res, requestId))) return;

      const [mr] = await db
        .select()
        .from(materialRequests)
        .where(eq(materialRequests.id, requestId))
        .limit(1);
      if (!mr) {
        return sendSiteOpsResponse(req, res, {
          status: 404,
          message: "Request not found",
        });
      }

      const [site] = await db
        .select({
          id: constructionSites.id,
          name: constructionSites.name,
          accountReceivableId: constructionSites.accountReceivableId,
        })
        .from(constructionSites)
        .where(eq(constructionSites.id, mr.siteId))
        .limit(1);

      const fulfillments = await loadFulfillmentsForRequest(requestId);

      let materialName: string | null = null;
      const productId = mr.productId ? String(mr.productId) : null;
      const nominalId =
        mr.nominalId != null && Number.isFinite(Number(mr.nominalId))
          ? Number(mr.nominalId)
          : null;

      /** All inventory SKUs that satisfy this MR (exact product and/or same nominal). */
      const matchingProductIds = new Set<string>();
      const preferredCompanyIds = new Set<string>();
      if (productId) matchingProductIds.add(productId);

      const rememberSku = (row: {
        id?: string | null;
        company_id?: string | null;
        name?: string | null;
        brand?: string | null;
      }) => {
        if (row.id) matchingProductIds.add(String(row.id));
        if (row.company_id) preferredCompanyIds.add(String(row.company_id));
      };

      if (productId) {
        const [prod] = await db
          .select({
            id: productsInventory.id,
            name: productsInventory.name,
            brand: productsInventory.brand,
            nominal_id: productsInventory.nominal_id,
            company_id: productsInventory.company_id,
          })
          .from(productsInventory)
          .where(eq(productsInventory.id, productId))
          .limit(1);
        if (prod) {
          rememberSku(prod);
          if (prod.name) {
            materialName = prod.brand
              ? `${prod.brand} - ${prod.name}`
              : prod.name;
          }
        }
        if (
          (nominalId == null || nominalId <= 0) &&
          prod?.nominal_id != null &&
          Number(prod.nominal_id) > 0
        ) {
          const inferredNominal = Number(prod.nominal_id);
          const siblings = await db
            .select({
              id: productsInventory.id,
              company_id: productsInventory.company_id,
              name: productsInventory.name,
              brand: productsInventory.brand,
            })
            .from(productsInventory)
            .where(eq(productsInventory.nominal_id, inferredNominal));
          for (const row of siblings) rememberSku(row);
        }
      }

      let materialUnit: string | null = null;
      if (nominalId != null && nominalId > 0) {
        const [nom] = await db
          .select({ name: productNominals.name, unit: productNominals.unit })
          .from(productNominals)
          .where(eq(productNominals.id, nominalId))
          .limit(1);
        if (!materialName && nom?.name) materialName = nom.name;
        if (nom?.unit) materialUnit = nom.unit;
        const skus = await db
          .select({
            id: productsInventory.id,
            company_id: productsInventory.company_id,
            name: productsInventory.name,
            brand: productsInventory.brand,
          })
          .from(productsInventory)
          .where(eq(productsInventory.nominal_id, nominalId));
        for (const row of skus) rememberSku(row);
      }

      return sendSiteOpsResponse(req, res, {
        status: 200,
        data: {
          materialRequestId: mr.id,
          siteRequestId: mr.siteRequestId,
          siteId: mr.siteId,
          siteName: site?.name || null,
          accountReceivableId: site?.accountReceivableId || null,
          productId,
          nominalId,
          materialName,
          matchingProductIds: [...matchingProductIds],
          preferredCompanyIds: [...preferredCompanyIds],
          qty: mr.qty,
          unit: materialUnit,
          fulfillments,
          hasPostedFulfillment: fulfillments.some((f) => f.status === "posted"),
        },
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to load dispatch context",
        error: error.message,
      });
    }
  },
};

export { loadFulfillmentsForRequest };
