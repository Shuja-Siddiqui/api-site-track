import { and, eq } from "drizzle-orm";
import type { Request, Response } from "express";
import { db } from "../../db";
import {
  constructionSites,
  extraMaterials,
  materialTotals,
  stageMaterials,
} from "../../shared/site-ops-schema";
import { sendSiteOpsResponse } from "../response";
import { siteExists, wantsTruthyQuery } from "../utils";
import { recalculateSiteStageUsage } from "./requestsService";

export const stageMaterialService = {
  createOrUpdate: async (req: Request, res: Response) => {
    try {
      const { siteId, data } = req.body || {};
      if (!siteId || !data) {
        return res.status(400).json({
          message: "siteId and data are required",
          status: 400,
        });
      }
      if (!(await siteExists(Number(siteId)))) {
        return res.status(404).json({ message: "Site not found", status: 404 });
      }

      const mergeStageItems = (items: any[]) => {
        const map: Record<string, any> = {};
        for (const it of items) {
          const pid = it.productId;
          if (!map[pid]) {
            map[pid] = { ...it };
            map[pid].qty = parseFloat(it.qty) || 0;
            map[pid].used_qty = parseFloat(it.used_qty) || 0;
            map[pid].purchase_qty = parseFloat(it.purchase_qty) || 0;
            map[pid].amount = parseFloat(it.amount) || 0;
          } else {
            map[pid].qty += parseFloat(it.qty) || 0;
            map[pid].used_qty += parseFloat(it.used_qty) || 0;
            map[pid].purchase_qty += parseFloat(it.purchase_qty) || 0;
            map[pid].amount += parseFloat(it.amount) || 0;
          }
        }
        return Object.values(map);
      };

      const stageData = { ...data };
      for (const stageKey of Object.keys(stageData)) {
        const stage = stageData[stageKey];
        if (stage?.stageNumber != null && stage.stageNumber !== "") {
          const parsed = Number.parseInt(String(stage.stageNumber), 10);
          if (Number.isFinite(parsed) && parsed > 0) stage.stageNumber = parsed;
          else delete stage.stageNumber;
        }
        const items = stage.items || [];
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const productId = String(item.productId || "").trim();
          if (!productId) continue;
          const [existingExtra] = await db
            .select()
            .from(extraMaterials)
            .where(
              and(
                eq(extraMaterials.siteId, Number(siteId)),
                eq(extraMaterials.productId, productId),
              ),
            )
            .limit(1);
          if (existingExtra) {
            item.purchase_qty = existingExtra.purchase_qty || 0;
            item.rate = existingExtra.rate || item.rate || 0;
            item.amount = existingExtra.amount || item.amount || 0;
            await db.delete(extraMaterials).where(eq(extraMaterials.id, existingExtra.id));
          }
        }
        stage.items = mergeStageItems(items);
        if (!Array.isArray(stage.extraMaterial)) stage.extraMaterial = [];
      }

      const [existing] = await db
        .select()
        .from(stageMaterials)
        .where(eq(stageMaterials.siteId, Number(siteId)))
        .limit(1);

      let stageResult;
      if (existing) {
        const [updated] = await db
          .update(stageMaterials)
          .set({ data: stageData, updatedAt: new Date() })
          .where(eq(stageMaterials.siteId, Number(siteId)))
          .returning();
        stageResult = updated;
      } else {
        const stageNames = Object.keys(stageData);
        const firstStageName = stageNames.length > 0 ? stageNames[0] : null;
        const [created] = await db
          .insert(stageMaterials)
          .values({ siteId: Number(siteId), data: stageData })
          .returning();
        stageResult = created;
        if (firstStageName) {
          await db
            .update(constructionSites)
            .set({ currentStage: firstStageName, updated_at: new Date() })
            .where(eq(constructionSites.id, Number(siteId)));
        }
      }

      const materialTotalsMap: Record<string, any> = {};
      for (const stageKey of Object.keys((stageResult.data as any) || {})) {
        const stage = (stageResult.data as any)[stageKey] || {};
        for (const it of stage.items || []) {
          const productId = it.productId;
          const qty = parseFloat(it.qty) || 0;
          const usedQty = parseFloat(it.used_qty) || 0;
          const purchase_qty = parseFloat(it.purchase_qty) || 0;
          const amount = parseFloat(it.amount) || 0;
          if (!materialTotalsMap[productId]) {
            materialTotalsMap[productId] = {
              productId,
              quantity: 0,
              used_qty: 0,
              rate: it.rate || 0,
              purchase_qty: 0,
              amount: 0,
            };
          }
          materialTotalsMap[productId].quantity = parseFloat(
            (materialTotalsMap[productId].quantity + qty).toFixed(6),
          );
          materialTotalsMap[productId].used_qty = parseFloat(
            (materialTotalsMap[productId].used_qty + usedQty).toFixed(6),
          );
          materialTotalsMap[productId].purchase_qty = parseFloat(
            (materialTotalsMap[productId].purchase_qty + purchase_qty).toFixed(6),
          );
          materialTotalsMap[productId].amount = parseFloat(
            (materialTotalsMap[productId].amount + amount).toFixed(6),
          );
          if (it.rate !== undefined) materialTotalsMap[productId].rate = it.rate;
        }
      }

      const formattedData = Object.values(materialTotalsMap).map((item: any) => ({
        productId: item.productId,
        quantity: parseFloat((item.quantity || 0).toFixed(6)),
        used_qty: parseFloat((item.used_qty || 0).toFixed(6)),
        rate: item.rate || 0,
        purchase_qty: parseFloat((item.purchase_qty || 0).toFixed(6)),
        amount: parseFloat((item.amount || 0).toFixed(6)),
      }));

      const [existingTotal] = await db
        .select({ id: materialTotals.id })
        .from(materialTotals)
        .where(eq(materialTotals.siteId, Number(siteId)))
        .limit(1);
      if (existingTotal) {
        await db
          .update(materialTotals)
          .set({ data: formattedData, updatedAt: new Date() })
          .where(eq(materialTotals.siteId, Number(siteId)));
      } else {
        await db.insert(materialTotals).values({
          siteId: Number(siteId),
          data: formattedData,
        });
      }

      return res.status(200).json({
        message:
          "Stage material saved, duplicates merged, material total updated, extra material consumed",
        status: 200,
        data: stageResult,
      });
    } catch (error: any) {
      console.error("Error in createOrUpdate:", error);
      return res.status(500).json({
        message: "Failed to save material total",
        status: 500,
        error: error.message,
      });
    }
  },

  getBySiteId: async (req: Request, res: Response) => {
    try {
      const siteId = parseInt(String(req.params.id), 10);
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId is required",
          status: 400,
        });
      }
      const skipRecalc = wantsTruthyQuery(req.query.skipRecalc || req.query.summary);
      if (!skipRecalc) {
        try {
          await recalculateSiteStageUsage(siteId);
        } catch (recalcError) {
          console.error(
            `[StageMaterial.getBySiteId] recalculateSiteStageUsage failed for site ${siteId}:`,
            recalcError,
          );
        }
      }
      const [material] = await db
        .select()
        .from(stageMaterials)
        .where(eq(stageMaterials.siteId, siteId))
        .limit(1);
      if (!material) {
        return sendSiteOpsResponse(req, res, {
          message: "No material total found for this site",
          status: 404,
        });
      }
      return sendSiteOpsResponse(req, res, {
        message: "Material total fetched successfully",
        status: 200,
        data: material,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch material total",
        status: 500,
        error: error.message,
      });
    }
  },

  deleteBySiteId: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.id);
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId is required",
          status: 400,
        });
      }
      await db.delete(stageMaterials).where(eq(stageMaterials.siteId, siteId));
      return sendSiteOpsResponse(req, res, {
        message: "Stage material deleted successfully",
        status: 200,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to delete stage material",
        status: 500,
        error: error.message,
      });
    }
  },
};
