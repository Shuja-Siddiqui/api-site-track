import { and, asc, desc, eq, inArray, max, sql } from "drizzle-orm";
import type { Request, Response } from "express";
import { db } from "../../db";
import { productsInventory } from "../../shared/schema";
import {
  plotSizes,
  stageItems,
  stages,
} from "../../shared/site-ops-schema";
import { hasAnySiteOpsRole } from "../middleware";
import { sendSiteOpsResponse } from "../response";
import { ilikeEquals } from "../utils";

const coerceInventoryProductId = (value: unknown): string | null => {
  const id = String(value ?? "").trim();
  return id || null;
};

const DEFAULT_PLOT_SIZES = [
  { name: "1 Marla", sortOrder: 1 },
  { name: "3 Marla", sortOrder: 2 },
  { name: "5 Marla", sortOrder: 3 },
  { name: "10 Marla", sortOrder: 4 },
  { name: "15 Marla", sortOrder: 5 },
  { name: "1 Kanal", sortOrder: 6 },
  { name: "Other", sortOrder: 99 },
];

const hasManagementAccess = (role: string | undefined) =>
  hasAnySiteOpsRole(role, ["admin", "super_admin", "director", "qa"]);

async function ensureDefaultPlotSizes() {
  const [row] = await db.select({ cnt: sql<number>`count(*)::int` }).from(plotSizes);
  if (Number(row?.cnt || 0) > 0) return;
  await db.insert(plotSizes).values(DEFAULT_PLOT_SIZES).onConflictDoNothing();
}

async function resolvePlotSizeId(raw: unknown): Promise<number | null> {
  if (raw == null || raw === "") return null;
  const asNumber = Number(raw);
  if (Number.isFinite(asNumber) && asNumber > 0) {
    const [byId] = await db
      .select({ id: plotSizes.id })
      .from(plotSizes)
      .where(eq(plotSizes.id, asNumber))
      .limit(1);
    return byId?.id || null;
  }
  const name = String(raw).trim();
  if (!name) return null;
  const [byName] = await db
    .select({ id: plotSizes.id })
    .from(plotSizes)
    .where(ilikeEquals(plotSizes.name, name))
    .limit(1);
  return byName?.id || null;
}

async function loadStageWithItems(stageId: number) {
  const [stage] = await db.select().from(stages).where(eq(stages.id, stageId)).limit(1);
  if (!stage) return null;
  let plotSize = null;
  if (stage.plotSizeId) {
    const [ps] = await db
      .select({ id: plotSizes.id, name: plotSizes.name, sortOrder: plotSizes.sortOrder })
      .from(plotSizes)
      .where(eq(plotSizes.id, stage.plotSizeId))
      .limit(1);
    plotSize = ps || null;
  }
  const items = await db
    .select({
      id: stageItems.id,
      stageId: stageItems.stageId,
      productId: stageItems.productId,
      qty: stageItems.qty,
      createdAt: stageItems.createdAt,
      updatedAt: stageItems.updatedAt,
      product: {
        id: productsInventory.id,
        name: productsInventory.name,
        unit: productsInventory.unit,
        company_name: productsInventory.company_name,
      },
    })
    .from(stageItems)
    .leftJoin(productsInventory, eq(stageItems.productId, productsInventory.id))
    .where(eq(stageItems.stageId, stageId))
    .orderBy(asc(stageItems.id));
  return {
    ...stage,
    plotSize,
    items: items.map((it) => ({
      id: it.id,
      stageId: it.stageId,
      productId: it.productId,
      qty: it.qty,
      createdAt: it.createdAt,
      updatedAt: it.updatedAt,
      product: it.product?.id
        ? {
            id: it.product.id,
            name: it.product.name,
            unit: it.product.unit,
            company_name: it.product.company_name,
          }
        : null,
    })),
  };
}

export const stageService = {
  listPlotSizes: async (req: Request, res: Response) => {
    try {
      await ensureDefaultPlotSizes();
      const rows = await db
        .select()
        .from(plotSizes)
        .orderBy(asc(plotSizes.sortOrder), asc(plotSizes.name));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Plot sizes fetched successfully",
        data: rows,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch plot sizes",
        error: error.message,
      });
    }
  },

  createPlotSize: async (req: Request, res: Response) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to create plot size",
        });
      }
      const name = String(req.body?.name || "").trim();
      if (!name) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Plot size name is required",
        });
      }
      const [maxSort] = await db.select({ v: max(plotSizes.sortOrder) }).from(plotSizes);
      const sortOrder = Number.isFinite(Number(req.body?.sortOrder))
        ? Number(req.body.sortOrder)
        : Number(maxSort?.v || 0) + 1;
      const [created] = await db.insert(plotSizes).values({ name, sortOrder }).returning();
      return sendSiteOpsResponse(req, res, {
        status: 201,
        message: "Plot size created successfully",
        data: created,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to create plot size",
        error: error.message,
      });
    }
  },

  updatePlotSize: async (req: Request, res: Response) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to update plot size",
        });
      }
      const id = Number(req.params?.id);
      const name = String(req.body?.name || "").trim();
      if (!id || !name) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Plot size id and name are required",
        });
      }
      const patch: any = { name, updatedAt: new Date() };
      if (req.body?.sortOrder != null && Number.isFinite(Number(req.body.sortOrder))) {
        patch.sortOrder = Number(req.body.sortOrder);
      }
      const [updated] = await db
        .update(plotSizes)
        .set(patch)
        .where(eq(plotSizes.id, id))
        .returning();
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Plot size updated successfully",
        data: updated,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to update plot size",
        error: error.message,
      });
    }
  },

  deletePlotSize: async (req: Request, res: Response) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to delete plot size",
        });
      }
      const id = Number(req.params?.id);
      if (!id) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Plot size id is required",
        });
      }
      const [existing] = await db.select().from(plotSizes).where(eq(plotSizes.id, id)).limit(1);
      if (!existing) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Plot size not found" });
      }
      if (String(existing.name).toLowerCase() === "other") {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "The default Other plot size cannot be deleted",
        });
      }
      const [stageCount] = await db
        .select({ cnt: sql<number>`count(*)::int` })
        .from(stages)
        .where(eq(stages.plotSizeId, id));
      if (Number(stageCount?.cnt || 0) > 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Cannot delete plot size that still has stages",
        });
      }
      await db.delete(plotSizes).where(eq(plotSizes.id, id));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Plot size deleted successfully",
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to delete plot size",
        error: error.message,
      });
    }
  },

  listStages: async (req: Request, res: Response) => {
    try {
      await ensureDefaultPlotSizes();
      const plotSizeParam =
        req.query.plotSizeId ?? req.query.plot_size ?? req.query.plotSize ?? "";
      let stageRows;
      if (String(plotSizeParam).trim()) {
        const plotSizeId = await resolvePlotSizeId(plotSizeParam);
        if (!plotSizeId) {
          return sendSiteOpsResponse(req, res, {
            status: 200,
            message: "Stages fetched successfully",
            data: [],
          });
        }
        stageRows = await db
          .select()
          .from(stages)
          .where(eq(stages.plotSizeId, plotSizeId))
          .orderBy(asc(stages.id));
      } else {
        stageRows = await db.select().from(stages).orderBy(asc(stages.id));
      }
      const data = await Promise.all(stageRows.map((s) => loadStageWithItems(s.id)));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Stages fetched successfully",
        data,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch stages",
        error: error.message,
      });
    }
  },

  createStage: async (req: Request, res: Response) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to create stage",
        });
      }
      await ensureDefaultPlotSizes();
      const name = String(req.body?.name || "").trim();
      if (!name) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Stage name is required",
        });
      }
      let plotSizeId = await resolvePlotSizeId(
        req.body?.plotSizeId ?? req.body?.plot_size ?? req.body?.plotSize,
      );
      if (!plotSizeId) {
        const [other] = await db
          .select({ id: plotSizes.id })
          .from(plotSizes)
          .where(ilikeEquals(plotSizes.name, "Other"))
          .limit(1);
        plotSizeId = other?.id || null;
      }
      const [created] = await db.insert(stages).values({ name, plotSizeId }).returning();
      const withPlot = await loadStageWithItems(created.id);
      return sendSiteOpsResponse(req, res, {
        status: 201,
        message: "Stage created successfully",
        data: withPlot
          ? {
              id: withPlot.id,
              name: withPlot.name,
              plotSizeId: withPlot.plotSizeId,
              createdAt: withPlot.createdAt,
              updatedAt: withPlot.updatedAt,
              plotSize: withPlot.plotSize,
            }
          : created,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to create stage",
        error: error.message,
      });
    }
  },

  updateStage: async (req: Request, res: Response) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to update stage",
        });
      }
      const stageId = Number(req.params?.id);
      const name = String(req.body?.name || "").trim();
      if (!stageId || !name) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "stage id and name are required",
        });
      }
      const patch: any = { name, updatedAt: new Date() };
      if (
        req.body?.plotSizeId != null ||
        req.body?.plot_size != null ||
        req.body?.plotSize != null
      ) {
        patch.plotSizeId = await resolvePlotSizeId(
          req.body?.plotSizeId ?? req.body?.plot_size ?? req.body?.plotSize,
        );
      }
      const [updated] = await db
        .update(stages)
        .set(patch)
        .where(eq(stages.id, stageId))
        .returning();
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Stage updated successfully",
        data: updated,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to update stage",
        error: error.message,
      });
    }
  },

  deleteStage: async (req: Request, res: Response) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to delete stage",
        });
      }
      const stageId = Number(req.params?.id);
      if (!stageId) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "stage id is required",
        });
      }
      const [existing] = await db
        .select({ id: stages.id, name: stages.name })
        .from(stages)
        .where(eq(stages.id, stageId))
        .limit(1);
      if (!existing) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Stage not found" });
      }
      await db.delete(stages).where(eq(stages.id, stageId));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Stage deleted successfully",
        data: existing,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to delete stage",
        error: error.message,
      });
    }
  },

  addStageItem: async (req: Request, res: Response) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to add stage item",
        });
      }
      const stageId = Number(req.params?.id);
      const productId = coerceInventoryProductId(req.body?.productId);
      if (!stageId || !productId) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "stageId and productId are required",
        });
      }
      const [[stage], [product]] = await Promise.all([
        db.select({ id: stages.id }).from(stages).where(eq(stages.id, stageId)).limit(1),
        db
          .select({
            id: productsInventory.id,
            name: productsInventory.name,
            unit: productsInventory.unit,
            company_name: productsInventory.company_name,
          })
          .from(productsInventory)
          .where(eq(productsInventory.id, productId))
          .limit(1),
      ]);
      if (!stage || !product) {
        return sendSiteOpsResponse(req, res, {
          status: 404,
          message: "Stage or product not found",
        });
      }
      let qty = Number(req.body?.qty);
      if (!Number.isFinite(qty)) {
        const [lastItem] = await db
          .select({ qty: stageItems.qty })
          .from(stageItems)
          .where(eq(stageItems.productId, productId))
          .orderBy(desc(stageItems.createdAt))
          .limit(1);
        qty = Number(lastItem?.qty || 0);
      }
      const [created] = await db
        .insert(stageItems)
        .values({ stageId, productId, qty })
        .returning();
      return sendSiteOpsResponse(req, res, {
        status: 201,
        message: "Stage item added successfully",
        data: {
          ...created,
          product: {
            id: product.id,
            name: product.name,
            unit: product.unit,
            company_name: product.company_name,
          },
        },
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to add stage item",
        error: error.message,
      });
    }
  },

  addStageItemsBulk: async (req: Request, res: Response) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to add stage items",
        });
      }
      const stageId = Number(req.params?.id);
      const productIds: string[] = Array.isArray(req.body?.productIds)
        ? req.body.productIds
            .map((id: unknown) => coerceInventoryProductId(id))
            .filter((id: string | null): id is string => Boolean(id))
        : [];
      const quantities: Record<string, unknown> =
        req.body?.quantities && typeof req.body.quantities === "object"
          ? (req.body.quantities as Record<string, unknown>)
          : {};
      if (!stageId || productIds.length === 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "stageId and at least one productId are required",
        });
      }
      const [stage] = await db
        .select({ id: stages.id })
        .from(stages)
        .where(eq(stages.id, stageId))
        .limit(1);
      if (!stage) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Stage not found" });
      }
      const uniqueProductIds = [...new Set(productIds)];
      const existingProducts = await db
        .select({ id: productsInventory.id })
        .from(productsInventory)
        .where(inArray(productsInventory.id, uniqueProductIds));
      const existingProductIds = new Set(existingProducts.map((p) => p.id));
      const validProductIds = uniqueProductIds.filter((id) =>
        existingProductIds.has(id),
      );
      if (!validProductIds.length) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "No valid products selected",
        });
      }
      await db.insert(stageItems).values(
        validProductIds.map((productId) => {
          const rawQty = quantities[productId] ?? quantities[String(productId)] ?? 0;
          const qty = Number(rawQty);
          return { stageId, productId, qty: Number.isFinite(qty) ? qty : 0 };
        }),
      );
      const stageWithItems = await loadStageWithItems(stageId);
      return sendSiteOpsResponse(req, res, {
        status: 201,
        message: "Stage items added successfully",
        data: stageWithItems,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to add stage items",
        error: error.message,
      });
    }
  },

  updateStageItem: async (req: Request, res: Response) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to update stage item",
        });
      }
      const stageId = Number(req.params?.id);
      const itemId = Number(req.params?.itemId);
      if (!stageId || !itemId) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "stageId and itemId are required",
        });
      }
      const [existing] = await db
        .select()
        .from(stageItems)
        .where(and(eq(stageItems.id, itemId), eq(stageItems.stageId, stageId)))
        .limit(1);
      if (!existing) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Stage item not found" });
      }
      const patch: any = { updatedAt: new Date() };
      if (req.body?.productId != null) {
        const productId = coerceInventoryProductId(req.body.productId);
        if (!productId) {
          return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid productId" });
        }
        const [product] = await db
          .select({ id: productsInventory.id })
          .from(productsInventory)
          .where(eq(productsInventory.id, productId))
          .limit(1);
        if (!product) {
          return sendSiteOpsResponse(req, res, { status: 404, message: "Product not found" });
        }
        patch.productId = productId;
      }
      if (req.body?.qty != null && req.body?.qty !== "") {
        const qty = Number(req.body.qty);
        if (!Number.isFinite(qty)) {
          return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid qty" });
        }
        patch.qty = qty;
      }
      const [updated] = await db
        .update(stageItems)
        .set(patch)
        .where(eq(stageItems.id, itemId))
        .returning();
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Stage item updated successfully",
        data: updated,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to update stage item",
        error: error.message,
      });
    }
  },

  deleteStageItem: async (req: Request, res: Response) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to delete stage item",
        });
      }
      const stageId = Number(req.params?.id);
      const itemId = Number(req.params?.itemId);
      if (!stageId || !itemId) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "stageId and itemId are required",
        });
      }
      await db
        .delete(stageItems)
        .where(and(eq(stageItems.id, itemId), eq(stageItems.stageId, stageId)));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Stage item deleted successfully",
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to delete stage item",
        error: error.message,
      });
    }
  },
};
