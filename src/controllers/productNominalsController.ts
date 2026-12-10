import type { Request, Response } from "express";
import { insertProductNominalSchema } from "../shared/schema";
import { productNominalsService } from "../services/productNominalsService";

export const productNominalsController = {
  async list(req: Request, res: Response) {
    try {
      const data = await productNominalsService.list({
        search: String(req.query.search || ""),
      });
      res.json({ success: true, data, count: data.length });
    } catch (error) {
      console.error("Error listing product nominals:", error);
      res.status(500).json({
        success: false,
        message: "Failed to list product nominals",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  },

  async getById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ success: false, message: "Invalid id" });
      }
      const row = await productNominalsService.getById(id);
      if (!row) {
        return res.status(404).json({ success: false, message: "Not found" });
      }
      const skus = await productNominalsService.getSkus(id);
      res.json({ success: true, data: { ...row, skus } });
    } catch (error) {
      console.error("Error fetching product nominal:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch product nominal",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  },

  async getSkus(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ success: false, message: "Invalid id" });
      }
      const data = await productNominalsService.getSkus(id);
      res.json({ success: true, data, count: data.length });
    } catch (error) {
      console.error("Error fetching nominal SKUs:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch SKUs for nominal",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  },

  async create(req: Request, res: Response) {
    try {
      const parsed = insertProductNominalSchema.parse(req.body || {});
      const data = await productNominalsService.create(parsed);
      res.status(201).json({ success: true, data });
    } catch (error: any) {
      const message = error?.message || "Failed to create product nominal";
      const status = message.includes("required") ? 400 : 500;
      res.status(status).json({
        success: false,
        message,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  },

  async update(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ success: false, message: "Invalid id" });
      }
      const parsed = insertProductNominalSchema.partial().parse(req.body || {});
      const data = await productNominalsService.update(id, parsed);
      if (!data) {
        return res.status(404).json({ success: false, message: "Not found" });
      }
      res.json({ success: true, data });
    } catch (error: any) {
      const message = error?.message || "Failed to update product nominal";
      const status = message.includes("required") ? 400 : 500;
      res.status(status).json({
        success: false,
        message,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  },

  async remove(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ success: false, message: "Invalid id" });
      }
      const ok = await productNominalsService.remove(id);
      if (!ok) {
        return res.status(404).json({ success: false, message: "Not found" });
      }
      res.json({ success: true, message: "Deleted" });
    } catch (error) {
      console.error("Error deleting product nominal:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete product nominal",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  },
};
