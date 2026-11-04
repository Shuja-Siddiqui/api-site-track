/**
 * Admin-only cutover helpers (phase 1b): cash, stock, company assign, product company.
 */
import {
  accounts,
  batchInventory,
  companies,
  productsInventory,
  purchasers,
  transactions,
  users,
} from '../shared/schema';
import { db } from '../db';
import { eq, desc, sql, asc } from 'drizzle-orm';
import { companiesService } from './companiesService';
import { batchInventoryService } from './batchInventoryService';

function parseMoney(value: unknown): number {
  if (value === null || value === undefined || value === '') return 0;
  const n = parseFloat(String(value));
  return Number.isFinite(n) ? n : 0;
}

function money(n: number): string {
  return (Math.round(n * 100) / 100).toFixed(2);
}

export const migrationCutoverService = {
  // —— Cash / bank ——
  async listAccounts() {
    return db
      .select({
        id: accounts.id,
        name: accounts.name,
        account_number: accounts.account_number,
        account_type: accounts.account_type,
        balance: accounts.balance,
        status: accounts.status,
      })
      .from(accounts)
      .orderBy(asc(accounts.name));
  },

  async putAccounts(
    rows: Array<{ id: string; balance: string | number }>
  ) {
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error('accounts array required');
    }
    await db.transaction(async (tx) => {
      for (const row of rows) {
        const id = String(row.id || '').trim();
        if (!id) throw new Error('Each account needs id');
        const bal = parseMoney(row.balance);
        const [updated] = await tx
          .update(accounts)
          .set({
            balance: bal,
            updated_at: sql`now()`,
          })
          .where(eq(accounts.id, id))
          .returning({ id: accounts.id });
        if (!updated) throw new Error(`Account not found: ${id}`);
      }
    });
    return this.listAccounts();
  },

  // —— Stock batches ——
  async listProductBatches(productId: string) {
    const [product] = await db
      .select({
        id: productsInventory.id,
        name: productsInventory.name,
        company_id: productsInventory.company_id,
        company_name: companies.company_name,
        unit: productsInventory.unit,
      })
      .from(productsInventory)
      .leftJoin(companies, eq(productsInventory.company_id, companies.id))
      .where(eq(productsInventory.id, productId))
      .limit(1);
    if (!product) throw new Error('Product not found');

    const batches = await db
      .select({
        id: batchInventory.id,
        batch_number: batchInventory.batch_number,
        original_quantity: batchInventory.original_quantity,
        available_quantity: batchInventory.available_quantity,
        purchase_price_per_unit: batchInventory.purchase_price_per_unit,
        status: batchInventory.status,
        location: batchInventory.location,
        purchase_date: batchInventory.purchase_date,
      })
      .from(batchInventory)
      .where(eq(batchInventory.product_id, productId))
      .orderBy(desc(batchInventory.created_at));

    return { product, batches };
  },

  async putBatches(
    rows: Array<{
      id?: string | null;
      product_id: string;
      available_quantity: string | number;
      /** Original / purchase price per unit (COGS basis). Optional → keep existing or 0 on create. */
      purchase_price_per_unit?: string | number | null;
    }>
  ) {
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error('batches array required');
    }

    let lastProductId = '';
    await db.transaction(async (tx) => {
      for (const row of rows) {
        const productId = String(row.product_id || '').trim();
        if (!productId) throw new Error('product_id required');
        lastProductId = productId;
        const qtyNum = parseMoney(row.available_quantity);
        const qty = money(qtyNum);
        const hasUnitPrice = row.purchase_price_per_unit !== undefined && row.purchase_price_per_unit !== null && row.purchase_price_per_unit !== '';
        const unitPriceNum = hasUnitPrice ? parseMoney(row.purchase_price_per_unit) : null;
        const unitPrice = unitPriceNum !== null ? money(unitPriceNum) : null;
        const batchId = row.id ? String(row.id).trim() : '';

        if (batchId) {
          const [existing] = await tx
            .select()
            .from(batchInventory)
            .where(eq(batchInventory.id, batchId))
            .limit(1);
          if (!existing) throw new Error(`Batch not found: ${batchId}`);
          const orig = Math.max(
            parseMoney(existing.original_quantity),
            qtyNum
          );
          const priceToUse =
            unitPrice !== null
              ? unitPrice
              : money(parseMoney(existing.purchase_price_per_unit));
          const total = money(parseMoney(priceToUse) * qtyNum);
          await tx
            .update(batchInventory)
            .set({
              available_quantity: qty,
              original_quantity: money(orig),
              purchase_price_per_unit: priceToUse,
              purchase_total_price: total,
              status: qtyNum > 0 ? 'active' : 'exhausted',
              updated_at: sql`now()`,
            })
            .where(eq(batchInventory.id, batchId));
          continue;
        }

        // Create opening batch + stub purchase txn (batch.transaction_id is required)
        const [product] = await tx
          .select({
            id: productsInventory.id,
            company_id: productsInventory.company_id,
            unit: productsInventory.unit,
          })
          .from(productsInventory)
          .where(eq(productsInventory.id, productId))
          .limit(1);
        if (!product) throw new Error(`Product not found: ${productId}`);

        const createPrice = unitPrice !== null ? unitPrice : '0.00';
        const createTotal = money(parseMoney(createPrice) * qtyNum);

        // txn_uid filled by DB trigger — omit from insert
        const [txn] = await tx
          .insert(transactions)
          .values({
            // Dedicated stub type — excluded from purchase / daily-book lists
            type: 'migration_opening',
            total_amount: '0.00',
            paid_amount: '0.00',
            remaining_payment: '0.00',
            description: 'Migration opening stock',
            date: new Date(),
            freight_amount: '0.00',
            freight_paid: true,
            freight_remaining: '0.00',
            stock_destination: 'warehouse',
            company_id: product.company_id || null,
          } as any)
          .returning();

        await tx.insert(batchInventory).values({
          product_id: productId,
          batch_number: `MIG-OPEN-${Date.now()}`,
          original_quantity: qty,
          available_quantity: qty,
          purchase_price_per_unit: createPrice,
          purchase_total_price: createTotal,
          discount_per_unit: '0.00',
          freight_per_unit: '0.00',
          freight_amount: '0.00',
          transaction_id: txn.id,
          purchase_date: new Date(),
          status: qtyNum > 0 ? 'active' : 'exhausted',
          location: 'warehouse',
          unit: product.unit || null,
        });
      }

      const productIds = [...new Set(rows.map((r) => String(r.product_id || '').trim()).filter(Boolean))];
      for (const pid of productIds) {
        await batchInventoryService.updateProductQuantityFromBatches(pid, tx);
      }
    });

    if (!lastProductId) return { product: null, batches: [] };
    return this.listProductBatches(lastProductId);
  },

  // —— Companies assign ——
  async listCompaniesForAssign() {
    const accountantUsers = await db
      .select({ id: users.id, name: users.name, email: users.email })
      .from(users)
      .where(eq(users.role, 'accountant'))
      .orderBy(asc(users.name));

    const purchaserRows = await db
      .select({ id: purchasers.id, name: purchasers.name })
      .from(purchasers)
      .orderBy(asc(purchasers.name));

    const companyRows = await db
      .select({
        id: companies.id,
        company_name: companies.company_name,
        accountant_id: companies.accountant_id,
        purchaser_id: companies.purchaser_id,
      })
      .from(companies)
      .orderBy(asc(companies.company_name));

    const acctMap = new Map(accountantUsers.map((u) => [u.id, u]));
    const purchMap = new Map(purchaserRows.map((p) => [p.id, p]));

    return {
      companies: companyRows.map((c) => ({
        ...c,
        accountant_name: c.accountant_id
          ? acctMap.get(c.accountant_id)?.name || null
          : null,
        accountant_email: c.accountant_id
          ? acctMap.get(c.accountant_id)?.email || null
          : null,
        purchaser_name: c.purchaser_id
          ? purchMap.get(c.purchaser_id)?.name || null
          : null,
      })),
      accountants: accountantUsers,
      purchasers: purchaserRows,
    };
  },

  async putCompanyAssign(
    companyId: string,
    payload: { accountant_id?: string | null; purchaser_id?: string | null }
  ) {
    const data: Record<string, unknown> = {};
    if ('accountant_id' in payload) {
      data.accountant_id = payload.accountant_id
        ? String(payload.accountant_id).trim() || null
        : null;
    }
    if ('purchaser_id' in payload) {
      data.purchaser_id = payload.purchaser_id
        ? String(payload.purchaser_id).trim() || null
        : null;
    }
    const result = await companiesService.updateCompany(companyId, data as any);
    if (!result) throw new Error('Company not found');
    return this.listCompaniesForAssign();
  },

  // —— Product company ——
  async listProductsForCompany() {
    return db
      .select({
        id: productsInventory.id,
        name: productsInventory.name,
        brand: productsInventory.brand,
        unit: productsInventory.unit,
        company_id: productsInventory.company_id,
        company_name: companies.company_name,
      })
      .from(productsInventory)
      .leftJoin(companies, eq(productsInventory.company_id, companies.id))
      .orderBy(asc(productsInventory.name));
  },

  async putProductCompanies(
    rows: Array<{ id: string; company_id: string | null }>
  ) {
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error('products array required');
    }
    await db.transaction(async (tx) => {
      for (const row of rows) {
        const id = String(row.id || '').trim();
        if (!id) throw new Error('Each product needs id');
        const companyId = row.company_id
          ? String(row.company_id).trim() || null
          : null;
        let companyName: string | null = null;
        if (companyId) {
          const [co] = await tx
            .select({ company_name: companies.company_name })
            .from(companies)
            .where(eq(companies.id, companyId))
            .limit(1);
          if (!co) throw new Error(`Company not found: ${companyId}`);
          companyName = co.company_name;
        }
        const [updated] = await tx
          .update(productsInventory)
          .set({
            company_id: companyId,
            company_name: companyName,
            updated_at: sql`now()`,
          })
          .where(eq(productsInventory.id, id))
          .returning({ id: productsInventory.id });
        if (!updated) throw new Error(`Product not found: ${id}`);
      }
    });
    return this.listProductsForCompany();
  },
};
