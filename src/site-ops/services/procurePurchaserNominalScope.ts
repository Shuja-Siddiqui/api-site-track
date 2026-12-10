import { desc, eq, inArray } from "drizzle-orm";
import { db } from "../../db";
import {
  accountReceivableCompanyBalances,
  accountReceivables,
  companies,
  productsInventory,
  purchasersProductJunction,
  users,
} from "../../shared/schema";
import { companiesService } from "../../services/companiesService";

function parseMoney(value: unknown): number {
  if (value === null || value === undefined || value === "") return 0;
  const n = parseFloat(String(value));
  return Number.isFinite(n) ? n : 0;
}

export type SiteArCompanyBalanceInput = {
  company_id: string;
  initial_balance?: string | number;
};

export type ProcureProductScope = {
  purchaserAllProducts: boolean;
  /** Procure products_inventory ids (UUID strings). */
  productIds: string[];
};

/** @deprecated Use ProcureProductScope */
export type ProcureNominalScope = ProcureProductScope;

/**
 * Resolve Procure inventory product ids a user may deal with on site-ops,
 * using company/purchaser walls (not SitePurchaser membership).
 */
export async function resolveProcureProductScopeForUser(
  userId: string | null | undefined,
): Promise<ProcureProductScope> {
  if (!userId) {
    return { purchaserAllProducts: false, productIds: [] };
  }

  const [user] = await db
    .select({
      id: users.id,
      role: users.role,
      purchaser_id: users.purchaser_id,
      purchaser_all_products: users.purchaser_all_products,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) {
    return { purchaserAllProducts: false, productIds: [] };
  }

  const role = String(user.role || "").toLowerCase();
  if (role !== "purchaser") {
    return { purchaserAllProducts: true, productIds: [] };
  }

  const purchaserId = user.purchaser_id?.trim() || "";
  if (!purchaserId) {
    return { purchaserAllProducts: false, productIds: [] };
  }

  const companyIds =
    await companiesService.getAccessibleCompanyIdsForPurchaser(purchaserId);
  if (!companyIds.length) {
    return { purchaserAllProducts: false, productIds: [] };
  }

  const allProductsFlag = Boolean(user.purchaser_all_products);
  let skus: Array<{ id: string }> = [];

  if (allProductsFlag) {
    skus = await db
      .select({ id: productsInventory.id })
      .from(productsInventory)
      .where(inArray(productsInventory.company_id, companyIds));
  } else {
    const junctions = await db
      .select({
        id: productsInventory.id,
        company_id: productsInventory.company_id,
      })
      .from(purchasersProductJunction)
      .innerJoin(
        productsInventory,
        eq(purchasersProductJunction.product_id, productsInventory.id),
      )
      .where(eq(purchasersProductJunction.purchaser_id, purchaserId));

    skus = junctions.filter(
      (row) => row.company_id && companyIds.includes(row.company_id),
    );
  }

  return {
    purchaserAllProducts: allProductsFlag,
    productIds: [...new Set(skus.map((s) => s.id).filter(Boolean))],
  };
}

/** Back-compat alias used by older call sites. */
export async function resolveProcureNominalScopeForUser(
  userId: string | null | undefined,
): Promise<ProcureProductScope> {
  return resolveProcureProductScopeForUser(userId);
}

export async function resolveProcureNominalScopeForUsers(
  userIds: string[],
): Promise<Map<string, ProcureProductScope>> {
  const map = new Map<string, ProcureProductScope>();
  const unique = [...new Set(userIds.filter(Boolean))];
  await Promise.all(
    unique.map(async (id) => {
      map.set(id, await resolveProcureProductScopeForUser(id));
    }),
  );
  return map;
}

export async function resolveProcureProductScopeForUsers(
  userIds: string[],
): Promise<Map<string, ProcureProductScope>> {
  return resolveProcureNominalScopeForUsers(userIds);
}

/**
 * AR client for a construction site.
 * Optional company_balances = Procure per-company opening (same shape as AR create).
 * Procure AR HTTP API is unchanged; this is site-ops-only write into existing tables.
 */
export async function createAccountReceivableForConstructionSite(input: {
  name: string;
  city?: string | null;
  address?: string | null;
  company_balances?: SiteArCompanyBalanceInput[] | null;
}): Promise<{ id: string; ar_id: string; initial_balance: string }> {
  const rawBalances = Array.isArray(input.company_balances)
    ? input.company_balances
    : [];
  const normalized: { company_id: string; amount: string }[] = [];
  const seen = new Set<string>();
  for (const row of rawBalances) {
    const cid = String(row?.company_id || "").trim();
    if (!cid) continue;
    if (seen.has(cid)) {
      throw new Error("Duplicate company in opening balances");
    }
    seen.add(cid);
    normalized.push({
      company_id: cid,
      amount: parseMoney(row.initial_balance).toFixed(2),
    });
  }

  if (normalized.length) {
    const existingCompanies = await db
      .select({ id: companies.id })
      .from(companies)
      .where(inArray(companies.id, normalized.map((r) => r.company_id)));
    if (existingCompanies.length !== normalized.length) {
      throw new Error("One or more companies were not found");
    }
  }

  const sumInitial = normalized.reduce(
    (acc, row) => acc + parseMoney(row.amount),
    0,
  );
  const balanceValue = (Math.round(sumInitial * 100) / 100).toFixed(2);

  const [lastAr] = await db
    .select({ ar_id: accountReceivables.ar_id })
    .from(accountReceivables)
    .orderBy(desc(accountReceivables.created_at), desc(accountReceivables.id))
    .limit(1);

  let nextNumber = 1;
  if (lastAr?.ar_id) {
    const numericPart = lastAr.ar_id.replace(/\D/g, "");
    if (numericPart) nextNumber = parseInt(numericPart, 10) + 1;
  }
  const nextArId = nextNumber.toString().padStart(7, "0");

  const created = await db.transaction(async (tx) => {
    const [ar] = await tx
      .insert(accountReceivables)
      .values({
        ar_id: nextArId,
        name:
          String(input.name || "Construction site").trim().slice(0, 150) ||
          "Construction site",
        city: input.city ? String(input.city).slice(0, 100) : null,
        address: input.address ? String(input.address) : null,
        status: "active",
        balance: balanceValue,
        initial_balance: balanceValue,
      })
      .returning({ id: accountReceivables.id, ar_id: accountReceivables.ar_id });

    if (normalized.length) {
      await tx.insert(accountReceivableCompanyBalances).values(
        normalized.map((row) => ({
          account_receivable_id: ar.id,
          company_id: row.company_id,
          initial_balance: row.amount,
          balance: row.amount,
        })),
      );
    }

    return ar;
  });

  return {
    id: created.id,
    ar_id: created.ar_id,
    initial_balance: balanceValue,
  };
}
