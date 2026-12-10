import { eq } from "drizzle-orm";
import type { Request, Response } from "express";
import { db } from "../../db";
import { materialTotals } from "../../shared/site-ops-schema";
import { sendSiteOpsResponse } from "../response";
import { siteExists } from "../utils";

export const materialTotalService = {
  createOrUpdate: async (req: Request, res: Response) => {
    try {
      const { siteId, file_name, data } = req.body || {};
      if (!siteId || !data || !file_name) {
        return res.status(400).json({
          message: "siteId, file_name, and data are required",
          status: 400,
        });
      }
      if (!(await siteExists(Number(siteId)))) {
        return res.status(404).json({ message: "Site not found", status: 404 });
      }

      const [existing] = await db
        .select()
        .from(materialTotals)
        .where(eq(materialTotals.siteId, Number(siteId)))
        .limit(1);

      let result;
      if (existing) {
        let currentData: any[] = Array.isArray(existing.data) ? (existing.data as any[]) : [];
        const index = currentData.findIndex(
          (item) => item.description === data.description,
        );
        if (index !== -1) {
          currentData[index] = { ...currentData[index], ...data };
        }
        const [updated] = await db
          .update(materialTotals)
          .set({ data: currentData, file_name, updatedAt: new Date() })
          .where(eq(materialTotals.siteId, Number(siteId)))
          .returning();
        result = updated;
      } else {
        const [created] = await db
          .insert(materialTotals)
          .values({
            siteId: Number(siteId),
            data,
            file_name,
          })
          .returning();
        result = created;
      }

      return res.status(200).json({
        message: "Material total saved successfully",
        status: 200,
        data: result,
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
      const [material] = await db
        .select()
        .from(materialTotals)
        .where(eq(materialTotals.siteId, siteId))
        .limit(1);
      if (!material) {
        return sendSiteOpsResponse(req, res, {
          message: "No material total found for this site",
          status: 404,
        });
      }
      const limitRaw = Number(req.query.limit);
      const rows = Array.isArray(material?.data) ? (material.data as any[]) : [];
      const useLimit =
        Number.isFinite(limitRaw) && limitRaw > 0 && Array.isArray(material?.data);
      const limitedData = useLimit
        ? rows.slice(0, Math.min(Math.floor(limitRaw), 100))
        : material.data;
      return sendSiteOpsResponse(req, res, {
        message: "Material total fetched successfully",
        status: 200,
        data: useLimit
          ? { ...material, data: limitedData, totalCount: rows.length }
          : material,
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
      const siteId = parseInt(String(req.params.id), 10);
      await db.delete(materialTotals).where(eq(materialTotals.siteId, siteId));
      return sendSiteOpsResponse(req, res, {
        message: "Material total deleted successfully",
        status: 200,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to delete material total",
        status: 500,
        error: error.message,
      });
    }
  },
};
