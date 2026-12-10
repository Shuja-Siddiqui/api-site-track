import { eq } from "drizzle-orm";
import type { Request, Response } from "express";
import { db } from "../../db";
import { contractorData } from "../../shared/site-ops-schema";
import { sendSiteOpsResponse } from "../response";
import { siteExists } from "../utils";

const normalizeContractorRows = (rows: any[]) =>
  rows
    .map((row, index) => {
      const normalizedName = String(row?.name || "").trim().toUpperCase();
      return {
        id: Number(row?.id) || index + 1,
        name: normalizedName,
        price: row?.price ?? "",
      };
    })
    .filter((row) => row.name);

export const contractorDataService = {
  createOrUpdate: async (req: Request, res: Response) => {
    try {
      if (String(req.siteOpsUser?.role || "") === "qa") {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "QA users can only view contractor data",
        });
      }
      const siteId = Number(req.body?.siteId);
      const data = req.body?.data;
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid siteId is required",
        });
      }
      if (!Array.isArray(data)) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "data must be an array",
        });
      }
      if (!(await siteExists(siteId))) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Site not found" });
      }
      const payload = { contractors: normalizeContractorRows(data) };
      const [existing] = await db
        .select({ id: contractorData.id })
        .from(contractorData)
        .where(eq(contractorData.siteId, siteId))
        .limit(1);
      let saved;
      if (existing) {
        [saved] = await db
          .update(contractorData)
          .set({ data: payload, updatedAt: new Date() })
          .where(eq(contractorData.siteId, siteId))
          .returning();
      } else {
        [saved] = await db
          .insert(contractorData)
          .values({ siteId, data: payload })
          .returning();
      }
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Contractor data saved successfully",
        data: saved,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to save contractor data",
        error: error.message,
      });
    }
  },

  getBySiteId: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.id);
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid siteId is required",
        });
      }
      const [result] = await db
        .select()
        .from(contractorData)
        .where(eq(contractorData.siteId, siteId))
        .limit(1);
      const rawData: any = result?.data;
      const contractors = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.contractors)
          ? rawData.contractors
          : [];
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Contractor data fetched successfully",
        data: result ? { ...result, data: contractors } : { siteId, data: [] },
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch contractor data",
        error: error.message,
      });
    }
  },

  deleteBySiteId: async (req: Request, res: Response) => {
    try {
      if (String(req.siteOpsUser?.role || "") === "qa") {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "QA users can only view contractor data",
        });
      }
      const siteId = Number(req.params.id);
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid siteId is required",
        });
      }
      await db.delete(contractorData).where(eq(contractorData.siteId, siteId));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Contractor data deleted successfully",
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to delete contractor data",
        error: error.message,
      });
    }
  },
};
