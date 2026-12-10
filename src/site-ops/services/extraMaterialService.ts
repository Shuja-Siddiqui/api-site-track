import { desc, eq } from "drizzle-orm";
import type { Request, Response } from "express";
import { db } from "../../db";
import { productsInventory } from "../../shared/schema";
import { extraMaterials } from "../../shared/site-ops-schema";
import { sendSiteOpsResponse } from "../response";

export const extraMaterialService = {
  getExtraMaterialsBySite: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.siteId);
      const rows = await db
        .select({
          id: extraMaterials.id,
          siteId: extraMaterials.siteId,
          productId: extraMaterials.productId,
          purchase_qty: extraMaterials.purchase_qty,
          rate: extraMaterials.rate,
          amount: extraMaterials.amount,
          createdAt: extraMaterials.createdAt,
          updatedAt: extraMaterials.updatedAt,
          product: {
            id: productsInventory.id,
            name: productsInventory.name,
            unit: productsInventory.unit,
            company_name: productsInventory.company_name,
          },
        })
        .from(extraMaterials)
        .leftJoin(productsInventory, eq(extraMaterials.productId, productsInventory.id))
        .where(eq(extraMaterials.siteId, siteId))
        .orderBy(desc(extraMaterials.createdAt));

      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Extra materials fetched successfully",
        data: rows.map((r) => ({
          ...r,
          product: r.product?.id
            ? {
                id: r.product.id,
                name: r.product.name,
                unit: r.product.unit,
                company_name: r.product.company_name,
              }
            : null,
        })),
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch extra materials",
        error: error.message,
      });
    }
  },
};
