import { and, asc, count, eq, ilike, inArray, sql } from "drizzle-orm";
import { db } from "../db";
import {
  productNominals,
  productsInventory,
  type InsertProductNominal,
} from "../shared/schema";

const normalizeName = (value: unknown) => String(value || "").trim();
const normalizeUnit = (value: unknown) => {
  const u = String(value || "").trim();
  return u || null;
};

export const productNominalsService = {
  async list(filters?: { search?: string }) {
    const conditions = [];
    if (filters?.search) {
      conditions.push(ilike(productNominals.name, `%${filters.search}%`));
    }
    let q = db.select().from(productNominals).$dynamic();
    if (conditions.length) q = q.where(and(...conditions));
    const rows = await q.orderBy(asc(productNominals.name));

    const ids = rows.map((r) => r.id);
    const skuCounts =
      ids.length === 0
        ? []
        : await db
            .select({
              nominal_id: productsInventory.nominal_id,
              count: count(),
            })
            .from(productsInventory)
            .where(inArray(productsInventory.nominal_id, ids))
            .groupBy(productsInventory.nominal_id);
    const countMap = new Map(
      skuCounts.map((r) => [r.nominal_id as number, Number(r.count || 0)]),
    );

    return rows.map((row) => ({
      ...row,
      skuCount: countMap.get(row.id) || 0,
    }));
  },

  async getById(id: number) {
    const [row] = await db
      .select()
      .from(productNominals)
      .where(eq(productNominals.id, id))
      .limit(1);
    return row || null;
  },

  async getSkus(nominalId: number) {
    return db
      .select({
        id: productsInventory.id,
        name: productsInventory.name,
        brand: productsInventory.brand,
        unit: productsInventory.unit,
        quantity: productsInventory.quantity,
        current_price: productsInventory.current_price,
        company_id: productsInventory.company_id,
        company_name: productsInventory.company_name,
        product_category: productsInventory.product_category,
        nominal_id: productsInventory.nominal_id,
      })
      .from(productsInventory)
      .where(eq(productsInventory.nominal_id, nominalId))
      .orderBy(asc(productsInventory.name));
  },

  async create(data: InsertProductNominal) {
    const name = normalizeName(data.name);
    if (!name) throw new Error("Name is required");
    const unit = normalizeUnit(data.unit);

    const existing = await db
      .select()
      .from(productNominals)
      .where(
        and(
          sql`lower(btrim(${productNominals.name})) = lower(${name})`,
          sql`lower(btrim(coalesce(${productNominals.unit}, ''))) = lower(${unit || ""})`,
        ),
      )
      .limit(1);
    if (existing[0]) {
      return existing[0];
    }

    const [created] = await db
      .insert(productNominals)
      .values({ name, unit })
      .returning();
    return created;
  },

  async update(id: number, data: Partial<InsertProductNominal>) {
    const patch: Partial<typeof productNominals.$inferInsert> = {
      updated_at: sql`now()` as any,
    };
    if (data.name !== undefined) {
      const name = normalizeName(data.name);
      if (!name) throw new Error("Name is required");
      patch.name = name;
    }
    if (data.unit !== undefined) {
      patch.unit = normalizeUnit(data.unit);
    }
    const [updated] = await db
      .update(productNominals)
      .set(patch)
      .where(eq(productNominals.id, id))
      .returning();
    return updated || null;
  },

  async remove(id: number) {
    // Unlink SKUs first (FK is ON DELETE SET NULL, but be explicit).
    await db
      .update(productsInventory)
      .set({ nominal_id: null, updated_at: sql`now()` })
      .where(eq(productsInventory.nominal_id, id));
    const result = await db
      .delete(productNominals)
      .where(eq(productNominals.id, id));
    return (result.rowCount ?? 0) > 0;
  },
};
