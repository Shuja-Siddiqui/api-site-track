import { eq } from "drizzle-orm";
import type { Request, Response } from "express";
import { productsService as procureProductsService } from "../../services/productsService";
import { productsInventory } from "../../shared/schema";
import { db } from "../../db";
import { sendSiteOpsResponse } from "../response";
import { resolveProcureProductScopeForUser } from "./procurePurchaserNominalScope";
import { coerceUserId } from "../utils";
import { getRoleCompanyScope, mergePurchaserScopeFilters } from "../../utils/purchaserScope";

function toSiteOpsProduct(row: {
  id: string;
  name: string;
  unit?: string | null;
  brand?: string | null;
  company_id?: string | null;
  company_name?: string | null;
  quantity?: number | null;
  current_price?: number | null;
  nominal_id?: number | null;
  nominal_name?: string | null;
  nominal_unit?: string | null;
}) {
  return {
    id: row.id,
    name: row.name,
    unit: row.unit || "",
    brand: row.brand || null,
    company_id: row.company_id || null,
    company_name: row.company_name || null,
    quantity: row.quantity ?? 0,
    current_price: row.current_price ?? 0,
    nominal_id: row.nominal_id ?? null,
    nominal_name: row.nominal_name || null,
    nominal_unit: row.nominal_unit || null,
  };
}

/**
 * Site-ops product API: read adapter over Procure products_inventory.
 * Create/update/delete of catalog lives in Procure `/api/products` only.
 */
export const productNominalsService = {
  /** Reject writes — catalog is Procure-owned. */
  createProduct: async (req: Request, res: Response) => {
    return sendSiteOpsResponse(req, res, {
      status: 405,
      message:
        "Create products in Procure Products. Site-ops uses company inventory SKUs.",
    });
  },

  getAllProducts: async (req: Request, res: Response) => {
    try {
      const scope = await getRoleCompanyScope({
        userId: coerceUserId(req.siteOpsUser?.id) || (req.user as any)?.userId || "",
        role: String(req.siteOpsUser?.role || (req.user as any)?.role || ""),
      } as any);
      const filters = mergePurchaserScopeFilters({}, scope);
      const result = await procureProductsService.getAllProducts(filters as any);
      const products = (result.data || []).map(toSiteOpsProduct);
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Products fetched",
        data: products,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to fetch products",
        error: error.message,
      });
    }
  },

  /** Purchaser request wall → inventory product ids. */
  getProcureNominalScope: async (req: Request, res: Response) => {
    try {
      const userId = coerceUserId(req.siteOpsUser?.id);
      const scope = await resolveProcureProductScopeForUser(userId);
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Procure product scope resolved",
        data: scope,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to resolve procure product scope",
        error: error.message,
      });
    }
  },

  getProcureProductScope: async (req: Request, res: Response) => {
    return productNominalsService.getProcureNominalScope(req, res);
  },

  updateProduct: async (req: Request, res: Response) => {
    return sendSiteOpsResponse(req, res, {
      status: 405,
      message:
        "Update products in Procure Products. Site-ops uses company inventory SKUs.",
    });
  },

  deleteProduct: async (req: Request, res: Response) => {
    return sendSiteOpsResponse(req, res, {
      status: 405,
      message:
        "Delete products in Procure Products. Site-ops uses company inventory SKUs.",
    });
  },

  getBillProducts: async (req: Request, res: Response) => {
    return sendSiteOpsResponse(req, res, {
      status: 200,
      message: "Bill products not tracked in site-ops (legacy ST)",
      data: [],
    });
  },

  getPaidProductsBySiteAndProduct: async (req: Request, res: Response) => {
    return sendSiteOpsResponse(req, res, {
      status: 200,
      message: "Paid products not tracked in site-ops (legacy ST)",
      data: [],
    });
  },

  getLastPurchased: async (req: Request, res: Response) => {
    return sendSiteOpsResponse(req, res, {
      status: 200,
      message: "Last purchased not tracked in site-ops (legacy ST)",
      data: null,
    });
  },

  /** Generic material kinds (Cement) for MR ask / BOM grouping. */
  listNominals: async (req: Request, res: Response) => {
    try {
      const { productNominalsService: core } = await import(
        "../../services/productNominalsService"
      );
      const data = await core.list({
        search: String(req.query.search || ""),
      });
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Product nominals fetched",
        data,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch product nominals",
        error: error.message,
      });
    }
  },

  listNominalSkus: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Invalid nominal id",
        });
      }
      const { productNominalsService: core } = await import(
        "../../services/productNominalsService"
      );
      const data = await core.getSkus(id);
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Nominal SKUs fetched",
        data,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch nominal SKUs",
        error: error.message,
      });
    }
  },
};

export async function getInventoryProductById(id: string) {
  const [row] = await db
    .select({
      id: productsInventory.id,
      name: productsInventory.name,
      unit: productsInventory.unit,
      brand: productsInventory.brand,
      company_id: productsInventory.company_id,
      company_name: productsInventory.company_name,
    })
    .from(productsInventory)
    .where(eq(productsInventory.id, id))
    .limit(1);
  return row || null;
}
