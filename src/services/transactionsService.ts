import { 
  transactions, 
  accounts, 
  accountPayables, 
  accountReceivables, 
  purchasers,
  users,
  productsInventory,
  companies,
  transactionProductJunction,
  transactionProductSaleJunction, // NEW
  batchSaleJunction,
  batchInventory,
  type Transaction, 
  type InsertTransaction,
  type InsertBatchSaleJunction,
  type InsertTransactionProductSaleJunction // NEW
} from '../shared/schema';
import { batchInventoryService } from './batchInventoryService';

// Create aliases for accounts table using Drizzle's alias function
import { alias } from 'drizzle-orm/pg-core';

const sourceAccounts = alias(accounts, 'sourceAccounts');
const destAccounts = alias(accounts, 'destAccounts');
const freightSourceAccounts = alias(accounts, 'freightSourceAccounts');
import { db, insertWithDefaults } from '../db';
import { eq, desc, asc, sql, count, and, or, like, gte, lte, inArray, isNotNull, isNull, ne } from 'drizzle-orm';

/** Stub txs for MIG-OPEN stock — not real vendor bills */
const MIGRATION_OPENING_TYPE = 'migration_opening' as const;
import { adjustArCompanyBalance } from './accountReceivablesService';
import {
  adjustApDestinationBalance,
  getApDestinationBalance,
} from './accountPayablesService';
// payablesService and receivablesService removed - functionality moved to transactionsService

const toNumber = (value: string | number | null | undefined): number => {
  if (value === null || value === undefined) return 0;
  const parsed = parseFloat(value.toString());
  return Number.isFinite(parsed) ? parsed : 0;
};

/** Payment rows often have null company_id; still show when AP/AR links to scoped companies. */
const PAYMENT_TYPES_FOR_SCOPE = [
  'pay_able',
  'pay_able_client',
  'advance_purchase_payment',
] as const;

function companyIdsScopeCondition(companyIds: string[]) {
  return or(
    inArray(transactions.company_id, companyIds),
    and(
      isNull(transactions.company_id),
      inArray(transactions.type, [...PAYMENT_TYPES_FOR_SCOPE] as any[]),
      or(
        sql`${transactions.account_payable_id} IN (
          SELECT DISTINCT t2.account_payable_id FROM transactions t2
          WHERE t2.company_id IN (${sql.join(
            companyIds.map((id) => sql`${id}`),
            sql`, `
          )})
            AND t2.account_payable_id IS NOT NULL
        )`,
        sql`${transactions.account_payable_id} IN (
          SELECT DISTINCT app.account_payable_id
          FROM account_payable_production_junction app
          INNER JOIN products_inventory p ON p.id = app.product_id
          WHERE p.company_id IN (${sql.join(
            companyIds.map((id) => sql`${id}`),
            sql`, `
          )})
        )`,
        sql`${transactions.account_receivable_id} IN (
          SELECT DISTINCT t2.account_receivable_id FROM transactions t2
          WHERE t2.company_id IN (${sql.join(
            companyIds.map((id) => sql`${id}`),
            sql`, `
          )})
            AND t2.account_receivable_id IS NOT NULL
        )`,
        sql`${transactions.account_receivable_id} IN (
          SELECT DISTINCT arc.account_receivable_id
          FROM account_receivable_company_balances arc
          WHERE arc.company_id IN (${sql.join(
            companyIds.map((id) => sql`${id}`),
            sql`, `
          )})
        )`
      )
    )
  );
}

const AP_BILL_TYPES = [
  'purchase',
  'advance_purchase_inventory',
  'dispatch_purchase',
] as const;

/**
 * Apply a vendor payment onto open purchase invoices (oldest first).
 * clearFreightFirst=true → clear unpaid freight on each bill before goods.
 * clearFreightFirst=false → reduce goods paid_amount first, then freight.
 * Freight clear is all-or-nothing per invoice (freight_paid flag).
 */
async function allocateApPaymentToInvoices(params: {
  accountPayableId: string;
  paymentAmount: number;
  clearFreightFirst: boolean;
  /** When set, only clear warehouse bills (stock_destination=warehouse). */
  stockDestination?: 'warehouse' | 'client' | null;
  /** When set, only clear bills for this AR (client dispatch). */
  accountReceivableId?: string | null;
  tx?: any;
}) {
  const dbCtx = params.tx || db;
  let pool = Math.round(params.paymentAmount * 100) / 100;
  if (pool <= 0) return;

  const filters = [
    eq(transactions.account_payable_id, params.accountPayableId),
    inArray(transactions.type, [...AP_BILL_TYPES]),
    sql`CAST(${transactions.remaining_payment} AS NUMERIC) > 0`,
  ];
  if (params.stockDestination === 'warehouse') {
    filters.push(eq(transactions.stock_destination, 'warehouse'));
  } else if (params.accountReceivableId) {
    filters.push(eq(transactions.account_receivable_id, params.accountReceivableId));
  }

  const bills = await dbCtx
    .select({
      id: transactions.id,
      total_amount: transactions.total_amount,
      paid_amount: transactions.paid_amount,
      remaining_payment: transactions.remaining_payment,
      freight_amount: transactions.freight_amount,
      freight_paid: transactions.freight_paid,
      freight_remaining: transactions.freight_remaining,
      created_at: transactions.created_at,
    })
    .from(transactions)
    .where(and(...filters))
    .orderBy(asc(transactions.created_at), asc(transactions.id));

  const freightOpenOnBill = (bill: (typeof bills)[0]) => {
    if (bill.freight_paid === true) return 0;
    const frRem = toNumber(bill.freight_remaining);
    // Explicit 0 means freight slice already cleared (even if freight_amount > 0 for TB).
    if (bill.freight_remaining != null && String(bill.freight_remaining) !== '') {
      return Math.max(0, frRem);
    }
    return Math.min(toNumber(bill.freight_amount), toNumber(bill.remaining_payment));
  };

  const applyFreight = async (bill: (typeof bills)[0]) => {
    if (pool <= 0.00001) return;
    // Vendor freight stays freight_paid=false so TB "Freight Paid" still counts it.
    // Track open freight on freight_remaining; only remaining_payment + freight_remaining drop.
    const unpaidFrt = freightOpenOnBill(bill);
    if (unpaidFrt <= 0) return;
    const remaining = toNumber(bill.remaining_payment);
    // All-or-nothing: only clear freight slice when payment covers full unpaid freight
    if (pool + 0.00001 < unpaidFrt) return;

    const newRemaining = Math.round((remaining - unpaidFrt) * 100) / 100;
    await dbCtx
      .update(transactions)
      .set({
        remaining_payment: newRemaining.toFixed(2),
        freight_remaining: '0.00',
        updated_at: sql`now()`,
      })
      .where(eq(transactions.id, bill.id));
    bill.remaining_payment = newRemaining.toFixed(2);
    bill.freight_remaining = '0.00';
    pool = Math.round((pool - unpaidFrt) * 100) / 100;
  };

  const applyGoods = async (bill: (typeof bills)[0]) => {
    if (pool <= 0.00001) return;
    const remaining = toNumber(bill.remaining_payment);
    const freightOpen = freightOpenOnBill(bill);
    const goodsOpen = Math.max(0, remaining - freightOpen);
    if (goodsOpen <= 0) return;

    const apply = Math.min(goodsOpen, pool);
    const newRemaining = Math.round((remaining - apply) * 100) / 100;
    // Do NOT bump paid_amount — that field is "paid at purchase" for the AP ledger.
    // Later vendor payments live on pay_able rows; only remaining_payment tracks settlement.
    await dbCtx
      .update(transactions)
      .set({
        remaining_payment: newRemaining.toFixed(2),
        updated_at: sql`now()`,
      })
      .where(eq(transactions.id, bill.id));
    bill.remaining_payment = newRemaining.toFixed(2);
    pool = Math.round((pool - apply) * 100) / 100;
  };

  if (params.clearFreightFirst) {
    for (const bill of bills) await applyFreight(bill);
    for (const bill of bills) await applyGoods(bill);
  } else {
    for (const bill of bills) await applyGoods(bill);
    for (const bill of bills) await applyFreight(bill);
  }
}

const AR_BILL_TYPES = [
  'sale',
  'advance_sale_inventory',
  'dispatch_sale',
] as const;

const AR_FREIGHT_SETTLEMENT_TYPES = [
  'dispatch_outbound_freight_settlement',
  'dispatch_return_freight_settlement',
] as const;

/**
 * Apply a client receipt onto open sale invoices / freight settlements (oldest first).
 * Same freight-first vs goods-first choice as vendor payments.
 * Does not bump sale paid_amount (receipt rows handle cash; remaining_payment tracks open).
 */
async function allocateArReceiptToInvoices(params: {
  accountReceivableId: string;
  receiptAmount: number;
  clearFreightFirst: boolean;
  companyId?: string | null;
  tx?: any;
}) {
  const dbCtx = params.tx || db;
  let pool = Math.round(params.receiptAmount * 100) / 100;
  if (pool <= 0) return;

  const companyFilter = params.companyId
    ? eq(transactions.company_id, params.companyId)
    : undefined;

  const bills = await dbCtx
    .select({
      id: transactions.id,
      total_amount: transactions.total_amount,
      paid_amount: transactions.paid_amount,
      remaining_payment: transactions.remaining_payment,
      freight_amount: transactions.freight_amount,
      freight_paid: transactions.freight_paid,
      freight_remaining: transactions.freight_remaining,
      freight_source_account_id: transactions.freight_source_account_id,
      created_at: transactions.created_at,
    })
    .from(transactions)
    .where(
      and(
        eq(transactions.account_receivable_id, params.accountReceivableId),
        inArray(transactions.type, [...AR_BILL_TYPES]),
        sql`CAST(${transactions.remaining_payment} AS NUMERIC) > 0`,
        companyFilter
      )
    )
    .orderBy(asc(transactions.created_at), asc(transactions.id));

  const settlements = await dbCtx
    .select({
      id: transactions.id,
      remaining_payment: transactions.remaining_payment,
      created_at: transactions.created_at,
    })
    .from(transactions)
    .where(
      and(
        eq(transactions.account_receivable_id, params.accountReceivableId),
        inArray(transactions.type, [...AR_FREIGHT_SETTLEMENT_TYPES]),
        sql`CAST(${transactions.remaining_payment} AS NUMERIC) > 0`,
        companyFilter
      )
    )
    .orderBy(asc(transactions.created_at), asc(transactions.id));

  const freightOpenOnSale = (bill: (typeof bills)[0]) => {
    // Client paid carrier (paid, no source) — not on AR. Company-paid still open.
    const clientPaidDirect =
      bill.freight_paid === true && !bill.freight_source_account_id;
    if (clientPaidDirect) return 0;
    const frRem = toNumber(bill.freight_remaining);
    if (bill.freight_remaining != null && String(bill.freight_remaining) !== '') {
      return Math.max(0, frRem);
    }
    return Math.min(toNumber(bill.freight_amount), toNumber(bill.remaining_payment));
  };

  const applySaleFreight = async (bill: (typeof bills)[0]) => {
    if (pool <= 0.00001) return;
    const unpaidFrt = freightOpenOnSale(bill);
    if (unpaidFrt <= 0) return;
    const remaining = toNumber(bill.remaining_payment);
    if (pool + 0.00001 < unpaidFrt) return;

    const newRemaining = Math.round((remaining - unpaidFrt) * 100) / 100;
    await dbCtx
      .update(transactions)
      .set({
        remaining_payment: newRemaining.toFixed(2),
        freight_remaining: '0.00',
        updated_at: sql`now()`,
      })
      .where(eq(transactions.id, bill.id));
    bill.remaining_payment = newRemaining.toFixed(2);
    bill.freight_remaining = '0.00';
    pool = Math.round((pool - unpaidFrt) * 100) / 100;
  };

  const applySaleGoods = async (bill: (typeof bills)[0]) => {
    if (pool <= 0.00001) return;
    const remaining = toNumber(bill.remaining_payment);
    const freightOpen = freightOpenOnSale(bill);
    const goodsOpen = Math.max(0, remaining - freightOpen);
    if (goodsOpen <= 0) return;

    const apply = Math.min(goodsOpen, pool);
    const newRemaining = Math.round((remaining - apply) * 100) / 100;
    await dbCtx
      .update(transactions)
      .set({
        remaining_payment: newRemaining.toFixed(2),
        updated_at: sql`now()`,
      })
      .where(eq(transactions.id, bill.id));
    bill.remaining_payment = newRemaining.toFixed(2);
    pool = Math.round((pool - apply) * 100) / 100;
  };

  /** Settlement remaining is client freight share only. */
  const applySettlementFreight = async (row: (typeof settlements)[0]) => {
    if (pool <= 0.00001) return;
    const remaining = toNumber(row.remaining_payment);
    if (remaining <= 0) return;
    const apply = Math.min(remaining, pool);
    const newRemaining = Math.round((remaining - apply) * 100) / 100;
    await dbCtx
      .update(transactions)
      .set({
        remaining_payment: newRemaining.toFixed(2),
        updated_at: sql`now()`,
      })
      .where(eq(transactions.id, row.id));
    row.remaining_payment = newRemaining.toFixed(2);
    pool = Math.round((pool - apply) * 100) / 100;
  };

  if (params.clearFreightFirst) {
    for (const bill of bills) await applySaleFreight(bill);
    for (const row of settlements) await applySettlementFreight(row);
    for (const bill of bills) await applySaleGoods(bill);
  } else {
    for (const bill of bills) await applySaleGoods(bill);
    for (const bill of bills) await applySaleFreight(bill);
    for (const row of settlements) await applySettlementFreight(row);
  }
}

const calculateOutstandingWithFreight = (params: {
  totalAmount: string | number | null | undefined;
  paidAmount: string | number | null | undefined;
  freightAmount: string | number | null | undefined;
  freightPaid: boolean | null | undefined;
  /**
   * Sale / company-paid freight: client still owes reimbursement even though
   * freight_paid=true (company paid the carrier). Purchase AP must NOT set this.
   */
  billFreightToClient?: boolean;
}): number => {
  const totalAmount = toNumber(params.totalAmount);
  const paidAmount = toNumber(params.paidAmount);
  const freightAmount = toNumber(params.freightAmount);
  const includeFreightInOutstanding =
    params.billFreightToClient === true
      ? freightAmount > 0
      : params.freightPaid !== true;
  return (totalAmount - paidAmount) + (includeFreightInOutstanding ? freightAmount : 0);
};

export const transactionsService = {
  // Get all transactions with optional filtering and pagination
  async getAllTransactions(filters?: {
    search?: string;
    type?: string;
    account_payable_id?: string;
    account_receivable_id?: string;
    agency_id?: string;
    company_id?: string;
    company_ids?: string[];
    product_id?: string;
    site_purchases?: string;
    purchaser_id?: string;
    source_account_id?: string;
    destination_account_id?: string;
    mode_of_payment?: string;
    stock_destination?: string;
    date_from?: string;
    date_to?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      // Build conditions array
      const conditions = [];

      if (filters?.type) {
        // Support multiple types separated by comma, or single type
        const types = filters.type.split(',').map(t => t.trim()).filter(t => t);
        if (types.length === 1) {
          conditions.push(eq(transactions.type, types[0] as any));
        } else if (types.length > 1) {
          conditions.push(inArray(transactions.type, types as any[]));
        }
        // Only show migration stubs when explicitly requested in type=
        if (!types.includes(MIGRATION_OPENING_TYPE)) {
          conditions.push(ne(transactions.type, MIGRATION_OPENING_TYPE));
        }
      } else {
        // Default: hide migration opening-stock stubs from all lists
        conditions.push(ne(transactions.type, MIGRATION_OPENING_TYPE));
      }

      if (filters?.account_payable_id) {
        conditions.push(eq(transactions.account_payable_id, filters.account_payable_id));
      }

      if (filters?.account_receivable_id) {
        conditions.push(eq(transactions.account_receivable_id, filters.account_receivable_id));
      }

      if (filters?.company_id) {
        conditions.push(eq(transactions.company_id, filters.company_id));
      } else if (filters?.company_ids) {
        if (filters.company_ids.length === 0) {
          return [];
        }
        conditions.push(companyIdsScopeCondition(filters.company_ids));
      }

      if (filters?.agency_id) {
        conditions.push(
          sql`${transactions.account_receivable_id} IN (
            SELECT ${accountReceivables.id} FROM ${accountReceivables}
            WHERE ${accountReceivables.agency_id} = ${filters.agency_id}
          )`
        );
      }

      if (filters?.product_id) {
        conditions.push(
          sql`EXISTS (
            SELECT 1 FROM ${transactionProductJunction}
            WHERE ${transactionProductJunction.transaction_id} = ${transactions.id}
              AND ${transactionProductJunction.product_id} = ${filters.product_id}
          )`
        );
      }

      if (filters?.site_purchases === 'true') {
        // Client-dispatch purchases (legacy warehouse types + dedicated dispatch_purchase).
        conditions.push(isNotNull(transactions.account_receivable_id));
        conditions.push(
          inArray(transactions.type, [
            'purchase',
            'advance_purchase_inventory',
            'dispatch_purchase',
          ] as any[])
        );
      }

      if (filters?.stock_destination) {
        // Client-dispatch page: purchases tagged to client, plus return legs
        // stamped client or clearly tied to a dispatch by description.
        if (filters.stock_destination === 'client') {
          conditions.push(
            or(
              eq(transactions.stock_destination, 'client'),
              and(
                inArray(transactions.type, [
                  'sale_return',
                  'purchase_return',
                  'dispatch_sale_return',
                  'dispatch_purchase_return',
                ] as any[]),
                sql`(${transactions.description} ILIKE ${'%Client dispatch%'} OR ${transactions.description} ILIKE ${'%dispatch%'})`
              )
            )!
          );
        } else {
          conditions.push(
            eq(transactions.stock_destination, filters.stock_destination as 'warehouse' | 'client')
          );
        }
      }

      if (filters?.purchaser_id) {
        conditions.push(eq(transactions.purchaser_id, filters.purchaser_id));
      }

      if (filters?.source_account_id) {
        conditions.push(eq(transactions.source_account_id, filters.source_account_id));
      }

      if (filters?.destination_account_id) {
        conditions.push(eq(transactions.destination_account_id, filters.destination_account_id));
      }

      if (filters?.mode_of_payment) {
        conditions.push(eq(transactions.mode_of_payment, filters.mode_of_payment as any));
      }

      if (filters?.date_from) {
        conditions.push(gte(transactions.date, new Date(filters.date_from)));
      }

      if (filters?.date_to) {
        conditions.push(lte(transactions.date, new Date(filters.date_to)));
      }

      // Build query with conditions
      const baseQuery = db
        .select({
          id: transactions.id,
          txn_uid: transactions.txn_uid,
          type: transactions.type,
          source_account_id: transactions.source_account_id,
          destination_account_id: transactions.destination_account_id,
          total_amount: transactions.total_amount,
          opening_balance: transactions.opening_balance,
          closing_balance: transactions.closing_balance,
          description: transactions.description,
          mode_of_payment: transactions.mode_of_payment,
          paid_amount: transactions.paid_amount,
          remaining_payment: transactions.remaining_payment,
          freight_amount: transactions.freight_amount,
          freight_paid: transactions.freight_paid,
          freight_remaining: transactions.freight_remaining,
          freight_source_account_id: transactions.freight_source_account_id,
          profit_loss: transactions.profit_loss, // NEW
          user_id: transactions.user_id, // NEW
          date: transactions.date,
          account_payable_id: transactions.account_payable_id,
          account_receivable_id: transactions.account_receivable_id,
          purchaser_id: transactions.purchaser_id,
          company_id: transactions.company_id,
          stock_destination: transactions.stock_destination,
          purchase_invoice_number: transactions.purchase_invoice_number,
          payment_invoice_number: transactions.payment_invoice_number,
          receipt_invoice_number: transactions.receipt_invoice_number,
          sale_invoice_number: transactions.sale_invoice_number,
          created_at: transactions.created_at,
          updated_at: transactions.updated_at,
          // Related data
          source_account_name: sourceAccounts.name,
          source_account_number: sourceAccounts.account_number,
          source_account_type: sourceAccounts.account_type,
          destination_account_name: destAccounts.name,
          destination_account_number: destAccounts.account_number,
          destination_account_type: destAccounts.account_type,
          freight_source_account_name: freightSourceAccounts.name,
          freight_source_account_number: freightSourceAccounts.account_number,
          account_payable_name: accountPayables.name,
          account_receivable_name: accountReceivables.name,
          purchaser_name: purchasers.name,
          user_name: users.name,
        })
        .from(transactions)
        .leftJoin(sourceAccounts, eq(transactions.source_account_id, sourceAccounts.id))
        .leftJoin(destAccounts, eq(transactions.destination_account_id, destAccounts.id))
        .leftJoin(freightSourceAccounts, eq(transactions.freight_source_account_id, freightSourceAccounts.id))
        .leftJoin(accountPayables, eq(transactions.account_payable_id, accountPayables.id))
        .leftJoin(accountReceivables, eq(transactions.account_receivable_id, accountReceivables.id))
        .leftJoin(purchasers, eq(transactions.purchaser_id, purchasers.id))
        .leftJoin(users, eq(transactions.user_id, users.id))
        .orderBy(desc(transactions.created_at));

      let transactionsList;
      if (conditions.length > 0) {
        transactionsList = await baseQuery.where(and(...conditions));
      } else {
        transactionsList = await baseQuery;
      }

      // Apply search filter (comprehensive search across all fields)
      if (filters?.search) {
        const searchTerm = filters.search.toLowerCase();
        transactionsList = transactionsList.filter(transaction => {
          // Search in text fields
          const textMatches = 
            transaction.id?.toLowerCase().includes(searchTerm) ||
            transaction.txn_uid?.toLowerCase().includes(searchTerm) ||
            transaction.user_name?.toLowerCase().includes(searchTerm) ||
            transaction.description?.toLowerCase().includes(searchTerm) ||
            transaction.account_payable_name?.toLowerCase().includes(searchTerm) ||
            transaction.account_receivable_name?.toLowerCase().includes(searchTerm) ||
            transaction.purchaser_name?.toLowerCase().includes(searchTerm) ||
            transaction.source_account_name?.toLowerCase().includes(searchTerm) ||
            transaction.destination_account_name?.toLowerCase().includes(searchTerm) ||
            transaction.freight_source_account_name?.toLowerCase().includes(searchTerm) ||
            transaction.source_account_number?.toLowerCase().includes(searchTerm) ||
            transaction.destination_account_number?.toLowerCase().includes(searchTerm) ||
            transaction.freight_source_account_number?.toLowerCase().includes(searchTerm) ||
            transaction.purchase_invoice_number?.toLowerCase().includes(searchTerm) ||
            transaction.payment_invoice_number?.toLowerCase().includes(searchTerm) ||
            transaction.receipt_invoice_number?.toLowerCase().includes(searchTerm) ||
            transaction.sale_invoice_number?.toLowerCase().includes(searchTerm) ||
            transaction.mode_of_payment?.toLowerCase().includes(searchTerm) ||
            transaction.type?.toLowerCase().includes(searchTerm);
          
          // Search in numeric fields (convert to string for searching, handle decimals)
          const formatNumberForSearch = (num: string | number | null | undefined): string => {
            if (num === null || num === undefined) return '';
            const numStr = String(num);
            // Remove trailing zeros and decimal point if not needed for better matching
            return numStr.replace(/\.?0+$/, '');
          };
          
          const numericMatches = 
            formatNumberForSearch(transaction.total_amount).includes(searchTerm) ||
            formatNumberForSearch(transaction.paid_amount).includes(searchTerm) ||
            formatNumberForSearch(transaction.remaining_payment).includes(searchTerm) ||
            formatNumberForSearch(transaction.opening_balance).includes(searchTerm) ||
            formatNumberForSearch(transaction.closing_balance).includes(searchTerm) ||
            String(transaction.total_amount || '').includes(searchTerm) ||
            String(transaction.paid_amount || '').includes(searchTerm) ||
            String(transaction.remaining_payment || '').includes(searchTerm);
          
          // Search in date fields (multiple formats: ISO, formatted, and raw)
          const formatDateForSearch = (dateValue: string | Date | null | undefined): string[] => {
            if (!dateValue) return [];
            try {
              // Convert to Date object if it's not already
              const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
              // Check if date is valid
              if (isNaN(date.getTime())) return [];
              
              // Convert to string for searching
              const dateStr = dateValue instanceof Date ? dateValue.toISOString() : String(dateValue);
              
              return [
                dateStr.toLowerCase(), // Raw ISO string
                date.toLocaleDateString('en-US').toLowerCase(), // US format
                date.toLocaleDateString('en-GB').toLowerCase(), // UK format
                date.toISOString().split('T')[0].toLowerCase(), // YYYY-MM-DD
              ];
            } catch {
              // If conversion fails, try to convert to string safely
              try {
                const dateStr = dateValue instanceof Date ? dateValue.toISOString() : String(dateValue);
                return [dateStr.toLowerCase()];
              } catch {
                return [];
              }
            }
          };
          
          const dateMatches = 
            formatDateForSearch(transaction.date).some(formatted => formatted.includes(searchTerm)) ||
            formatDateForSearch(transaction.created_at).some(formatted => formatted.includes(searchTerm)) ||
            formatDateForSearch(transaction.updated_at).some(formatted => formatted.includes(searchTerm));
          
          return textMatches || numericMatches || dateMatches;
        });
      }

      // Apply pagination if needed
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        const startIndex = offset;
        const endIndex = offset + filters.limit;
        transactionsList = transactionsList.slice(startIndex, endIndex);
      }

      // If filtering by purchase or sale-type transactions, fetch their product junctions
      const goodsProductTypes = new Set([
        'purchase',
        'sale',
        'purchase_return',
        'sale_return',
        'advance_purchase_inventory',
        'advance_sale_inventory',
        'dispatch_purchase',
        'dispatch_sale',
        'dispatch_purchase_return',
        'dispatch_sale_return',
      ]);
      const shouldFetchProductJunctions =
        (filters?.type &&
          String(filters.type)
            .split(',')
            .some((t) => goodsProductTypes.has(t.trim()))) ||
        (!filters?.type &&
          transactionsList.some((t) => goodsProductTypes.has(t.type)));

      if (shouldFetchProductJunctions) {
        const transactionIds = transactionsList
          .filter((t) => goodsProductTypes.has(t.type))
          .map((t) => t.id);

        if (transactionIds.length > 0) {
          const productJunctionsMap = new Map<string, any[]>();

          // Fetch all product junctions for these transactions in one query
          const allProductJunctions = await db
            .select({
              transaction_id: transactionProductJunction.transaction_id,
              id: transactionProductJunction.id,
              product_id: transactionProductJunction.product_id,
              quantity: transactionProductJunction.quantity,
              unit: transactionProductJunction.unit,
              per_unit_rate: transactionProductJunction.per_unit_rate,
              unit_price: transactionProductJunction.unit_price,
              total_amount: transactionProductJunction.total_amount,
              discount: transactionProductJunction.discount,
              discount_per_unit: transactionProductJunction.discount_per_unit,
              company_id: transactionProductJunction.company_id,
              product_name: productsInventory.name,
              product_brand: productsInventory.brand,
              product_unit: productsInventory.unit,
              product_current_price: productsInventory.current_price,
              product_company_name: companies.company_name,
            })
            .from(transactionProductJunction)
            .leftJoin(productsInventory, eq(transactionProductJunction.product_id, productsInventory.id))
            .leftJoin(companies, eq(transactionProductJunction.company_id, companies.id))
            .where(inArray(transactionProductJunction.transaction_id, transactionIds));

          // Group product junctions by transaction_id
          for (const junction of allProductJunctions) {
            if (!productJunctionsMap.has(junction.transaction_id)) {
              productJunctionsMap.set(junction.transaction_id, []);
            }
            productJunctionsMap.get(junction.transaction_id)!.push(junction);
          }

          // Attach product junctions to transactions
          transactionsList = transactionsList.map((transaction) => {
            if (goodsProductTypes.has(transaction.type)) {
              return {
                ...transaction,
                productJunctions: productJunctionsMap.get(transaction.id) || [],
              };
            }
            return transaction;
          });
        }
      }

      return transactionsList;
    } catch (error) {
      console.error('Error in getAllTransactions service:', error);
      throw error;
    }
  },

  // Get transaction statistics

  // Get transaction by ID
  async getTransactionById(id: string): Promise<Transaction | null> {
    try {
      const [transaction] = await db
        .select()
        .from(transactions)
        .where(eq(transactions.id, id));
      return transaction || null;
    } catch (error) {
      console.error('Error in getTransactionById service:', error);
      throw error;
    }
  },

  // Get transaction with relations by ID
  async getTransactionWithRelations(id: string) {
    try {
      const [transaction] = await db
        .select({
          id: transactions.id,
          txn_uid: transactions.txn_uid,
          type: transactions.type,
          source_account_id: transactions.source_account_id,
          destination_account_id: transactions.destination_account_id,
          total_amount: transactions.total_amount,
          opening_balance: transactions.opening_balance,
          closing_balance: transactions.closing_balance,
          description: transactions.description,
          mode_of_payment: transactions.mode_of_payment,
          paid_amount: transactions.paid_amount,
          remaining_payment: transactions.remaining_payment,
          freight_amount: transactions.freight_amount,
          freight_paid: transactions.freight_paid,
          freight_source_account_id: transactions.freight_source_account_id,
          profit_loss: transactions.profit_loss, // NEW
          user_id: transactions.user_id, // NEW
          date: transactions.date,
          account_payable_id: transactions.account_payable_id,
          account_receivable_id: transactions.account_receivable_id,
          purchaser_id: transactions.purchaser_id,
          company_id: transactions.company_id,
          stock_destination: transactions.stock_destination,
          payment_invoice_number: transactions.payment_invoice_number,
          purchase_invoice_number: transactions.purchase_invoice_number,
          sale_invoice_number: transactions.sale_invoice_number,
          receipt_invoice_number: transactions.receipt_invoice_number,
          created_at: transactions.created_at,
          updated_at: transactions.updated_at,
          // Related data
          source_account: {
            id: sourceAccounts.id,
            name: sourceAccounts.name,
            account_number: sourceAccounts.account_number,
            account_type: sourceAccounts.account_type,
            balance: sourceAccounts.balance,
          },
          destination_account: {
            id: destAccounts.id,
            name: destAccounts.name,
            account_number: destAccounts.account_number,
            account_type: destAccounts.account_type,
            balance: destAccounts.balance,
          },
          freight_source_account: {
            id: freightSourceAccounts.id,
            name: freightSourceAccounts.name,
            account_number: freightSourceAccounts.account_number,
            account_type: freightSourceAccounts.account_type,
            balance: freightSourceAccounts.balance,
          },
          accountPayable: {
            id: accountPayables.id,
            name: accountPayables.name,
            number: accountPayables.number,
            city: accountPayables.city,
            address: accountPayables.address,
          },
          accountReceivable: {
            id: accountReceivables.id,
            name: accountReceivables.name,
            number: accountReceivables.number,
            city: accountReceivables.city,
          },
          purchaser: {
            id: purchasers.id,
            name: purchasers.name,
            number: purchasers.number,
            city: purchasers.city,
          },
          user_name: users.name,
        })
        .from(transactions)
        .leftJoin(sourceAccounts, eq(transactions.source_account_id, sourceAccounts.id))
        .leftJoin(destAccounts, eq(transactions.destination_account_id, destAccounts.id))
        .leftJoin(freightSourceAccounts, eq(transactions.freight_source_account_id, freightSourceAccounts.id))
        .leftJoin(accountPayables, eq(transactions.account_payable_id, accountPayables.id))
        .leftJoin(accountReceivables, eq(transactions.account_receivable_id, accountReceivables.id))
        .leftJoin(purchasers, eq(transactions.purchaser_id, purchasers.id))
        .leftJoin(users, eq(transactions.user_id, users.id))
        .where(eq(transactions.id, id));

      if (!transaction) {
        return null;
      }

      // If it's a purchase or sale-like transaction, get the product junctions
      if (
        transaction.type === 'purchase' ||
        transaction.type === 'sale' ||
        transaction.type === 'purchase_return' ||
        transaction.type === 'sale_return' ||
        transaction.type === 'advance_purchase_inventory' ||
        transaction.type === 'advance_sale_inventory' ||
        transaction.type === 'dispatch_purchase' ||
        transaction.type === 'dispatch_sale' ||
        transaction.type === 'dispatch_purchase_return' ||
        transaction.type === 'dispatch_sale_return'
      ) {
        const productJunctions = await db
          .select({
            id: transactionProductJunction.id,
            product_id: transactionProductJunction.product_id,
            quantity: transactionProductJunction.quantity,
            unit: transactionProductJunction.unit,
            per_unit_rate: transactionProductJunction.per_unit_rate,
            unit_price: transactionProductJunction.unit_price,
            total_amount: transactionProductJunction.total_amount,
            discount: transactionProductJunction.discount,
            discount_per_unit: transactionProductJunction.discount_per_unit,
            company_id: transactionProductJunction.company_id,
            product_name: productsInventory.name,
            product_brand: productsInventory.brand,
            product_unit: productsInventory.unit,
            product_current_price: productsInventory.current_price,
            product_company_name: companies.company_name,
          })
          .from(transactionProductJunction)
          .leftJoin(productsInventory, eq(transactionProductJunction.product_id, productsInventory.id))
          .leftJoin(companies, eq(transactionProductJunction.company_id, companies.id))
          .where(eq(transactionProductJunction.transaction_id, id))
          .orderBy(transactionProductJunction.created_at);

        return {
          ...transaction,
          productJunctions,
        };
      }

      return transaction;
    } catch (error) {
      console.error('Error in getTransactionWithRelations service:', error);
      throw error;
    }
  },

  // Create new transaction
  async createTransaction(
    transactionData: InsertTransaction,
    options?: { clearFreightFirst?: boolean }
  ): Promise<Transaction> {
    try {
      const processedTransaction = await insertWithDefaults('transactions', transactionData);
      
      // Auto-calculate remaining_payment if total_amount and paid_amount are provided
      if (processedTransaction.total_amount && processedTransaction.paid_amount !== null && processedTransaction.paid_amount !== undefined) {
        const remaining = calculateOutstandingWithFreight({
          totalAmount: processedTransaction.total_amount,
          paidAmount: processedTransaction.paid_amount,
          freightAmount: processedTransaction.freight_amount,
          freightPaid: processedTransaction.freight_paid,
        });
        processedTransaction.remaining_payment = remaining.toFixed(2);
      } else if (processedTransaction.total_amount) {
        // If only total_amount provided, outstanding is total (+ freight when freight is unpaid)
        const remaining = calculateOutstandingWithFreight({
          totalAmount: processedTransaction.total_amount,
          paidAmount: 0,
          freightAmount: processedTransaction.freight_amount,
          freightPaid: processedTransaction.freight_paid,
        });
        processedTransaction.remaining_payment = remaining.toFixed(2);
      } else if (processedTransaction.freight_amount && processedTransaction.freight_paid !== true) {
        // Allow freight-only outstanding in edge cases where base total is zero/empty
        processedTransaction.remaining_payment = toNumber(processedTransaction.freight_amount).toFixed(2);
      }
      
      // Handle transfer transactions - create two separate transactions
      if (processedTransaction.type === 'transfer' && processedTransaction.source_account_id && processedTransaction.destination_account_id && processedTransaction.paid_amount) {
        const transferAmount = parseFloat(processedTransaction.paid_amount.toString());
        
        // Check if source and destination accounts are the same
        if (processedTransaction.source_account_id === processedTransaction.destination_account_id) {
          throw new Error('Source and destination accounts must be different for transfer transactions');
        }
        
        // Get source account balance
        const [sourceAccount] = await db
          .select({ id: accounts.id, balance: accounts.balance, name: accounts.name })
          .from(accounts)
          .where(eq(accounts.id, processedTransaction.source_account_id));
        
        // Get destination account balance
        const [destAccount] = await db
          .select({ id: accounts.id, balance: accounts.balance, name: accounts.name })
          .from(accounts)
          .where(eq(accounts.id, processedTransaction.destination_account_id));
        
        if (sourceAccount && destAccount) {
          const sourceBalance = parseFloat(sourceAccount.balance.toString());
          const destBalance = parseFloat(destAccount.balance.toString());
          
          // Check if source account has sufficient balance
          if (sourceBalance < transferAmount) {
            throw new Error(`Insufficient balance. Available balance: ${sourceBalance.toFixed(2)} PKR, Transfer amount: ${transferAmount.toFixed(2)} PKR`);
          }
          
          const newSourceBalance = sourceBalance - transferAmount;
          const newDestBalance = destBalance + transferAmount;
          
          // Create Transfer Out transaction (debit source account)
          const transferOutData = {
            type: 'transfer_out' as const,
            source_account_id: processedTransaction.source_account_id, // Account being debited
            destination_account_id: processedTransaction.destination_account_id, // Account receiving the money
            total_amount: processedTransaction.paid_amount, // Use paid_amount as total_amount for consistency
            paid_amount: processedTransaction.paid_amount, // Store transfer amount in paid_amount
            opening_balance: sourceBalance.toString(),
            closing_balance: newSourceBalance.toString(),
            description: `Transfer Out: ${processedTransaction.description || 'Transfer to another account'}`,
            mode_of_payment: processedTransaction.mode_of_payment,
            date: processedTransaction.date,
            // Set all foreign key fields to null
            account_payable_id: null,
            account_receivable_id: null,
            purchaser_id: null,
            // Set other fields to defaults
            remaining_payment: '0.00',
          };
          
          // Create Transfer In transaction (credit destination account)
          const transferInData = {
            type: 'transfer_in' as const,
            source_account_id: processedTransaction.source_account_id, // Account that sent the money
            destination_account_id: processedTransaction.destination_account_id, // Account being credited
            total_amount: processedTransaction.paid_amount, // Use paid_amount as total_amount for consistency
            paid_amount: processedTransaction.paid_amount, // Store transfer amount in paid_amount
            opening_balance: destBalance.toString(),
            closing_balance: newDestBalance.toString(),
            description: `Transfer In: ${processedTransaction.description || 'Transfer from another account'}`,
            mode_of_payment: processedTransaction.mode_of_payment,
            date: processedTransaction.date,
            // Set all foreign key fields to null
            account_payable_id: null,
            account_receivable_id: null,
            purchaser_id: null,
            // Set other fields to defaults
            remaining_payment: '0.00',
          };
          
          // Update source account balance
          await db
            .update(accounts)
            .set({ 
              balance: newSourceBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, processedTransaction.source_account_id));
            
          // Update destination account balance
          await db
            .update(accounts)
            .set({ 
              balance: newDestBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, processedTransaction.destination_account_id));
          
          // Insert both transactions
          const [transferOutTransaction] = await db
            .insert(transactions)
            .values(transferOutData)
            .returning();
            
          const [transferInTransaction] = await db
            .insert(transactions)
            .values(transferInData)
            .returning();
          
          // Return the transfer out transaction as the primary one
          return transferOutTransaction;
        }
      }

      // Handle pay_able transactions - update source account balance and create payment
      if (processedTransaction.type === 'pay_able' && processedTransaction.source_account_id && processedTransaction.account_payable_id && processedTransaction.paid_amount) {
        // For pay_able transactions:
        // total_amount = destination bucket (or master) balance at time of payment
        // paid_amount = payment amount entered by user
        // remaining_payment = remaining balance after payment
        const paymentAmount = parseFloat(processedTransaction.paid_amount.toString());
        const accountPayableBalance = parseFloat(processedTransaction.total_amount?.toString() || '0');
        const remainingAfterPayment = parseFloat(processedTransaction.remaining_payment?.toString() || '0');

        const payStockDest = (processedTransaction as any).stock_destination as
          | 'warehouse'
          | 'client'
          | null
          | undefined;
        const payArId = processedTransaction.account_receivable_id
          ? String(processedTransaction.account_receivable_id).trim()
          : '';
        const payWarehouse = payStockDest === 'warehouse' && !payArId;
        const paySite = !!payArId;
        if (!payWarehouse && !paySite) {
          throw new Error(
            'Vendor payment requires a destination: warehouse or an AR site'
          );
        }

        const bucket = await getApDestinationBalance({
          accountPayableId: processedTransaction.account_payable_id,
          destination: payWarehouse ? 'warehouse' : 'site',
          accountReceivableId: paySite ? payArId : null,
        });
        const bucketBalance = bucket ? parseFloat(String(bucket.balance)) : 0;
        if (paymentAmount - bucketBalance > 0.00001) {
          throw new Error(
            `Payment exceeds destination balance. Available: ${bucketBalance.toFixed(2)} PKR, Payment: ${paymentAmount.toFixed(2)} PKR`
          );
        }

        // Stamp company_id so accountant company walls include this payment
        const existingPayCompany =
          typeof (processedTransaction as any).company_id === 'string'
            ? String((processedTransaction as any).company_id).trim()
            : '';
        if (!existingPayCompany) {
          const billCompanyFilters = [
            eq(transactions.account_payable_id, processedTransaction.account_payable_id),
            inArray(transactions.type, [...AP_BILL_TYPES] as any[]),
            isNotNull(transactions.company_id),
          ];
          if (payWarehouse) {
            billCompanyFilters.push(eq(transactions.stock_destination, 'warehouse'));
          } else if (paySite) {
            billCompanyFilters.push(eq(transactions.account_receivable_id, payArId));
          }
          const [bucketBill] = await db
            .select({ company_id: transactions.company_id })
            .from(transactions)
            .where(and(...billCompanyFilters))
            .orderBy(desc(transactions.created_at))
            .limit(1);
          let resolvedCompanyId = bucketBill?.company_id
            ? String(bucketBill.company_id).trim()
            : '';
          if (!resolvedCompanyId) {
            const [anyBill] = await db
              .select({ company_id: transactions.company_id })
              .from(transactions)
              .where(
                and(
                  eq(
                    transactions.account_payable_id,
                    processedTransaction.account_payable_id
                  ),
                  isNotNull(transactions.company_id)
                )
              )
              .orderBy(desc(transactions.created_at))
              .limit(1);
            resolvedCompanyId = anyBill?.company_id
              ? String(anyBill.company_id).trim()
              : '';
          }
          if (resolvedCompanyId) {
            (processedTransaction as any).company_id = resolvedCompanyId;
          }
        }
        
        // Get source account balance
        const [sourceAccount] = await db
          .select({ id: accounts.id, balance: accounts.balance, name: accounts.name })
          .from(accounts)
          .where(eq(accounts.id, processedTransaction.source_account_id));
        
        if (!sourceAccount) {
          throw new Error('Source account not found');
        }

        const sourceBalance = parseFloat(sourceAccount.balance.toString());
        
        // Check if source account has sufficient balance
        if (sourceBalance < paymentAmount) {
          throw new Error(`Insufficient balance. Available balance: ${sourceBalance.toFixed(2)} PKR, Payment amount: ${paymentAmount.toFixed(2)} PKR`);
        }

        const newSourceBalance = sourceBalance - paymentAmount;
        
        // Set opening and closing balances in processedTransaction
        processedTransaction.opening_balance = sourceBalance.toString();
        processedTransaction.closing_balance = newSourceBalance.toString();
        
        // Update source account balance (debit)
        await db
          .update(accounts)
          .set({ 
            balance: newSourceBalance,
            updated_at: sql`now()`
          })
          .where(eq(accounts.id, processedTransaction.source_account_id));

        // Ensure transaction has correct field values:
        // total_amount = account payable balance at time of payment
        // paid_amount = payment amount
        // remaining_payment = remaining balance after payment
        // remaining = remaining balance after payment (NEW)
        const transactionData = {
          ...processedTransaction,
          total_amount: accountPayableBalance.toFixed(2),
          paid_amount: paymentAmount.toFixed(2),
          remaining_payment: remainingAfterPayment.toFixed(2),
          opening_balance: sourceBalance.toString(),
          closing_balance: newSourceBalance.toString(),
        };

        // Insert transaction first to get the transaction ID
        const [newTransaction] = await db
          .insert(transactions)
          .values(transactionData)
          .returning();

        // Auto-generate payment invoice number (PY-0000001, PY-0000002, ...)
        const paymentInvoiceNumber = processedTransaction.payment_invoice_number?.trim();
        let finalPaymentInvoiceNumber = paymentInvoiceNumber;

        if (!paymentInvoiceNumber || paymentInvoiceNumber === '') {
          // Shared PY- sequence across all payment types
          const allPayments = await db
            .select({ payment_invoice_number: transactions.payment_invoice_number })
            .from(transactions)
            .where(
              and(
                inArray(transactions.type, [
                  'pay_able',
                  'pay_able_client',
                  'advance_purchase_payment',
                ] as any[]),
                sql`${transactions.payment_invoice_number} IS NOT NULL`,
                sql`${transactions.payment_invoice_number} != ''`
              )
            );

          let maxNumber = 0;
          for (const payment of allPayments) {
            if (payment.payment_invoice_number) {
              // Match PY- followed by digits (with any padding)
              const match = payment.payment_invoice_number.match(/^PY-0*(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) {
                  maxNumber = num;
                }
              }
            }
          }

          const nextNumber = maxNumber + 1;
          finalPaymentInvoiceNumber = `PY-${nextNumber.toString().padStart(7, '0')}`;

          await db
            .update(transactions)
            .set({
              payment_invoice_number: finalPaymentInvoiceNumber,
              updated_at: sql`now()`
            })
            .where(eq(transactions.id, newTransaction.id));
        }

        newTransaction.payment_invoice_number = finalPaymentInvoiceNumber || undefined;

        // Update transaction to ensure all fields are set correctly
        await db
          .update(transactions)
          .set({
            total_amount: accountPayableBalance.toFixed(2),
            paid_amount: paymentAmount.toFixed(2),
            remaining_payment: remainingAfterPayment.toFixed(2),
            opening_balance: sourceBalance.toString(),
            closing_balance: newSourceBalance.toString(),
            updated_at: sql`now()`
          })
          .where(eq(transactions.id, newTransaction.id));

        // Update account payable balance directly (no payable record creation)
        // Balance decreases by payment amount
        const [accountPayable] = await db
          .select({
            id: accountPayables.id,
            balance: accountPayables.balance,
          })
          .from(accountPayables)
          .where(eq(accountPayables.id, processedTransaction.account_payable_id));

        const currentPayableBalance = accountPayable?.balance !== null && accountPayable?.balance !== undefined
          ? parseFloat(accountPayable.balance.toString())
          : 0;

        // Update balance: subtract payment amount
        const newPayableBalance = currentPayableBalance - paymentAmount;

        await db
          .update(accountPayables)
          .set({
            balance: newPayableBalance.toFixed(2),
            updated_at: sql`now()`,
          })
          .where(eq(accountPayables.id, processedTransaction.account_payable_id));

        await adjustApDestinationBalance({
          accountPayableId: processedTransaction.account_payable_id,
          destination: payWarehouse ? 'warehouse' : 'site',
          accountReceivableId: paySite ? payArId : null,
          delta: -paymentAmount,
        });

        // Apply payment onto open purchase invoices in the selected bucket only
        await allocateApPaymentToInvoices({
          accountPayableId: processedTransaction.account_payable_id,
          paymentAmount,
          clearFreightFirst: options?.clearFreightFirst === true,
          stockDestination: payWarehouse ? 'warehouse' : null,
          accountReceivableId: paySite ? payArId : null,
        });

        return newTransaction;
      }

      // Handle pay_able_client transactions - update source account balance and update account receivable balance
      if (processedTransaction.type === 'pay_able_client' && processedTransaction.source_account_id && processedTransaction.account_receivable_id && processedTransaction.paid_amount) {
        // For pay_able_client transactions:
        // total_amount = account receivable balance at time of payment
        // paid_amount = payment amount entered by user
        // remaining_payment = remaining balance after payment
        const paymentAmount = parseFloat(processedTransaction.paid_amount.toString());
        const accountReceivableBalance = parseFloat(processedTransaction.total_amount?.toString() || '0');
        const remainingAfterPayment = parseFloat(processedTransaction.remaining_payment?.toString() || '0');
        
        // Get source account balance
        const [sourceAccount] = await db
          .select({ id: accounts.id, balance: accounts.balance, name: accounts.name })
          .from(accounts)
          .where(eq(accounts.id, processedTransaction.source_account_id));
        
        if (!sourceAccount) {
          throw new Error('Source account not found');
        }

        const sourceBalance = parseFloat(sourceAccount.balance.toString());
        
        // Check if source account has sufficient balance
        if (sourceBalance < paymentAmount) {
          throw new Error(`Insufficient balance. Available balance: ${sourceBalance.toFixed(2)} PKR, Payment amount: ${paymentAmount.toFixed(2)} PKR`);
        }

        const newSourceBalance = sourceBalance - paymentAmount;
        
        // Set opening and closing balances in processedTransaction
        processedTransaction.opening_balance = sourceBalance.toString();
        processedTransaction.closing_balance = newSourceBalance.toString();
        
        // Update source account balance (debit)
        await db
          .update(accounts)
          .set({ 
            balance: newSourceBalance,
            updated_at: sql`now()`
          })
          .where(eq(accounts.id, processedTransaction.source_account_id));

        // Ensure transaction has correct field values:
        // total_amount = account receivable balance at time of payment (stored as positive)
        // paid_amount = payment amount
        // remaining_payment = remaining balance after payment
        const transactionData = {
          ...processedTransaction,
          total_amount: Math.abs(accountReceivableBalance).toFixed(2), // Store as positive
          paid_amount: paymentAmount.toFixed(2),
          remaining_payment: remainingAfterPayment.toFixed(2),
          opening_balance: sourceBalance.toString(),
          closing_balance: newSourceBalance.toString(),
        };

        // Insert transaction first to get the transaction ID
        const [newTransaction] = await db
          .insert(transactions)
          .values(transactionData)
          .returning();

        // Auto-generate payment invoice number (PY-0000001, PY-0000002, ...)
        // Share the same invoice number sequence with pay_able transactions
        const paymentInvoiceNumber = processedTransaction.payment_invoice_number?.trim();
        let finalPaymentInvoiceNumber = paymentInvoiceNumber;

        if (!paymentInvoiceNumber || paymentInvoiceNumber === '') {
          // Shared PY- sequence across all payment types
          const allPayments = await db
            .select({ payment_invoice_number: transactions.payment_invoice_number })
            .from(transactions)
            .where(
              and(
                inArray(transactions.type, [
                  'pay_able',
                  'pay_able_client',
                  'advance_purchase_payment',
                ] as any[]),
                sql`${transactions.payment_invoice_number} IS NOT NULL`,
                sql`${transactions.payment_invoice_number} != ''`
              )
            );

          let maxNumber = 0;
          for (const payment of allPayments) {
            if (payment.payment_invoice_number) {
              // Match PY- followed by digits (with any padding)
              const match = payment.payment_invoice_number.match(/^PY-0*(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) {
                  maxNumber = num;
                }
              }
            }
          }

          const nextNumber = maxNumber + 1;
          finalPaymentInvoiceNumber = `PY-${nextNumber.toString().padStart(7, '0')}`;

          await db
            .update(transactions)
            .set({
              payment_invoice_number: finalPaymentInvoiceNumber,
              updated_at: sql`now()`
            })
            .where(eq(transactions.id, newTransaction.id));
        }

        newTransaction.payment_invoice_number = finalPaymentInvoiceNumber || undefined;

        // Update transaction to ensure all fields are set correctly
        await db
          .update(transactions)
          .set({
            total_amount: Math.abs(accountReceivableBalance).toFixed(2), // Store as positive
            paid_amount: paymentAmount.toFixed(2),
            remaining_payment: remainingAfterPayment.toFixed(2),
            opening_balance: sourceBalance.toString(),
            closing_balance: newSourceBalance.toString(),
            updated_at: sql`now()`
          })
          .where(eq(transactions.id, newTransaction.id));

        // Update account receivable balance directly
        // Balance increases by payment amount (becomes less negative)
        const [accountReceivable] = await db
          .select({
            id: accountReceivables.id,
            balance: accountReceivables.balance,
          })
          .from(accountReceivables)
          .where(eq(accountReceivables.id, processedTransaction.account_receivable_id));

        const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== undefined
          ? parseFloat(accountReceivable.balance.toString())
          : 0;

        // Update balance: add payment amount (balance becomes less negative)
        // Example: balance = -500, paid 400, new balance = -500 + 400 = -100
        const newReceivableBalance = currentReceivableBalance + paymentAmount;

        await db
          .update(accountReceivables)
          .set({
            balance: newReceivableBalance.toFixed(2),
            updated_at: sql`now()`,
          })
          .where(eq(accountReceivables.id, processedTransaction.account_receivable_id));

        return newTransaction;
      }

      // Handle receive_able transactions - update destination account balance and update receivable balance
      if (processedTransaction.type === 'receive_able' && processedTransaction.destination_account_id && processedTransaction.account_receivable_id && processedTransaction.paid_amount) {
        const receiptAmount = parseFloat(processedTransaction.paid_amount.toString());
        const receiptCompanyId =
          typeof (processedTransaction as any).company_id === 'string'
            ? (processedTransaction as any).company_id.trim()
            : '';
        if (!receiptCompanyId) {
          throw new Error('Company is required for client receipts');
        }
        const [receiptCompany] = await db
          .select({ id: companies.id })
          .from(companies)
          .where(eq(companies.id, receiptCompanyId));
        if (!receiptCompany) {
          throw new Error('Selected company was not found');
        }
        (processedTransaction as any).company_id = receiptCompanyId;
        
        // Get destination account balance
        const [destAccount] = await db
          .select({ id: accounts.id, balance: accounts.balance, name: accounts.name })
          .from(accounts)
          .where(eq(accounts.id, processedTransaction.destination_account_id));
        
        if (!destAccount) {
          throw new Error('Destination account not found');
        }

        const destBalance = parseFloat(destAccount.balance.toString());
        const newDestBalance = destBalance + receiptAmount; // Credit account (money coming in)
        
        // Get current account receivable balance
        const [accountReceivable] = await db
          .select({
            id: accountReceivables.id,
            balance: accountReceivables.balance,
          })
          .from(accountReceivables)
          .where(eq(accountReceivables.id, processedTransaction.account_receivable_id));

        const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== undefined
          ? parseFloat(accountReceivable.balance.toString())
          : 0;

        // Calculate remaining after receipt
        const remainingAfterReceipt = currentReceivableBalance - receiptAmount;
        
        // Set transaction fields
        processedTransaction.total_amount = currentReceivableBalance.toFixed(2); // Balance before receipt
        processedTransaction.paid_amount = receiptAmount.toFixed(2); // Receipt amount
        processedTransaction.remaining_payment = remainingAfterReceipt.toFixed(2); // Balance after receipt
        processedTransaction.opening_balance = destBalance.toString();
        processedTransaction.closing_balance = newDestBalance.toString();
        
        // Update destination account balance (credit)
        await db
          .update(accounts)
          .set({ 
            balance: newDestBalance,
            updated_at: sql`now()`
          })
          .where(eq(accounts.id, processedTransaction.destination_account_id));

        // Insert transaction first to get the transaction ID
        const [newTransaction] = await db
          .insert(transactions)
          .values(processedTransaction)
          .returning();

        // Auto-generate receipt invoice number (RC-0000001, RC-0000002, ...)
        const receiptInvoiceNumber = processedTransaction.receipt_invoice_number?.trim();
        let finalReceiptInvoiceNumber = receiptInvoiceNumber;

        if (!receiptInvoiceNumber || receiptInvoiceNumber === '') {
          const [lastReceipt] = await db
            .select({ receipt_invoice_number: transactions.receipt_invoice_number })
            .from(transactions)
            .where(eq(transactions.type, 'receive_able'))
            .orderBy(desc(transactions.created_at), desc(transactions.id))
            .limit(1);

          let nextNumber = 1;
          if (lastReceipt?.receipt_invoice_number) {
            const match = lastReceipt.receipt_invoice_number.match(/^RC-(\d+)$/);
            if (match) {
              nextNumber = parseInt(match[1], 10) + 1;
            }
          }

          finalReceiptInvoiceNumber = `RC-${nextNumber.toString().padStart(7, '0')}`;

          await db
            .update(transactions)
            .set({
              receipt_invoice_number: finalReceiptInvoiceNumber,
              updated_at: sql`now()`
            })
            .where(eq(transactions.id, newTransaction.id));
        }

        newTransaction.receipt_invoice_number = finalReceiptInvoiceNumber || undefined;

        // Update transaction to ensure all fields are set correctly
        await db
          .update(transactions)
          .set({
            total_amount: currentReceivableBalance.toFixed(2),
            paid_amount: receiptAmount.toFixed(2),
            remaining_payment: remainingAfterReceipt.toFixed(2),
            opening_balance: destBalance.toString(),
            closing_balance: newDestBalance.toString(),
            company_id: receiptCompanyId,
            updated_at: sql`now()`
          })
          .where(eq(transactions.id, newTransaction.id));

        // Update account receivable balance directly (no receivable record creation)
        // Balance decreases by receipt amount
        await db
          .update(accountReceivables)
          .set({
            balance: remainingAfterReceipt.toFixed(2),
            updated_at: sql`now()`,
          })
          .where(eq(accountReceivables.id, processedTransaction.account_receivable_id));

        await adjustArCompanyBalance({
          accountReceivableId: processedTransaction.account_receivable_id,
          companyId: receiptCompanyId,
          delta: -receiptAmount,
        });

        // Apply receipt onto open sale invoices / freight settlements (freight-first or goods-first)
        await allocateArReceiptToInvoices({
          accountReceivableId: processedTransaction.account_receivable_id,
          receiptAmount,
          clearFreightFirst: options?.clearFreightFirst === true,
          companyId: receiptCompanyId,
        });

        return newTransaction;
      }

      // Handle receive_able_vendor transactions - update destination account balance and update account payable balance
      if (processedTransaction.type === 'receive_able_vendor' && processedTransaction.destination_account_id && processedTransaction.account_payable_id && processedTransaction.paid_amount) {
        const receiptAmount = parseFloat(processedTransaction.paid_amount.toString());
        
        // Get destination account balance
        const [destAccount] = await db
          .select({ id: accounts.id, balance: accounts.balance, name: accounts.name })
          .from(accounts)
          .where(eq(accounts.id, processedTransaction.destination_account_id));
        
        if (!destAccount) {
          throw new Error('Destination account not found');
        }

        const destBalance = parseFloat(destAccount.balance.toString());
        const newDestBalance = destBalance + receiptAmount; // Credit account (money coming in)
        
        // Get current account payable balance
        const [accountPayable] = await db
          .select({
            id: accountPayables.id,
            balance: accountPayables.balance,
          })
          .from(accountPayables)
          .where(eq(accountPayables.id, processedTransaction.account_payable_id));

        const currentPayableBalance = accountPayable?.balance !== null && accountPayable?.balance !== undefined
          ? parseFloat(accountPayable.balance.toString())
          : 0;

        // Calculate remaining after receipt
        // For vendors with negative balance, balance increases (becomes less negative)
        // Example: balance = -500, received 400, new balance = -500 + 400 = -100
        const remainingAfterReceipt = currentPayableBalance + receiptAmount;
        
        // Set transaction fields
        // Save total_amount as positive (absolute value) for display, but keep balance calculations unchanged
        processedTransaction.total_amount = Math.abs(currentPayableBalance).toFixed(2); // Balance before receipt (stored as positive)
        processedTransaction.paid_amount = receiptAmount.toFixed(2); // Receipt amount
        processedTransaction.remaining_payment = remainingAfterReceipt.toFixed(2); // Balance after receipt
        processedTransaction.opening_balance = destBalance.toString();
        processedTransaction.closing_balance = newDestBalance.toString();
        
        // Update destination account balance (credit)
        await db
          .update(accounts)
          .set({ 
            balance: newDestBalance,
            updated_at: sql`now()`
          })
          .where(eq(accounts.id, processedTransaction.destination_account_id));

        // Insert transaction first to get the transaction ID
        const [newTransaction] = await db
          .insert(transactions)
          .values(processedTransaction)
          .returning();

        // Auto-generate receipt invoice number (RC-0000001, RC-0000002, ...)
        // Share the same invoice number sequence with receive_able transactions
        const receiptInvoiceNumber = processedTransaction.receipt_invoice_number?.trim();
        let finalReceiptInvoiceNumber = receiptInvoiceNumber;

        if (!receiptInvoiceNumber || receiptInvoiceNumber === '') {
          // Get all receipt transactions (both receive_able and receive_able_vendor) with invoice numbers to find the maximum
          const allReceipts = await db
            .select({ receipt_invoice_number: transactions.receipt_invoice_number })
            .from(transactions)
            .where(
              and(
                or(
                  eq(transactions.type, 'receive_able'),
                  eq(transactions.type, 'receive_able_vendor')
                ),
                sql`${transactions.receipt_invoice_number} IS NOT NULL`,
                sql`${transactions.receipt_invoice_number} != ''`
              )
            );

          let maxNumber = 0;
          for (const receipt of allReceipts) {
            if (receipt.receipt_invoice_number) {
              // Match RC- followed by digits (with any padding)
              const match = receipt.receipt_invoice_number.match(/^RC-0*(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) {
                  maxNumber = num;
                }
              }
            }
          }

          const nextNumber = maxNumber + 1;
          finalReceiptInvoiceNumber = `RC-${nextNumber.toString().padStart(7, '0')}`;

          await db
            .update(transactions)
            .set({
              receipt_invoice_number: finalReceiptInvoiceNumber,
              updated_at: sql`now()`
            })
            .where(eq(transactions.id, newTransaction.id));
        }

        newTransaction.receipt_invoice_number = finalReceiptInvoiceNumber || undefined;

        // Update transaction to ensure all fields are set correctly
        await db
          .update(transactions)
          .set({
            total_amount: Math.abs(currentPayableBalance).toFixed(2), // Store as positive
            paid_amount: receiptAmount.toFixed(2),
            remaining_payment: remainingAfterReceipt.toFixed(2),
            opening_balance: destBalance.toString(),
            closing_balance: newDestBalance.toString(),
            updated_at: sql`now()`
          })
          .where(eq(transactions.id, newTransaction.id));

        // Update account payable balance directly
        // Balance increases by receipt amount (becomes less negative)
        await db
          .update(accountPayables)
          .set({
            balance: remainingAfterReceipt.toFixed(2),
            updated_at: sql`now()`,
          })
          .where(eq(accountPayables.id, processedTransaction.account_payable_id));

        return newTransaction;
      }

      // Handle advance_purchase_payment transactions - pay vendor in advance (tagged to AR/site)
      if (processedTransaction.type === 'advance_purchase_payment' && processedTransaction.source_account_id && processedTransaction.account_payable_id && processedTransaction.paid_amount) {
        if (!processedTransaction.account_receivable_id) {
          throw new Error('Account receivable is required for advance purchase payment');
        }

        const paymentAmount = parseFloat(processedTransaction.paid_amount.toString());
        
        // Get source account balance
        const [sourceAccount] = await db
          .select({ id: accounts.id, balance: accounts.balance, name: accounts.name })
          .from(accounts)
          .where(eq(accounts.id, processedTransaction.source_account_id));
        
        if (!sourceAccount) {
          throw new Error('Source account not found');
        }

        const [taggedReceivable] = await db
          .select({ id: accountReceivables.id })
          .from(accountReceivables)
          .where(eq(accountReceivables.id, processedTransaction.account_receivable_id));

        if (!taggedReceivable) {
          throw new Error('Account receivable not found');
        }

        const sourceBalance = parseFloat(sourceAccount.balance.toString());
        
        // Check if source account has sufficient balance
        if (sourceBalance < paymentAmount) {
          throw new Error(`Insufficient balance. Available balance: ${sourceBalance.toFixed(2)} PKR, Payment amount: ${paymentAmount.toFixed(2)} PKR`);
        }

        const newSourceBalance = sourceBalance - paymentAmount;
        
        // Set opening and closing balances
        processedTransaction.opening_balance = sourceBalance.toString();
        processedTransaction.closing_balance = newSourceBalance.toString();
        processedTransaction.total_amount = paymentAmount.toFixed(2);
        processedTransaction.paid_amount = paymentAmount.toFixed(2);
        processedTransaction.remaining_payment = "0.00";
        
        // Update source account balance (debit)
        await db
          .update(accounts)
          .set({ 
            balance: newSourceBalance,
            updated_at: sql`now()`
          })
          .where(eq(accounts.id, processedTransaction.source_account_id));

        // Insert transaction first to get the transaction ID
        const [newTransaction] = await db
          .insert(transactions)
          .values(processedTransaction)
          .returning();

        // Auto-generate payment invoice number (same PY- sequence as AP payments)
        const paymentInvoiceNumber = processedTransaction.payment_invoice_number?.trim();
        let finalPaymentInvoiceNumber = paymentInvoiceNumber;

        if (!paymentInvoiceNumber || paymentInvoiceNumber === '') {
          const allPayments = await db
            .select({ payment_invoice_number: transactions.payment_invoice_number })
            .from(transactions)
            .where(
              and(
                inArray(transactions.type, [
                  'pay_able',
                  'pay_able_client',
                  'advance_purchase_payment',
                ] as any[]),
                sql`${transactions.payment_invoice_number} IS NOT NULL`,
                sql`${transactions.payment_invoice_number} != ''`
              )
            );

          let maxNumber = 0;
          for (const payment of allPayments) {
            if (payment.payment_invoice_number) {
              const match = payment.payment_invoice_number.match(/^PY-0*(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) maxNumber = num;
              }
            }
          }

          finalPaymentInvoiceNumber = `PY-${(maxNumber + 1).toString().padStart(7, '0')}`;

          await db
            .update(transactions)
            .set({
              payment_invoice_number: finalPaymentInvoiceNumber,
              updated_at: sql`now()`,
            })
            .where(eq(transactions.id, newTransaction.id));
        }

        newTransaction.payment_invoice_number = finalPaymentInvoiceNumber || undefined;

        // Update account payable balance (increase - vendor owes us less / we have credit)
        const [accountPayable] = await db
          .select({
            id: accountPayables.id,
            balance: accountPayables.balance,
          })
          .from(accountPayables)
          .where(eq(accountPayables.id, processedTransaction.account_payable_id));

        const currentPayableBalance = accountPayable?.balance !== null && accountPayable?.balance !== undefined
          ? parseFloat(accountPayable.balance.toString())
          : 0;

        // Update balance: subtract payment amount (vendor balance decreases = we owe less)
        const newPayableBalance = currentPayableBalance - paymentAmount;

        await db
          .update(accountPayables)
          .set({
            balance: newPayableBalance.toFixed(2),
            updated_at: sql`now()`,
          })
          .where(eq(accountPayables.id, processedTransaction.account_payable_id));

        return newTransaction;
      }

      // Handle advance_sale_payment transactions - receive payment from client in advance
      if (processedTransaction.type === 'advance_sale_payment' && processedTransaction.destination_account_id && processedTransaction.account_receivable_id && processedTransaction.paid_amount) {
        const receiptAmount = parseFloat(processedTransaction.paid_amount.toString());
        const advanceCompanyId =
          typeof (processedTransaction as any).company_id === 'string'
            ? (processedTransaction as any).company_id.trim()
            : '';
        if (!advanceCompanyId) {
          throw new Error('Company is required for advance payment from client');
        }
        const [advanceCompany] = await db
          .select({ id: companies.id })
          .from(companies)
          .where(eq(companies.id, advanceCompanyId));
        if (!advanceCompany) {
          throw new Error('Selected company was not found');
        }
        (processedTransaction as any).company_id = advanceCompanyId;
        
        // Get destination account balance
        const [destAccount] = await db
          .select({ id: accounts.id, balance: accounts.balance, name: accounts.name })
          .from(accounts)
          .where(eq(accounts.id, processedTransaction.destination_account_id));
        
        if (!destAccount) {
          throw new Error('Destination account not found');
        }

        const destBalance = parseFloat(destAccount.balance.toString());
        const newDestBalance = destBalance + receiptAmount; // Credit account (money coming in)
        
        // Get current account receivable balance
        const [accountReceivable] = await db
          .select({
            id: accountReceivables.id,
            balance: accountReceivables.balance,
          })
          .from(accountReceivables)
          .where(eq(accountReceivables.id, processedTransaction.account_receivable_id));

        const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== undefined
          ? parseFloat(accountReceivable.balance.toString())
          : 0;

        // Calculate remaining after receipt
        const remainingAfterReceipt = currentReceivableBalance - receiptAmount;
        
        // Set transaction fields
        processedTransaction.total_amount = receiptAmount.toFixed(2);
        processedTransaction.paid_amount = receiptAmount.toFixed(2);
        processedTransaction.remaining_payment = "0.00";
        processedTransaction.opening_balance = destBalance.toString();
        processedTransaction.closing_balance = newDestBalance.toString();
        
        // Update destination account balance (credit)
        await db
          .update(accounts)
          .set({ 
            balance: newDestBalance,
            updated_at: sql`now()`
          })
          .where(eq(accounts.id, processedTransaction.destination_account_id));

        // Insert transaction first to get the transaction ID
        const [newTransaction] = await db
          .insert(transactions)
          .values(processedTransaction)
          .returning();

        // Auto-generate receipt invoice number if not provided
        const receiptInvoiceNumber = processedTransaction.receipt_invoice_number?.trim();
        let finalReceiptInvoiceNumber = receiptInvoiceNumber;

        if (!receiptInvoiceNumber || receiptInvoiceNumber === '') {
          // Find all advance_sale_payment transactions with receipt_invoice_number to get the maximum number
          const allReceipts = await db
            .select({ receipt_invoice_number: transactions.receipt_invoice_number })
            .from(transactions)
            .where(
              and(
                eq(transactions.type, 'advance_sale_payment'),
                sql`${transactions.receipt_invoice_number} IS NOT NULL`
              )
            );

          let maxNumber = 0;
          for (const receipt of allReceipts) {
            if (receipt.receipt_invoice_number) {
              // Match pattern RCP_ followed by digits (e.g., RCP_0000001)
              const match = receipt.receipt_invoice_number.match(/^RCP_(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) {
                  maxNumber = num;
                }
              }
            }
          }

          const nextNumber = maxNumber + 1;
          finalReceiptInvoiceNumber = `RCP_${nextNumber.toString().padStart(7, '0')}`;

          // Update transaction with generated receipt invoice number
          await db
            .update(transactions)
            .set({
              receipt_invoice_number: finalReceiptInvoiceNumber,
              updated_at: sql`now()`
            })
            .where(eq(transactions.id, newTransaction.id));
          
          newTransaction.receipt_invoice_number = finalReceiptInvoiceNumber;
        }

        // Update account receivable balance (decrease - client has credit/advance)
        await db
          .update(accountReceivables)
          .set({
            balance: remainingAfterReceipt.toFixed(2),
            updated_at: sql`now()`,
          })
          .where(eq(accountReceivables.id, processedTransaction.account_receivable_id));

        await adjustArCompanyBalance({
          accountReceivableId: processedTransaction.account_receivable_id,
          companyId: advanceCompanyId,
          delta: -receiptAmount,
        });

        return newTransaction;
      }

      // Handle expense transaction types (payroll, fixed_utility, fixed_expense, miscellaneous)
      // These types debit the source account (decrease balance)
      const expenseTypes = ['payroll', 'fixed_utility', 'fixed_expense', 'miscellaneous'];
      if (expenseTypes.includes(processedTransaction.type) && processedTransaction.source_account_id && processedTransaction.paid_amount) {
        const expenseAmount = parseFloat(processedTransaction.paid_amount.toString());
        
        // Get source account balance
        const [sourceAccount] = await db
          .select({ id: accounts.id, balance: accounts.balance, name: accounts.name })
          .from(accounts)
          .where(eq(accounts.id, processedTransaction.source_account_id));
        
        if (!sourceAccount) {
          throw new Error('Source account not found');
        }

        const sourceBalance = parseFloat(sourceAccount.balance.toString());
        
        // Check if source account has sufficient balance
        if (sourceBalance < expenseAmount) {
          throw new Error(`Insufficient balance. Available balance: ${sourceBalance.toFixed(2)} PKR, Transaction amount: ${expenseAmount.toFixed(2)} PKR`);
        }

        const newSourceBalance = sourceBalance - expenseAmount;
        
        // Set opening and closing balances
        processedTransaction.opening_balance = sourceBalance.toString();
        processedTransaction.closing_balance = newSourceBalance.toString();
        processedTransaction.total_amount = processedTransaction.paid_amount; // Use paid_amount as total_amount
        
        // Update source account balance (debit - decrease balance)
        await db
          .update(accounts)
          .set({ 
            balance: newSourceBalance,
            updated_at: sql`now()`
          })
          .where(eq(accounts.id, processedTransaction.source_account_id));

        // Insert transaction
        const [newTransaction] = await db
          .insert(transactions)
          .values(processedTransaction)
          .returning();
        
        return newTransaction;
      }

      // Handle deposit transactions - credit destination account (increase balance)
      // For deposits, destination_account_id is the account receiving the deposit
      if (processedTransaction.type === 'deposit' && processedTransaction.destination_account_id && processedTransaction.paid_amount) {
        const depositAmount = parseFloat(processedTransaction.paid_amount.toString());
        
        // Get destination account balance (account receiving the deposit)
        const [account] = await db
          .select({ id: accounts.id, balance: accounts.balance })
          .from(accounts)
          .where(eq(accounts.id, processedTransaction.destination_account_id));
        
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const newBalance = currentBalance + depositAmount;
          
          // Set opening and closing balances
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
          processedTransaction.total_amount = processedTransaction.paid_amount; // Use paid_amount as total_amount
          
          // Update account balance (credit - increase balance)
          await db
            .update(accounts)
            .set({ 
              balance: newBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, processedTransaction.destination_account_id));
        }
      }
      
      const [newTransaction] = await db
        .insert(transactions)
        .values(processedTransaction)
        .returning();
      return newTransaction;
    } catch (error) {
      console.error('Error in createTransaction service:', error);
      throw error;
    }
  },

  // Update transaction
  async updateTransaction(id: string, transactionData: Partial<InsertTransaction>): Promise<Transaction | null> {
    try {
      // Get the existing transaction to reverse previous balance changes
      const [existingTransaction] = await db
        .select()
        .from(transactions)
        .where(eq(transactions.id, id));
      
      if (!existingTransaction) {
        return null;
      }
      
      // Check if this is a transfer transaction (transfer_out or transfer_in)
      if (existingTransaction.type === 'transfer_out' || existingTransaction.type === 'transfer_in') {
        throw new Error('Transfer transactions cannot be updated. Please delete and recreate the transfer.');
      }
      
      // Reverse previous balance changes
      await this.reverseTransactionBalance(existingTransaction);
      
      // Process new transaction data
      const processedTransaction = await insertWithDefaults('transactions', transactionData);
      
      // Auto-calculate remaining when base/paid/freight inputs change
      if (
        transactionData.total_amount !== undefined ||
        transactionData.paid_amount !== undefined ||
        transactionData.freight_amount !== undefined ||
        transactionData.freight_paid !== undefined ||
        (transactionData as any).freight_source_account_id !== undefined
      ) {
        const frAmt = toNumber(
          transactionData.freight_amount ??
            processedTransaction.freight_amount ??
            existingTransaction.freight_amount
        );
        const frPaid =
          (transactionData.freight_paid ??
            processedTransaction.freight_paid ??
            existingTransaction.freight_paid) === true;
        const frSrc =
          (transactionData as any).freight_source_account_id ??
          (processedTransaction as any).freight_source_account_id ??
          (existingTransaction as any).freight_source_account_id ??
          null;
        const txnType =
          processedTransaction.type ?? existingTransaction.type;
        const isSaleTxn = txnType === 'sale' || txnType === 'advance_sale_inventory';
        const clientPaidFreightDirect = frPaid && frAmt > 0 && !frSrc;
        const remaining = calculateOutstandingWithFreight({
          totalAmount:
            transactionData.total_amount ??
            processedTransaction.total_amount ??
            existingTransaction.total_amount,
          paidAmount:
            transactionData.paid_amount ??
            processedTransaction.paid_amount ??
            existingTransaction.paid_amount,
          freightAmount: frAmt,
          freightPaid: frPaid,
          billFreightToClient:
            isSaleTxn && frAmt > 0 && !clientPaidFreightDirect,
        });
        processedTransaction.remaining_payment = remaining.toFixed(2);
      }
      
      // Handle balance calculations for the updated transaction
      // Handle deposit - use destination_account_id (account receiving deposit)
      if (processedTransaction.type === 'deposit' && processedTransaction.destination_account_id && processedTransaction.paid_amount) {
        const [account] = await db
          .select({ id: accounts.id, balance: accounts.balance })
          .from(accounts)
          .where(eq(accounts.id, processedTransaction.destination_account_id));
        
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(processedTransaction.paid_amount.toString());
          const newBalance = currentBalance + depositAmount;
          
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
          processedTransaction.total_amount = processedTransaction.paid_amount;
          
          await db
            .update(accounts)
            .set({ 
              balance: newBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, processedTransaction.destination_account_id));
        }
      }
      
      // Handle expense transaction types (payroll, fixed_utility, fixed_expense, miscellaneous)
      const expenseTypes = ['payroll', 'fixed_utility', 'fixed_expense', 'miscellaneous'];
      if (expenseTypes.includes(processedTransaction.type) && processedTransaction.source_account_id && processedTransaction.paid_amount) {
        const expenseAmount = parseFloat(processedTransaction.paid_amount.toString());
        
        const [sourceAccount] = await db
          .select({ id: accounts.id, balance: accounts.balance, name: accounts.name })
          .from(accounts)
          .where(eq(accounts.id, processedTransaction.source_account_id));
        
        if (!sourceAccount) {
          throw new Error('Source account not found');
        }

        const sourceBalance = parseFloat(sourceAccount.balance.toString());
        
        // Check if source account has sufficient balance
        if (sourceBalance < expenseAmount) {
          throw new Error(`Insufficient balance. Available balance: ${sourceBalance.toFixed(2)} PKR, Transaction amount: ${expenseAmount.toFixed(2)} PKR`);
        }

        const newSourceBalance = sourceBalance - expenseAmount;
        
        processedTransaction.opening_balance = sourceBalance.toString();
        processedTransaction.closing_balance = newSourceBalance.toString();
        processedTransaction.total_amount = processedTransaction.paid_amount;
        
        await db
          .update(accounts)
          .set({ 
            balance: newSourceBalance,
            updated_at: sql`now()`
          })
          .where(eq(accounts.id, processedTransaction.source_account_id));
      }
      
      if (processedTransaction.type === 'transfer' && processedTransaction.source_account_id && processedTransaction.destination_account_id && processedTransaction.paid_amount) {
        const transferAmount = parseFloat(processedTransaction.paid_amount.toString());
        
        const [sourceAccount] = await db
          .select({ id: accounts.id, balance: accounts.balance })
          .from(accounts)
          .where(eq(accounts.id, processedTransaction.source_account_id));
        
        const [destAccount] = await db
          .select({ id: accounts.id, balance: accounts.balance })
          .from(accounts)
          .where(eq(accounts.id, processedTransaction.destination_account_id));
        
        if (sourceAccount && destAccount) {
          const sourceBalance = parseFloat(sourceAccount.balance.toString());
          const destBalance = parseFloat(destAccount.balance.toString());
          
          const newSourceBalance = sourceBalance - transferAmount;
          const newDestBalance = destBalance + transferAmount;
          
          processedTransaction.opening_balance = sourceBalance.toString();
          processedTransaction.closing_balance = newSourceBalance.toString();
          
          await db
            .update(accounts)
            .set({ 
              balance: newSourceBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, processedTransaction.source_account_id));
            
          await db
            .update(accounts)
            .set({ 
              balance: newDestBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, processedTransaction.destination_account_id));
        }
      }
      
      const [updatedTransaction] = await db
        .update(transactions)
        .set({
          ...processedTransaction,
          updated_at: sql`now()`,
        })
        .where(eq(transactions.id, id))
        .returning();
      return updatedTransaction || null;
    } catch (error) {
      console.error('Error in updateTransaction service:', error);
      throw error;
    }
  },

  // Delete transaction
  async deleteTransaction(id: string): Promise<{ success: boolean; message: string }> {
    try {
      // Get the transaction to reverse balance changes
      const [existingTransaction] = await db
        .select()
        .from(transactions)
        .where(eq(transactions.id, id));
      
      if (!existingTransaction) {
        return {
          success: false,
          message: 'Transaction not found'
        };
      }
      
      // Handle transfer transactions - find and delete both transfer_out and transfer_in
      if (existingTransaction.type === 'transfer_out' || existingTransaction.type === 'transfer_in') {
        // Find the related transfer transaction
        const relatedTransactionType = existingTransaction.type === 'transfer_out' ? 'transfer_in' : 'transfer_out';
        
        // Find the related transaction by matching amount, description, and date
        const whereConditions = [eq(transactions.type, relatedTransactionType)];
        
        if (existingTransaction.total_amount) {
          whereConditions.push(eq(transactions.total_amount, existingTransaction.total_amount));
        }
        
        if (existingTransaction.date) {
          whereConditions.push(eq(transactions.date, existingTransaction.date));
        }
        
        const [relatedTransaction] = whereConditions.length > 1 
          ? await db
              .select()
              .from(transactions)
              .where(and(...whereConditions))
          : await db
              .select()
              .from(transactions)
              .where(whereConditions[0]);
        
        if (relatedTransaction) {
          // Reverse balance changes for both transactions
          await this.reverseTransactionBalance(existingTransaction);
          await this.reverseTransactionBalance(relatedTransaction);
          
          // Delete both transactions
          await db.delete(transactions).where(eq(transactions.id, id));
          await db.delete(transactions).where(eq(transactions.id, relatedTransaction.id));
          
          return {
            success: true,
            message: 'Transfer transaction deleted successfully (both transfer out and transfer in)'
          };
        } else {
          // If we can't find the related transaction, just delete the current one
          await this.reverseTransactionBalance(existingTransaction);
          const result = await db.delete(transactions).where(eq(transactions.id, id));
          const deleted = (result.rowCount ?? 0) > 0;
          
          return {
            success: deleted,
            message: deleted ? 'Transfer transaction deleted successfully' : 'Transaction not found'
          };
        }
      }
      
      // For non-transfer transactions, proceed normally
      // Reverse balance changes before deleting
      await this.reverseTransactionBalance(existingTransaction);
      
      const result = await db.delete(transactions).where(eq(transactions.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Transaction deleted successfully' : 'Transaction not found'
      };
    } catch (error) {
      console.error('Error in deleteTransaction service:', error);
      throw error;
    }
  },

  // Helper method to reverse transaction balance changes
  async reverseTransactionBalance(transaction: Transaction) {
    try {
      // Handle deposit reversal - use destination_account_id (account receiving deposit)
      // Primary logic: use destination_account_id with paid_amount
      if (transaction.type === 'deposit' && transaction.destination_account_id && transaction.paid_amount) {
        // Reverse deposit: subtract the amount from destination account
        const [account] = await db
          .select({ id: accounts.id, balance: accounts.balance })
          .from(accounts)
          .where(eq(accounts.id, transaction.destination_account_id));
        
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - depositAmount;
          
          await db
            .update(accounts)
            .set({ 
              balance: newBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, transaction.destination_account_id));
        }
      }
      
      // Backward compatibility: handle old deposit format with source_account_id
      if (transaction.type === 'deposit' && transaction.source_account_id && transaction.paid_amount && !transaction.destination_account_id) {
        // Reverse deposit: subtract the amount from source account (old format)
        const [account] = await db
          .select({ id: accounts.id, balance: accounts.balance })
          .from(accounts)
          .where(eq(accounts.id, transaction.source_account_id));
        
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - depositAmount;
          
          await db
            .update(accounts)
            .set({ 
              balance: newBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, transaction.source_account_id));
        }
      }
      
      // Backward compatibility: handle old deposit format with destination_account_id and total_amount
      if (transaction.type === 'deposit' && transaction.destination_account_id && transaction.total_amount && !transaction.paid_amount) {
        // Reverse deposit: subtract the amount from destination account
        const [account] = await db
          .select({ id: accounts.id, balance: accounts.balance })
          .from(accounts)
          .where(eq(accounts.id, transaction.destination_account_id));
        
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(transaction.total_amount.toString());
          const newBalance = currentBalance - depositAmount;
          
          await db
            .update(accounts)
            .set({ 
              balance: newBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, transaction.destination_account_id));
        }
      }
      
      if (transaction.type === 'transfer_out' && transaction.source_account_id && transaction.paid_amount) {
        // Reverse transfer out: add back to source account
        const [account] = await db
          .select({ id: accounts.id, balance: accounts.balance })
          .from(accounts)
          .where(eq(accounts.id, transaction.source_account_id));
        
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const transferAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance + transferAmount;
          
          await db
            .update(accounts)
            .set({ 
              balance: newBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, transaction.source_account_id));
        }
      }
      
      if (transaction.type === 'transfer_in' && transaction.destination_account_id && transaction.paid_amount) {
        // Reverse transfer in: subtract from destination account
        const [account] = await db
          .select({ id: accounts.id, balance: accounts.balance })
          .from(accounts)
          .where(eq(accounts.id, transaction.destination_account_id));
        
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const transferAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - transferAmount;
          
          await db
            .update(accounts)
            .set({ 
              balance: newBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, transaction.destination_account_id));
        }
      }

      // Handle advance_purchase_payment reversal
      if (transaction.type === 'advance_purchase_payment' && transaction.source_account_id && transaction.paid_amount) {
        // Reverse: Add back to source account, increase vendor balance
        const [account] = await db
          .select({ id: accounts.id, balance: accounts.balance })
          .from(accounts)
          .where(eq(accounts.id, transaction.source_account_id));
        
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const paymentAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance + paymentAmount;
          
          await db
            .update(accounts)
            .set({ 
              balance: newBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, transaction.source_account_id));
        }
        
        // Reverse vendor balance
        if (transaction.account_payable_id) {
          const [accountPayable] = await db
            .select({ id: accountPayables.id, balance: accountPayables.balance })
            .from(accountPayables)
            .where(eq(accountPayables.id, transaction.account_payable_id));
          
          if (accountPayable) {
            const currentPayableBalance = parseFloat(accountPayable.balance.toString());
            const paymentAmount = parseFloat(transaction.paid_amount.toString());
            const newPayableBalance = currentPayableBalance + paymentAmount; // Reverse: add back
            
            await db
              .update(accountPayables)
              .set({
                balance: newPayableBalance.toFixed(2),
                updated_at: sql`now()`,
              })
              .where(eq(accountPayables.id, transaction.account_payable_id));
          }
        }
      }

      // Handle advance_sale_payment reversal
      if (transaction.type === 'advance_sale_payment' && transaction.destination_account_id && transaction.paid_amount) {
        // Reverse: Subtract from destination account, increase client balance
        const [account] = await db
          .select({ id: accounts.id, balance: accounts.balance })
          .from(accounts)
          .where(eq(accounts.id, transaction.destination_account_id));
        
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const receiptAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - receiptAmount;
          
          await db
            .update(accounts)
            .set({ 
              balance: newBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, transaction.destination_account_id));
        }
        
        // Reverse client balance
        if (transaction.account_receivable_id) {
          const [accountReceivable] = await db
            .select({ id: accountReceivables.id, balance: accountReceivables.balance })
            .from(accountReceivables)
            .where(eq(accountReceivables.id, transaction.account_receivable_id));
          
          if (accountReceivable) {
            const currentReceivableBalance = parseFloat(accountReceivable.balance.toString());
            const receiptAmount = parseFloat(transaction.paid_amount.toString());
            const newReceivableBalance = currentReceivableBalance + receiptAmount; // Reverse: add back
            
            await db
              .update(accountReceivables)
              .set({
                balance: newReceivableBalance.toFixed(2),
                updated_at: sql`now()`,
              })
              .where(eq(accountReceivables.id, transaction.account_receivable_id));
          }
        }
      }

      // Handle expense transaction types reversal (payroll, fixed_utility, fixed_expense, miscellaneous)
      // Reverse: Add back to source account (increase balance)
      const expenseTypes = ['payroll', 'fixed_utility', 'fixed_expense', 'miscellaneous'];
      if (expenseTypes.includes(transaction.type) && transaction.source_account_id && transaction.paid_amount) {
        const [account] = await db
          .select({ id: accounts.id, balance: accounts.balance })
          .from(accounts)
          .where(eq(accounts.id, transaction.source_account_id));
        
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const expenseAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance + expenseAmount; // Reverse: add back
          
          await db
            .update(accounts)
            .set({ 
              balance: newBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, transaction.source_account_id));
        }
      }
    } catch (error) {
      console.error('Error reversing transaction balance:', error);
      throw error;
    }
  },

  // Get transactions by type
  async getTransactionsByType(type: string) {
    try {
      const transactionsList = await db
        .select()
        .from(transactions)
        .where(eq(transactions.type, type as any))
        .orderBy(desc(transactions.created_at));
      return transactionsList;
    } catch (error) {
      console.error('Error in getTransactionsByType service:', error);
      throw error;
    }
  },

  // Get transactions by account
  async getTransactionsByAccount(accountId: string) {
    try {
      const transactionsList = await db
        .select()
        .from(transactions)
        .where(
          or(
            eq(transactions.source_account_id, accountId),
            eq(transactions.destination_account_id, accountId)
          )
        )
        .orderBy(desc(transactions.created_at));
      return transactionsList;
    } catch (error) {
      console.error('Error in getTransactionsByAccount service:', error);
      throw error;
    }
  },

  // Get transactions by account payable
  async getTransactionsByAccountPayable(accountPayableId: string, transactionType?: string) {
    try {
      // Reuse the generic getAllTransactions logic so this endpoint
      // returns the same data as /api/transactions?account_payable_id=...
      const filters: any = {
        account_payable_id: accountPayableId,
      };
      if (transactionType) {
        filters.type = transactionType;
      }

      const transactionsList = await this.getAllTransactions(filters);
      return transactionsList;
    } catch (error) {
      console.error('Error in getTransactionsByAccountPayable service:', error);
      throw error;
    }
  },

  // Get all payment transactions (pay_able) with vendor info and filtering
  async getPaymentTransactions(filters?: {
    account_payable_id?: string;
    date_from?: string;
    date_to?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      const conditions = [eq(transactions.type, 'pay_able' as any)];

      // Apply account payable filter
      if (filters?.account_payable_id) {
        conditions.push(eq(transactions.account_payable_id, filters.account_payable_id));
      }

      // Apply date range filter
      if (filters?.date_from) {
        conditions.push(gte(transactions.date, new Date(filters.date_from)));
      }
      if (filters?.date_to) {
        const dateTo = new Date(filters.date_to);
        dateTo.setHours(23, 59, 59, 999);
        conditions.push(lte(transactions.date, dateTo));
      }

      let query = db
        .select({
          id: transactions.id,
          type: transactions.type,
          account_payable_id: transactions.account_payable_id,
          source_account_id: transactions.source_account_id,
          total_amount: transactions.total_amount,
          paid_amount: transactions.paid_amount,
          remaining_payment: transactions.remaining_payment,
          freight_amount: transactions.freight_amount,
          freight_paid: transactions.freight_paid,
          description: transactions.description,
          mode_of_payment: transactions.mode_of_payment,
          date: transactions.date,
          payment_invoice_number: transactions.payment_invoice_number,
          created_at: transactions.created_at,
          updated_at: transactions.updated_at,
          accountPayable: {
            id: accountPayables.id,
            name: accountPayables.name,
            number: accountPayables.number,
            city: accountPayables.city,
            address: accountPayables.address,
          },
          // payables table removed - use transactions.remaining instead
        })
        .from(transactions)
        .leftJoin(accountPayables, eq(transactions.account_payable_id, accountPayables.id))
        // payables table removed - use transactions.remaining instead
        .where(and(...conditions))
        .orderBy(desc(transactions.date), desc(transactions.created_at));

      // Apply pagination
      let transactionsList;
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        transactionsList = await query.limit(filters.limit).offset(offset);
      } else {
        transactionsList = await query;
      }
      return transactionsList;
    } catch (error) {
      console.error('Error in getPaymentTransactions service:', error);
      throw error;
    }
  },

  // Get transactions by account receivable
  async getTransactionsByAccountReceivable(accountReceivableId: string) {
    try {
      const transactionsList = await db
        .select()
        .from(transactions)
        .where(eq(transactions.account_receivable_id, accountReceivableId))
        .orderBy(desc(transactions.created_at));
      return transactionsList;
    } catch (error) {
      console.error('Error in getTransactionsByAccountReceivable service:', error);
      throw error;
    }
  },

  // Get transactions by purchaser
  async getTransactionsByPurchaser(purchaserId: string) {
    try {
      const transactionsList = await db
        .select()
        .from(transactions)
        .where(eq(transactions.purchaser_id, purchaserId))
        .orderBy(desc(transactions.created_at));
      return transactionsList;
    } catch (error) {
      console.error('Error in getTransactionsByPurchaser service:', error);
      throw error;
    }
  },


  // Search transactions
  async searchTransactions(searchTerm: string) {
    try {
      const transactionsList = await db
        .select()
        .from(transactions)
        .where(
          or(
            like(transactions.description, `%${searchTerm}%`)
          )
        )
        .orderBy(desc(transactions.created_at));
      return transactionsList;
    } catch (error) {
      console.error('Error in searchTransactions service:', error);
      throw error;
    }
  },

  // Get recent transactions
  async getRecentTransactions(limit: number = 10) {
    try {
      const transactionsList = await db
        .select()
        .from(transactions)
        .orderBy(desc(transactions.created_at))
        .limit(limit);
      return transactionsList;
    } catch (error) {
      console.error('Error in getRecentTransactions service:', error);
      throw error;
    }
  },

  // Create sale transaction with multiple products
  async createSaleTransactionWithProducts(transactionData: InsertTransaction, products: Array<{
    product_id: string;
    sale_price_per_unit: string;  // Sale price per unit (user enters this once, applies to all batches)
    total_quantity: string;        // Total quantity being sold (sum of all batches)
    total_amount: string;          // Total sale amount
    unit?: string;
    discount?: string;             // NEW: Total discount amount
    discount_per_unit?: string;    // NEW: Discount per unit
    batchAllocations: Array<{      // User-selected batch allocations
      batch_id: string;
      quantity: string;            // Quantity to sell from this batch
    }>;
  }>, options?: { tx?: any }): Promise<{ transaction: Transaction; productJunctions: any[] }> {
    try {
      const execute = async (tx: any) => {
        // Calculate total sale amount from products FIRST
        const totalSaleAmount = products.reduce((sum, product) => {
          return sum + parseFloat(product.total_amount);
        }, 0);
        
        // Get advance payment (received amount) from transaction data - ensure it's properly set
        const advancePayment = parseFloat(transactionData.paid_amount?.toString() || '0');
        let freightAmount = toNumber(transactionData.freight_amount);
        let freightPaid = transactionData.freight_paid === true;
        let freightSourceAccountId = (transactionData as any).freight_source_account_id || null;

        // At-client stock is already on client premises — do not auto-bill purchase
        // dispatch freight onto this sale. Cost+Frt in the UI is a pricing hint only.
        // Sale freight (warehouse / mixed) comes only from the freight fields on the form.

        // Company freight requires a cash/bank source; client-paid freight is paid=true with no source.
        if (freightPaid && freightAmount > 0 && !freightSourceAccountId) {
          freightSourceAccountId = null;
        }
        if (!freightPaid || freightAmount <= 0) {
          freightSourceAccountId = null;
        }
        
        // Get total bill amount from transaction data or use calculated total
        const totalBillAmount = parseFloat(transactionData.total_amount?.toString() || totalSaleAmount.toString());
        
        // Outstanding = (base bill - paid) + freight owed by client
        // Company-paid (source set): still bill client for reimbursement
        // Client-paid (paid, no source): not on remaining
        // Unpaid: on remaining
        const clientPaidFreightDirect =
          freightPaid && freightAmount > 0 && !freightSourceAccountId;
        const remainingPayment = calculateOutstandingWithFreight({
          totalAmount: totalBillAmount,
          paidAmount: advancePayment,
          freightAmount,
          freightPaid,
          billFreightToClient:
            freightAmount > 0 && !clientPaidFreightDirect,
        });
        
        // CRITICAL: Preserve destination_account_id before insertWithDefaults (it might convert empty strings to null)
        const destinationAccountId = transactionData.destination_account_id || null;

        // Company scope for letterhead / future ledger isolation
        const saleCompanyId =
          typeof (transactionData as any).company_id === 'string'
            ? (transactionData as any).company_id.trim()
            : '';
        if (!saleCompanyId) {
          throw new Error('Company is required for sale transactions');
        }
        const [saleCompanyRow] = await tx
          .select({ id: companies.id })
          .from(companies)
          .where(eq(companies.id, saleCompanyId));
        if (!saleCompanyRow) {
          throw new Error('Company not found');
        }
        
        // Set correct semantic fields BEFORE insertWithDefaults
        // Accept transaction type from input (sale or advance_sale_inventory), default to 'sale'.
        // Client dispatch (stock_destination=client) always uses dispatch_sale.
        const isDispatchSale =
          (transactionData as any).stock_destination === 'client';
        const transactionType = isDispatchSale
          ? 'dispatch_sale'
          : (transactionData.type === 'advance_sale_inventory' || transactionData.type === 'sale')
            ? transactionData.type
            : 'sale';
        
        // Open AR freight slice: client still owes when vendor-unpaid OR company-paid
        // (reimbursement). Client-paid (paid, no source) stays off freight_remaining.
        // Do NOT gate on freight_paid alone — company uses paid=true + source.
        const saleFreightRemaining =
          freightAmount > 0 && !clientPaidFreightDirect ? freightAmount : 0;
        const processedTransaction = await insertWithDefaults('transactions', {
          ...transactionData,
          type: transactionType as 'sale' | 'advance_sale_inventory' | 'dispatch_sale',
          total_amount: totalBillAmount.toString(),
          paid_amount: advancePayment.toString(), // CRITICAL: Set paid_amount correctly
          remaining_payment: remainingPayment.toFixed(2),
          destination_account_id: destinationAccountId, // CRITICAL: Preserve destination_account_id
          company_id: saleCompanyId,
          freight_amount: freightAmount.toFixed(2),
          freight_paid: freightPaid,
          freight_remaining: saleFreightRemaining.toFixed(2),
          freight_source_account_id: freightSourceAccountId,
        });
        
        // Money received on a sale must land in a cash/bank account
        if (advancePayment > 0 && !destinationAccountId) {
          throw new Error(
            'Receiving account (destination) is required when sale paid amount is greater than 0'
          );
        }

        let currentBalance = 0;
        let newBalance = 0;
        let freightAccountOpening = 0;
        let freightAccountClosing = 0;
        
        // Use the preserved destination_account_id for account update
        if (advancePayment > 0 && destinationAccountId) {
          // Get the destination account to update balance
          const [account] = await tx
            .select({ id: accounts.id, balance: accounts.balance })
            .from(accounts)
            .where(eq(accounts.id, destinationAccountId));
          
          if (!account) {
            throw new Error('Destination account not found');
          }

          currentBalance = parseFloat(account.balance.toString());
          // If freight is paid from the same account that receives the sale payment
          const sameAccountFreight =
            freightPaid &&
            freightAmount > 0 &&
            freightSourceAccountId === destinationAccountId
              ? freightAmount
              : 0;
          newBalance = currentBalance + advancePayment - sameAccountFreight;
          if (newBalance < 0) {
            throw new Error('Insufficient balance in the selected account after freight');
          }
        }

        if (freightPaid && freightAmount > 0 && freightSourceAccountId) {
          const [freightAccount] = await tx
            .select({ id: accounts.id, balance: accounts.balance })
            .from(accounts)
            .where(eq(accounts.id, freightSourceAccountId));

          if (!freightAccount) {
            throw new Error('Freight source account not found');
          }

          freightAccountOpening = parseFloat(freightAccount.balance.toString());

          if (freightSourceAccountId === destinationAccountId && advancePayment > 0) {
            freightAccountClosing = newBalance;
          } else {
            freightAccountClosing = freightAccountOpening - freightAmount;
            if (freightAccountClosing < 0) {
              throw new Error('Insufficient balance in the freight payment account');
            }
          }
        }

        // Opening/closing: prefer money-in account; if only freight moved cash, use freight account
        const goodsCashMoved = advancePayment > 0 && !!destinationAccountId;
        const freightCashMoved = freightPaid && freightAmount > 0 && !!freightSourceAccountId;

        if (goodsCashMoved) {
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
        } else if (freightCashMoved) {
          processedTransaction.opening_balance = freightAccountOpening.toString();
          processedTransaction.closing_balance = freightAccountClosing.toString();
        } else {
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
        }
        
        // Create the transaction first
        const [newTransaction] = await tx
          .insert(transactions)
          .values(processedTransaction)
          .returning();

        // Auto-generate sale invoice number if not provided or empty
        const saleInvoiceNumber = processedTransaction.sale_invoice_number?.trim();
        let finalSaleInvoiceNumber = saleInvoiceNumber;

        if (!saleInvoiceNumber || saleInvoiceNumber === '') {
          // Find all sale and advance_sale_inventory transactions with sale_invoice_number to get the maximum number
          const allSales = await tx
            .select({ sale_invoice_number: transactions.sale_invoice_number })
            .from(transactions)
            .where(
              and(
                or(
                  eq(transactions.type, 'sale'),
                  eq(transactions.type, 'advance_sale_inventory'),
                  eq(transactions.type, 'dispatch_sale')
                ),
                sql`${transactions.sale_invoice_number} IS NOT NULL`
              )
            );

          let maxNumber = 0;
          for (const sale of allSales) {
            if (sale.sale_invoice_number) {
              // Match pattern SL_ followed by digits (e.g., SL_0000001)
              const match = sale.sale_invoice_number.match(/^SL_(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) {
                  maxNumber = num;
                }
              }
            }
          }

          const nextNumber = maxNumber + 1;
          finalSaleInvoiceNumber = `SL_${nextNumber.toString().padStart(7, '0')}`;

          // Update transaction with generated sale invoice number
          await tx
            .update(transactions)
            .set({
              sale_invoice_number: finalSaleInvoiceNumber,
              updated_at: sql`now()`
            })
            .where(eq(transactions.id, newTransaction.id));
        }

        // Update the returned transaction object with the final sale invoice number
        newTransaction.sale_invoice_number = finalSaleInvoiceNumber || undefined;

      // Process each product for batch-based sale
      const productJunctions = [];
      let totalProfitLoss = 0; // Track total profit/loss for transaction (declared early for use in update)

      for (const product of products) {
        // Validate batch allocations
        if (!product.batchAllocations || product.batchAllocations.length === 0) {
          throw new Error(`No batches selected for product ${product.product_id}. Please select at least one batch.`);
        }

        // Validate total quantity matches sum of batch quantities
        const sumOfBatchQuantities = product.batchAllocations.reduce((sum, alloc) => {
          return sum + parseFloat(alloc.quantity);
        }, 0);
        const totalQuantity = parseFloat(product.total_quantity);
        
        if (Math.abs(sumOfBatchQuantities - totalQuantity) > 0.01) {
          throw new Error(`Total quantity (${totalQuantity}) does not match sum of batch quantities (${sumOfBatchQuantities}) for product ${product.product_id}`);
        }

        // Get current product inventory - use tx for consistency
        const [currentProduct] = await tx
          .select()
          .from(productsInventory)
          .where(eq(productsInventory.id, product.product_id));

        if (!currentProduct) {
          throw new Error(`Product with ID ${product.product_id} not found`);
        }
        if (currentProduct.company_id !== saleCompanyId) {
          throw new Error(
            `Product "${currentProduct.name}" does not belong to the selected company`,
          );
        }

        const currentQuantity = parseFloat(currentProduct.quantity.toString());
        const saleQuantity = totalQuantity;
        const salePricePerUnit = parseFloat(product.sale_price_per_unit);
        
        // Calculate discounted unit price (original price - discount per unit)
        const discountPerUnit = product.discount_per_unit ? parseFloat(product.discount_per_unit) : 0;
        const discountedUnitPrice = salePricePerUnit - discountPerUnit;
        
        // Validate each batch allocation (product.quantity is warehouse-only; at_client stock is validated per batch)
        let warehouseQtySold = 0;
        for (const allocation of product.batchAllocations) {
          const [batch] = await tx
            .select()
            .from(batchInventory)
            .where(eq(batchInventory.id, allocation.batch_id));

          if (!batch) {
            throw new Error(`Batch with ID ${allocation.batch_id} not found`);
          }

          if (batch.product_id !== product.product_id) {
            throw new Error(`Batch ${allocation.batch_id} does not belong to product ${product.product_id}`);
          }

          const batchLocation = (batch as any).location || 'warehouse';
          if (batchLocation === 'at_client') {
            if (!processedTransaction.account_receivable_id) {
              throw new Error(`Cannot sell at-client batch ${allocation.batch_id} without account receivable on the sale`);
            }
            if (batch.location_account_receivable_id !== processedTransaction.account_receivable_id) {
              throw new Error(`Batch ${allocation.batch_id} is at another client and cannot be sold to this account receivable`);
            }
          } else {
            warehouseQtySold += parseFloat(allocation.quantity);
          }

          const batchAvailableQty = parseFloat(batch.available_quantity.toString());
          const requestedQty = parseFloat(allocation.quantity);

          if (requestedQty <= 0) {
            throw new Error(`Sale quantity must be greater than 0 for batch ${allocation.batch_id}`);
          }

          if (batchAvailableQty < requestedQty) {
            throw new Error(`Insufficient quantity in batch ${allocation.batch_id}. Available: ${batchAvailableQty}, Requested: ${requestedQty}`);
          }
        }

        if (warehouseQtySold > currentQuantity + 0.01) {
          throw new Error(`Insufficient warehouse inventory for product ${currentProduct.name}. Available: ${currentQuantity}, Required: ${warehouseQtySold}`);
        }

        // Calculate expected warehouse quantity after sale (at_client sales do not change warehouse qty)
        const newQuantity = currentQuantity - warehouseQtySold;
        
        // Note: Product quantity will be updated automatically by updateBatchQuantity
        // No need to update it manually here to avoid double-update lock conflicts

          // Create product junction with new fields (no inventory_history)
        // Include company info for sale and advance_sale_inventory transactions
        const junctionData = {
          transaction_id: newTransaction.id,
          product_id: product.product_id,
          quantity: product.total_quantity,
          quantity_before: currentQuantity.toString(),
          quantity_after: newQuantity.toString(),
          unit: product.unit || '',
          per_unit_rate: discountedUnitPrice.toFixed(2), // Store discounted price
          unit_price: discountedUnitPrice.toFixed(2), // Store discounted price
          total_amount: product.total_amount,
          type: transactionType, // sale | advance_sale_inventory | dispatch_sale
          notes: `${
            transactionType === 'dispatch_sale'
              ? 'Dispatch sale'
              : transactionType === 'advance_sale_inventory'
                ? 'Advance sale inventory'
                : 'Sale'
          } transaction - ${newTransaction.id}`,
          discount: product.discount || null, // NEW: Total discount amount
          discount_per_unit: product.discount_per_unit || null, // NEW: Discount per unit
          company_id: currentProduct.company_id || null,
        };

        const processedJunction = await insertWithDefaults('transaction_product_junction', junctionData);
        const [productJunction] = await tx
          .insert(transactionProductJunction)
          .values(processedJunction)
          .returning();

        productJunctions.push(productJunction);

        // Process each user-selected batch allocation
        let productProfitLoss = 0; // Track profit/loss for this product
        for (const allocation of product.batchAllocations) {
          // Get batch details (re-fetch to ensure we have latest data) - use tx for consistency
          const [batch] = await tx
            .select()
            .from(batchInventory)
            .where(eq(batchInventory.id, allocation.batch_id));

          if (!batch) {
            throw new Error(`Batch with ID ${allocation.batch_id} not found`);
          }

          const quantitySold = parseFloat(allocation.quantity);
          const goodsCost = parseFloat(batch.purchase_price_per_unit.toString());
          const freightPerUnit =
            parseFloat(String((batch as any).freight_per_unit ?? 0)) || 0;
          // Client dispatch: goods-only COGS (freight is TB Paid/Recovered).
          // Simple sale / advance: landed = goods + inbound freight.
          const costBasis =
            transactionType === 'dispatch_sale'
              ? goodsCost
              : goodsCost + freightPerUnit;
          const batchQBefore = parseFloat(batch.available_quantity.toString());
          const batchQAfter = batchQBefore - quantitySold;
          
          // profit_loss = (sale_price − cost_basis) × qty
          const profitLoss = (discountedUnitPrice - costBasis) * quantitySold;
          productProfitLoss += profitLoss;

          // Update batch quantity - pass transaction context to avoid lock conflicts
          await batchInventoryService.updateBatchQuantity(batch.id, -quantitySold, tx);

          // Create transaction_product_sale_junction record
          const saleJunctionData: InsertTransactionProductSaleJunction = {
            transaction_id: newTransaction.id,
            product_id: product.product_id,
            batch_id: batch.id,
            quantity: quantitySold.toFixed(2),
            q_before: batchQBefore.toFixed(2),
            q_after: batchQAfter.toFixed(2),
            purchase_price: costBasis.toFixed(2),
            sale_price: discountedUnitPrice.toFixed(2), // Store discounted price
            profit_loss: profitLoss.toFixed(2), // Can be negative
            type: transactionType, // Use the transaction type (sale or advance_sale_inventory)
            transaction_product_id: productJunction.id,
          };

          const processedSaleJunction = await insertWithDefaults('transaction_product_sale_junction', saleJunctionData);
          await tx
            .insert(transactionProductSaleJunction)
            .values(processedSaleJunction);
        }
        
        totalProfitLoss += productProfitLoss; // Add to total profit/loss
      }

        // Update transaction with total profit/loss after processing all products
        if (totalProfitLoss !== 0) {
          await tx
            .update(transactions)
            .set({
              profit_loss: totalProfitLoss.toFixed(2),
              updated_at: sql`now()`
            })
            .where(eq(transactions.id, newTransaction.id));
          newTransaction.profit_loss = totalProfitLoss.toFixed(2);
        }

        // Update destination account balance if payment received AND destination_account_id is provided
        // Use the preserved destinationAccountId to ensure consistency
        if (advancePayment > 0 && destinationAccountId) {
          await tx
            .update(accounts)
            .set({ 
              balance: newBalance, // balance is a number/real type, not string
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, destinationAccountId));
        }

        // Deduct freight from freight source account when paid (skip if already applied with sale receipt)
        if (
          freightPaid &&
          freightAmount > 0 &&
          freightSourceAccountId &&
          !(
            freightSourceAccountId === destinationAccountId &&
            advancePayment > 0
          )
        ) {
          await tx
            .update(accounts)
            .set({
              balance: freightAccountClosing,
              updated_at: sql`now()`,
            })
            .where(eq(accounts.id, freightSourceAccountId));
        }

        // Update account receivable balance based on remaining payment
        // Handles: partial payment (remaining > 0), full payment (remaining = 0), overpayment (remaining < 0)
        if (!processedTransaction.account_receivable_id) {
          throw new Error('Account Receivable ID is required for sale transactions');
        }

        // CRITICAL: Use the calculated remainingPayment directly, not from processedTransaction
        // This ensures we use the correct value (420) instead of potentially wrong value from DB
        const remainingAmount = remainingPayment; // Use the calculated value (number), not from processedTransaction
        
        // Update account receivable balance for all cases:
        // - remainingAmount > 0: Client owes us (increase AR)
        // - remainingAmount = 0: Fully paid (no change)
        // - remainingAmount < 0: Overpayment, client has credit (decrease AR)
        if (remainingAmount !== 0) {
          // Get current account receivable balance
          const [accountReceivable] = await tx
            .select({
              id: accountReceivables.id,
              balance: accountReceivables.balance,
            })
            .from(accountReceivables)
            .where(eq(accountReceivables.id, processedTransaction.account_receivable_id));

          const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== undefined
            ? parseFloat(accountReceivable.balance.toString())
            : 0;

          // Update balance: add remaining amount (can be positive or negative)
          // Positive = client owes us, Negative = overpayment (client has credit)
          const newReceivableBalance = currentReceivableBalance + remainingAmount;

          await tx
            .update(accountReceivables)
            .set({
              balance: newReceivableBalance.toFixed(2),
              updated_at: sql`now()`,
            })
            .where(eq(accountReceivables.id, processedTransaction.account_receivable_id));

          await adjustArCompanyBalance({
            accountReceivableId: processedTransaction.account_receivable_id,
            companyId: saleCompanyId,
            delta: remainingAmount,
            tx,
          });
        }

        return {
          transaction: newTransaction,
          productJunctions,
          // inventoryHistory removed - no longer created
        };
      };

      if (options?.tx) {
        return await execute(options.tx);
      }
      return await db.transaction(execute);
    } catch (error) {
      console.error('Error in createSaleTransactionWithProducts service:', error);
      throw error;
    }
  },

      // Create purchase transaction with multiple products
  async createPurchaseTransactionWithProducts(transactionData: InsertTransaction, products: Array<{
    product_id: string;
    quantity: string;
    unit?: string;
    per_unit_rate: string;
    total_amount: string;
    discount?: string; // NEW: Total discount amount
    discount_per_unit?: string; // NEW: Discount per unit
    inventory_history_id?: string; // TODO: Remove after migration
  }>, options?: { tx?: any }): Promise<{ transaction: Transaction; productJunctions: any[]; batches: any[] }> {
    try {
      const execute = async (tx: any) => {
        // Pre-calculate discounted totals for all products to get accurate transaction total
        let totalDiscountedAmount = 0;
        const productDiscountCalculations = products.map(product => {
          const originalPerUnitRate = parseFloat(product.per_unit_rate);
          const originalTotalAmount = parseFloat(product.total_amount);
          const purchaseQuantity = parseFloat(product.quantity);
          const discountAmount = product.discount ? parseFloat(product.discount) : 0;
          const discountPerUnit = product.discount_per_unit ? parseFloat(product.discount_per_unit) : 0;

          let discountedPerUnitRate = originalPerUnitRate;
          let discountedTotalAmount = originalTotalAmount;

          // If discount_per_unit is provided, calculate discounted per unit rate
          if (discountPerUnit > 0) {
            discountedPerUnitRate = originalPerUnitRate - discountPerUnit;
            discountedTotalAmount = discountedPerUnitRate * purchaseQuantity;
          }
          // If discount (total) is provided, calculate discounted total
          else if (discountAmount > 0) {
            discountedTotalAmount = originalTotalAmount - discountAmount;
            discountedPerUnitRate = purchaseQuantity > 0 ? discountedTotalAmount / purchaseQuantity : originalPerUnitRate;
          }

          // Ensure discounted values are not negative
          discountedPerUnitRate = Math.max(0, discountedPerUnitRate);
          discountedTotalAmount = Math.max(0, discountedTotalAmount);

          totalDiscountedAmount += discountedTotalAmount;

          return {
            ...product,
            discountPerUnit:
              discountPerUnit > 0
                ? discountPerUnit
                : purchaseQuantity > 0 && discountAmount > 0
                  ? discountAmount / purchaseQuantity
                  : 0,
            discountedPerUnitRate,
            discountedTotalAmount
          };
        });

        const processedTransaction = await insertWithDefaults('transactions', transactionData);

        // Normalize stock destination for purchase logistics
        const stockDestination =
          (processedTransaction as any).stock_destination === 'client' ? 'client' : 'warehouse';
        if (stockDestination === 'client') {
          if (!processedTransaction.account_receivable_id) {
            throw new Error('Account receivable is required when stock destination is client');
          }
        } else {
          processedTransaction.account_receivable_id = null;
        }
        (processedTransaction as any).stock_destination = stockDestination;

        // Company scope (purchaser may cover many companies)
        const companyId =
          typeof (processedTransaction as any).company_id === 'string'
            ? (processedTransaction as any).company_id.trim()
            : '';
        if (!companyId) {
          throw new Error('Company is required for purchase transactions');
        }
        if (!processedTransaction.purchaser_id) {
          throw new Error('Purchaser is required when company is set on a purchase');
        }
        const [companyRow] = await tx
          .select({
            id: companies.id,
            purchaser_id: companies.purchaser_id,
          })
          .from(companies)
          .where(eq(companies.id, companyId));
        if (!companyRow) {
          throw new Error('Company not found');
        }
        if (companyRow.purchaser_id !== processedTransaction.purchaser_id) {
          throw new Error('Selected company is not assigned to this purchaser');
        }
        (processedTransaction as any).company_id = companyId;
        
        // Use calculated discounted total for transaction (discounted amounts are always used)
        const totalBillAmount = totalDiscountedAmount;
        // Get advance payment (paid amount) from transaction data
        const advancePayment = parseFloat(processedTransaction.paid_amount?.toString() || '0');
        const freightAmount = toNumber(processedTransaction.freight_amount);
        const freightPaid = processedTransaction.freight_paid === true;
        const freightSourceAccountId = (processedTransaction as any).freight_source_account_id || null;

        // Freight payer encoding (no extra column):
        // - vendor:  freight_paid=false (+ amount) → AP outstanding includes freight
        // - company: freight_paid=true + freight_source_account_id → cash out; not on AP
        // - client:  freight_paid=true + no source account → no cash / no AP freight
        if (freightAmount > 0 && freightPaid && freightSourceAccountId) {
          // company paid — ok
        } else if (freightAmount > 0 && freightPaid && !freightSourceAccountId) {
          // client paid — ok, ensure source stays null
          (processedTransaction as any).freight_source_account_id = null;
        } else if (freightAmount > 0 && !freightPaid) {
          // vendor paid / we owe vendor — ok
          (processedTransaction as any).freight_source_account_id = null;
        } else if (freightSourceAccountId) {
          (processedTransaction as any).freight_source_account_id = null;
        }

        // Outstanding = (base bill - paid) + unpaid freight (vendor payer only)
        const remainingPayment = calculateOutstandingWithFreight({
          totalAmount: totalBillAmount,
          paidAmount: advancePayment,
          freightAmount,
          freightPaid, // true for company/client → freight not added to AP remaining
        });
        
        // Enforce transaction type based on paid amount (ignore any type from frontend).
        // Client dispatch uses dedicated types so warehouse purchase invoices stay separate.
        if (stockDestination === 'client') {
          processedTransaction.type = 'dispatch_purchase';
        } else if (!advancePayment || advancePayment === 0) {
          processedTransaction.type = 'advance_purchase_inventory';
        } else {
          processedTransaction.type = 'purchase';
        }
        
        // Set correct semantic fields: total_amount = bill, paid_amount = paid amount
        processedTransaction.total_amount = totalBillAmount.toString();
        processedTransaction.paid_amount = advancePayment.toString();
        processedTransaction.remaining_payment = remainingPayment.toFixed(2);
        processedTransaction.remaining = remainingPayment.toFixed(2); // NEW: Auto-calculate remaining
        // Open freight slice for allocation/hints (TB still uses freight_amount + freight_paid)
        (processedTransaction as any).freight_remaining = (
          freightAmount > 0 && !freightPaid ? freightAmount : 0
        ).toFixed(2);
        
        // Only fetch and update account if advance payment > 0 AND source_account_id is provided
        let currentBalance = 0;
        let newBalance = 0;
        
        if (advancePayment > 0 && processedTransaction.source_account_id) {
          // Get the source account to update balance
          const [account] = await tx
            .select({ id: accounts.id, balance: accounts.balance })
            .from(accounts)
            .where(eq(accounts.id, processedTransaction.source_account_id));
          
          if (!account) {
            throw new Error('Source account not found');
          }

          currentBalance = parseFloat(account.balance.toString());
          // If freight is also paid from the same account, reserve both amounts
          const sameAccountFreight =
            freightPaid &&
            freightAmount > 0 &&
            freightSourceAccountId === processedTransaction.source_account_id
              ? freightAmount
              : 0;
          newBalance = currentBalance - advancePayment - sameAccountFreight;

          // Check if sufficient balance
          if (newBalance < 0) {
            throw new Error('Insufficient balance in the selected account');
          }
        }

        // Freight cash deduction (separate account or same — applied after goods payment calc)
        let freightAccountOpening = 0;
        let freightAccountClosing = 0;
        if (freightPaid && freightAmount > 0 && freightSourceAccountId) {
          const [freightAccount] = await tx
            .select({ id: accounts.id, balance: accounts.balance })
            .from(accounts)
            .where(eq(accounts.id, freightSourceAccountId));

          if (!freightAccount) {
            throw new Error('Freight source account not found');
          }

          freightAccountOpening = parseFloat(freightAccount.balance.toString());

          if (freightSourceAccountId === processedTransaction.source_account_id && advancePayment > 0) {
            // Already reserved in newBalance above; closing is that balance
            freightAccountClosing = newBalance;
          } else {
            freightAccountClosing = freightAccountOpening - freightAmount;
            if (freightAccountClosing < 0) {
              throw new Error('Insufficient balance in the freight payment account');
            }
          }
        }

        // Update transaction with opening and closing balances (cash that moved)
        // Prefer goods payment account; if only freight moved cash, use freight account balances
        const goodsCashMoved = advancePayment > 0 && !!processedTransaction.source_account_id;
        const freightCashMoved = freightPaid && freightAmount > 0 && !!freightSourceAccountId;

        if (goodsCashMoved) {
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
        } else if (freightCashMoved) {
          processedTransaction.opening_balance = freightAccountOpening.toString();
          processedTransaction.closing_balance = freightAccountClosing.toString();
        } else {
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
        }
        
        // Create the transaction first
        const [newTransaction] = await tx
          .insert(transactions)
          .values(processedTransaction)
          .returning();

        // Auto-generate purchase invoice number if not provided or empty
        const purchaseInvoiceNumber = processedTransaction.purchase_invoice_number?.trim();
        let finalPurchaseInvoiceNumber = purchaseInvoiceNumber;
        
        if ((!purchaseInvoiceNumber || purchaseInvoiceNumber === '') && newTransaction.id) {
          // Get last 7 characters of transaction ID (or pad with zeros if shorter)
          const transactionId = newTransaction.id.replace(/-/g, ''); // Remove hyphens from UUID
          const last7Digits = transactionId.slice(-7).padStart(7).padStart(7, '0');
          finalPurchaseInvoiceNumber = `PI_${last7Digits}`;
          
          // Update transaction with generated purchase invoice number
          await tx
            .update(transactions)
            .set({
              purchase_invoice_number: finalPurchaseInvoiceNumber,
              updated_at: sql`now()`
            })
            .where(eq(transactions.id, newTransaction.id));
        }
        
        // Update the returned transaction object with the final purchase invoice number
        newTransaction.purchase_invoice_number = finalPurchaseInvoiceNumber || undefined;

        // Update account balance only if advance payment > 0 AND source_account_id is provided
        if (advancePayment > 0 && processedTransaction.source_account_id) {
          await tx
            .update(accounts)
            .set({ 
              balance: newBalance,
              updated_at: sql`now()`
            })
            .where(eq(accounts.id, processedTransaction.source_account_id));
        }

        // Deduct freight from freight source account when paid (skip if already deducted with goods payment)
        if (
          freightPaid &&
          freightAmount > 0 &&
          freightSourceAccountId &&
          !(
            freightSourceAccountId === processedTransaction.source_account_id &&
            advancePayment > 0
          )
        ) {
          await tx
            .update(accounts)
            .set({
              balance: freightAccountClosing,
              updated_at: sql`now()`,
            })
            .where(eq(accounts.id, freightSourceAccountId));
        }

        // Process each product for batch creation
        const productJunctions = [];
        const createdBatches = [];

        // Allocate purchase freight across all lines by quantity (persisted on each batch)
        const purchaseTotalQty = productDiscountCalculations.reduce(
          (sum, p) => sum + parseFloat(p.quantity || '0'),
          0
        );
        const freightPerUnitAll =
          freightAmount > 0 && purchaseTotalQty > 0 ? freightAmount / purchaseTotalQty : 0;

        for (const productCalc of productDiscountCalculations) {
          // Get current product inventory (warehouse on-hand)
          const [currentProduct] = await tx
            .select()
            .from(productsInventory)
            .where(eq(productsInventory.id, productCalc.product_id));

          if (!currentProduct) {
            throw new Error(`Product with ID ${productCalc.product_id} not found`);
          }
          if (currentProduct.company_id !== companyId) {
            throw new Error(
              `Product "${currentProduct.name}" does not belong to the selected company`,
            );
          }

          const currentQuantity = parseFloat(currentProduct.quantity.toString());
          const purchaseQuantity = parseFloat(productCalc.quantity);
          const discountedPerUnitRate = productCalc.discountedPerUnitRate;
          const discountedTotalAmount = productCalc.discountedTotalAmount;
          const lineDiscountPerUnit = Number(productCalc.discountPerUnit) || 0;
          const lineFreightAmount = freightPerUnitAll * purchaseQuantity;
          // Warehouse qty only increases when destination is warehouse
          const newQuantity =
            stockDestination === 'warehouse'
              ? currentQuantity + purchaseQuantity
              : currentQuantity;

          // Generate batch number on the same connection as this purchase tx
          // (Vercel pool max=1 — using global db here deadlocks until connect timeout).
          const batchNumber = await batchInventoryService.generateBatchNumber(
            productCalc.product_id,
            tx,
          );

          // Create batch record with discounted values and location
          const batchData = {
            product_id: productCalc.product_id,
            batch_number: batchNumber,
            original_quantity: purchaseQuantity.toString(),
            available_quantity: purchaseQuantity.toString(),
            purchase_price_per_unit: discountedPerUnitRate.toFixed(2),
            purchase_total_price: discountedTotalAmount.toFixed(2),
            discount_per_unit: lineDiscountPerUnit.toFixed(2),
            freight_per_unit: freightPerUnitAll.toFixed(4),
            freight_amount: lineFreightAmount.toFixed(2),
            transaction_id: newTransaction.id,
            purchaser_id: processedTransaction.purchaser_id || null,
            purchase_date: processedTransaction.date || new Date().toISOString(),
            status: 'active' as const,
            location: stockDestination === 'client' ? ('at_client' as const) : ('warehouse' as const),
            location_account_receivable_id:
              stockDestination === 'client' ? processedTransaction.account_receivable_id : null,
            unit: currentProduct.unit || undefined,
          };

          const newBatch = await batchInventoryService.createBatch(batchData, tx);
          createdBatches.push(newBatch);

          // Create product junction with discounted values
          // Include company info for any type of purchase that involves a product
          const junctionData = {
            transaction_id: newTransaction.id,
            product_id: productCalc.product_id,
            quantity: productCalc.quantity,
            quantity_before: currentQuantity.toString(), // NEW
            quantity_after: newQuantity.toString(), // NEW
            unit: productCalc.unit || '',
            per_unit_rate: discountedPerUnitRate.toFixed(2),
            unit_price: discountedPerUnitRate.toFixed(2), // NEW: Store discounted per unit rate
            total_amount: discountedTotalAmount.toFixed(2), // NEW: Store discounted total amount
            batch_id: newBatch.id, // NEW
            notes: `Purchase transaction - ${newTransaction.id} - Batch: ${batchNumber}${stockDestination === 'client' ? ' - Dispatched to client' : ''}`, // NEW
            type: processedTransaction.type || 'purchase',
            discount: productCalc.discount || null, // NEW: Total discount amount
            discount_per_unit: productCalc.discount_per_unit || null, // NEW: Discount per unit
            company_id: currentProduct.company_id || null,
            // inventory_history_id removed - no longer needed
          };

          const processedJunction = await insertWithDefaults('transaction_product_junction', junctionData);
          const [productJunction] = await tx
            .insert(transactionProductJunction)
            .values(processedJunction)
            .returning();

          productJunctions.push(productJunction);
        }

        // Update account payable balance directly (no payable record creation)
        // Handles: partial payment (remaining > 0), full payment (remaining = 0), overpayment (remaining < 0)
        if (processedTransaction.account_payable_id) {
          const remainingAmount = parseFloat(processedTransaction.remaining_payment?.toString() || '0');
          
          // Get current account payable balance
          const [accountPayable] = await tx
            .select({
              id: accountPayables.id,
              balance: accountPayables.balance,
            })
            .from(accountPayables)
            .where(eq(accountPayables.id, processedTransaction.account_payable_id));

          const currentBalance = accountPayable?.balance !== null && accountPayable?.balance !== undefined
            ? parseFloat(accountPayable.balance.toString())
            : 0;

          // Update balance: add remaining amount (can be positive or negative)
          // Positive = we owe vendor, Negative = overpayment (we have credit with vendor)
          const newBalance = currentBalance + remainingAmount;

          await tx
            .update(accountPayables)
            .set({
              balance: newBalance.toFixed(2),
              updated_at: sql`now()`,
            })
            .where(eq(accountPayables.id, processedTransaction.account_payable_id));

          // Destination bucket: simple purchase → warehouse; client dispatch → that AR site
          if (remainingAmount !== 0) {
            if (stockDestination === 'client' && processedTransaction.account_receivable_id) {
              await adjustApDestinationBalance({
                accountPayableId: processedTransaction.account_payable_id,
                destination: 'site',
                accountReceivableId: processedTransaction.account_receivable_id,
                delta: remainingAmount,
                tx,
              });
            } else {
              await adjustApDestinationBalance({
                accountPayableId: processedTransaction.account_payable_id,
                destination: 'warehouse',
                delta: remainingAmount,
                tx,
              });
            }
          }
        }

        return {
          transaction: newTransaction,
          productJunctions,
          batches: createdBatches,
        };
      };

      if (options?.tx) {
        return await execute(options.tx);
      }
      return await db.transaction(execute);
    } catch (error) {
      console.error('Error in createPurchaseTransactionWithProducts service:', error);
      throw error;
    }
  },

  /**
   * Purchase with optional same-moment sale (dispatch logistics).
   * Runs in one DB transaction when saleProducts are provided.
   */
  async createPurchaseWithDispatchAndOptionalSale(
    purchaseTransaction: InsertTransaction,
    purchaseProducts: Array<{
      product_id: string;
      quantity: string;
      unit?: string;
      per_unit_rate: string;
      total_amount: string;
      discount?: string;
      discount_per_unit?: string;
    }>,
    salePayload?: {
      transaction: InsertTransaction;
      products: Array<{
        product_id: string;
        sale_price_per_unit: string;
        total_quantity: string;
        total_amount: string;
        unit?: string;
        discount?: string;
        discount_per_unit?: string;
        batchAllocations?: Array<{ batch_id: string; quantity: string }>;
      }>;
    }
  ): Promise<{
    purchase: { transaction: Transaction; productJunctions: any[]; batches: any[] };
    sale?: { transaction: Transaction; productJunctions: any[] };
  }> {
    return await db.transaction(async (tx) => {
      const purchase = await this.createPurchaseTransactionWithProducts(
        purchaseTransaction,
        purchaseProducts,
        { tx }
      );

      // No sale: stock already at_client on purchase; client freight billed on a later sale
      if (!salePayload) {
        return { purchase };
      }

      const saleArId =
        salePayload.transaction.account_receivable_id ||
        purchaseTransaction.account_receivable_id;

      if (!saleArId) {
        throw new Error('Account receivable is required when recording sale with dispatch');
      }

      // Auto-allocate full purchased batches when batchAllocations omitted
      const saleProducts = salePayload.products.map((product) => {
        if (product.batchAllocations && product.batchAllocations.length > 0) {
          return {
            ...product,
            batchAllocations: product.batchAllocations,
          };
        }
        const matchingBatches = purchase.batches.filter(
          (b: any) => b.product_id === product.product_id
        );
        if (matchingBatches.length === 0) {
          throw new Error(`No purchase batch found for product ${product.product_id}`);
        }
        return {
          ...product,
          batchAllocations: matchingBatches.map((b: any) => ({
            batch_id: b.id,
            quantity: b.available_quantity?.toString?.() || String(b.available_quantity),
          })),
        };
      });

      // Freight payer rules for dispatch + sale:
      // - vendor paid: AP includes freight cost; AR bills client (may overcharge)
      // - company paid: cash out cost; AR bills client (may overcharge)
      // - client paid: mirror on sale as paid (AR display like Create Sale; not in remaining)
      // Purchase freight_amount = cost; sale freight_amount = billed (default = cost).
      const purchaseFreight = toNumber(purchase.transaction.freight_amount);
      const purchaseFreightPaid = purchase.transaction.freight_paid === true;
      const purchaseFreightSource =
        (purchase.transaction as any).freight_source_account_id || null;
      const clientPaidFreight =
        purchaseFreight > 0 && purchaseFreightPaid && !purchaseFreightSource;
      const billFreightToClient = purchaseFreight > 0 && !clientPaidFreight;

      const salePaid = toNumber(salePayload.transaction.paid_amount);
      const saleTotal = toNumber(salePayload.transaction.total_amount);
      let saleFreightAmount = 0;
      let saleFreightPaid = false;
      if (clientPaidFreight) {
        saleFreightAmount = purchaseFreight;
        saleFreightPaid = true;
      } else if (billFreightToClient) {
        const fromSale = toNumber(salePayload.transaction.freight_amount);
        // Prefer sale payload (client bill); fall back to cost for older callers
        saleFreightAmount = fromSale > 0 ? fromSale : purchaseFreight;
        if (saleFreightAmount + 0.005 < purchaseFreight) {
          throw new Error(
            `Client-billed freight (${saleFreightAmount.toFixed(2)}) cannot be less than freight cost (${purchaseFreight.toFixed(2)})`
          );
        }
        saleFreightPaid = false;
      } else {
        saleFreightAmount = toNumber(salePayload.transaction.freight_amount);
        saleFreightPaid = false;
      }
      const saleRemaining = calculateOutstandingWithFreight({
        totalAmount: saleTotal,
        paidAmount: salePaid,
        freightAmount: saleFreightAmount,
        freightPaid: saleFreightPaid,
      });

      const sale = await this.createSaleTransactionWithProducts(
        {
          ...salePayload.transaction,
          account_receivable_id: saleArId,
          // Same company scope as the purchase (for future ledger isolation)
          company_id:
            (purchase.transaction as any).company_id ||
            (purchaseTransaction as any).company_id ||
            null,
          purchaser_id:
            purchase.transaction.purchaser_id ||
            purchaseTransaction.purchaser_id ||
            null,
          // Same dispatch as the purchase — must appear on Client Dispatch table
          stock_destination: 'client',
          freight_amount: saleFreightAmount.toFixed(2),
          freight_paid: saleFreightPaid,
          freight_source_account_id: null,
          remaining_payment: saleRemaining.toFixed(2),
        } as InsertTransaction,
        saleProducts,
        { tx }
      );

      return { purchase, sale };
    });
  },

  // Get transaction statistics
  async getTransactionStats(filters?: { company_ids?: string[]; purchaser_id?: string }) {
    try {
      if (filters?.company_ids && filters.company_ids.length === 0) {
        return {
          totalTransactions: 0,
          totalAmount: 0,
          averageAmount: 0,
          maxAmount: 0,
          minAmount: 0,
          typeStats: [],
          modeStats: [],
          freightPaidCount: 0,
          freightPaidGross: 0,
          freightRecovered: 0,
          freightPaidTotal: 0,
          freightBilledIncome: 0,
        };
      }

      const scopeParts = [ne(transactions.type, MIGRATION_OPENING_TYPE)];
      if (filters?.company_ids && filters.company_ids.length > 0) {
        scopeParts.push(inArray(transactions.company_id, filters.company_ids));
      }
      if (filters?.purchaser_id) {
        scopeParts.push(eq(transactions.purchaser_id, filters.purchaser_id));
      }
      const companyScope =
        scopeParts.length === 1
          ? scopeParts[0]
          : and(...scopeParts);

      // Get total transactions count
      const [totalCountResult] = await db
        .select({ count: count() })
        .from(transactions)
        .where(companyScope);

      // Get total amount
      const [totalAmountResult] = await db
        .select({ 
          totalAmount: sql<number>`COALESCE(SUM(${transactions.total_amount}), 0)`,
          averageAmount: sql<number>`COALESCE(AVG(${transactions.total_amount}), 0)`,
          maxAmount: sql<number>`COALESCE(MAX(${transactions.total_amount}), 0)`,
          minAmount: sql<number>`COALESCE(MIN(${transactions.total_amount}), 0)`
        })
        .from(transactions)
        .where(companyScope);

      // Get statistics by transaction type
      const typeStats = await db
        .select({
          type: transactions.type,
          count: count(),
          totalAmount: sql<number>`COALESCE(SUM(${transactions.total_amount}), 0)`
        })
        .from(transactions)
        .where(companyScope)
        .groupBy(transactions.type)
        .orderBy(desc(count()));

      // Get statistics by payment mode
      const modeStats = await db
        .select({
          mode_of_payment: transactions.mode_of_payment,
          count: count(),
          totalAmount: sql<number>`COALESCE(SUM(${transactions.total_amount}), 0)`
        })
        .from(transactions)
        .where(
          companyScope
            ? and(sql`${transactions.mode_of_payment} IS NOT NULL`, companyScope)
            : sql`${transactions.mode_of_payment} IS NOT NULL`
        )
        .groupBy(transactions.mode_of_payment)
        .orderBy(desc(count()));

      // Freight Paid (dashboard + trial balance) — net of client reimbursement:
      // Gross: company-direct OR vendor freight on purchase bill + settlement company loss.
      // Recovered: sale / dispatch_sale freight billed to client (unpaid OR company+source).
      // Must stay in lockstep with accountsService.getTrialBalance freight formulas.
      // Client dispatch goods profit is separate (goods-only); freight wash lives here.
      const [freightPaidGrossResult] = await db
        .select({
          count: count(),
          totalAmount: sql<number>`COALESCE(SUM(${transactions.freight_amount}), 0)`,
        })
        .from(transactions)
        .where(
          and(
            sql`COALESCE(${transactions.freight_amount}, 0) > 0`,
            sql`(
              (
                ${transactions.freight_paid} = true
                AND ${transactions.freight_source_account_id} IS NOT NULL
              )
              OR (
                ${transactions.freight_paid} = false
                AND ${transactions.type} IN ('purchase', 'advance_purchase_inventory', 'dispatch_purchase')
              )
            )`,
            companyScope
          )
        );

      // All outbound/return company PL < 0. Return client/vendor cash advances are BS only.
      const [settlementFreightResult] = await db
        .select({
          count: count(),
          totalAmount: sql<number>`COALESCE(SUM(ABS(CAST(${transactions.profit_loss} AS NUMERIC))), 0)`,
        })
        .from(transactions)
        .where(
          and(
            sql`CAST(${transactions.profit_loss} AS NUMERIC) < 0`,
            sql`${transactions.type} IN (
              'dispatch_return_freight_settlement',
              'dispatch_outbound_freight_settlement'
            )`,
            companyScope
          )
        );

      // Sale freight billed to client: unpaid OR company-paid (client reimburses).
      const [freightRecoveredResult] = await db
        .select({
          totalAmount: sql<number>`COALESCE(SUM(${transactions.freight_amount}), 0)`,
        })
        .from(transactions)
        .where(
          and(
            sql`COALESCE(${transactions.freight_amount}, 0) > 0`,
            inArray(transactions.type, [
              'sale',
              'advance_sale_inventory',
              'dispatch_sale',
            ]),
            sql`(
              ${transactions.freight_paid} = false
              OR (
                ${transactions.freight_paid} = true
                AND ${transactions.freight_source_account_id} IS NOT NULL
              )
            )`,
            companyScope
          )
        );

      // Return remaining_payment is client AR (advance), not freight expense recovery.
      const freightPaidGross =
        (Number(freightPaidGrossResult?.totalAmount) || 0) +
        (Number(settlementFreightResult?.totalAmount) || 0);
      const freightRecovered = Number(freightRecoveredResult?.totalAmount) || 0;
      const freightPaidTotal = Math.max(0, freightPaidGross - freightRecovered);
      // Client billed more than freight cost (Direct Delivery overcharge) → income
      const freightBilledIncome = Math.max(0, freightRecovered - freightPaidGross);

      return {
        totalTransactions: totalCountResult.count,
        totalAmount: totalAmountResult.totalAmount,
        averageAmount: totalAmountResult.averageAmount,
        maxAmount: totalAmountResult.maxAmount,
        minAmount: totalAmountResult.minAmount,
        typeStats: typeStats.map(stat => ({
          type: stat.type,
          count: stat.count,
          totalAmount: stat.totalAmount
        })),
        modeStats: modeStats.map(stat => ({
          mode_of_payment: stat.mode_of_payment,
          count: stat.count,
          totalAmount: stat.totalAmount
        })),
        freightPaidCount:
          (freightPaidGrossResult?.count || 0) + (settlementFreightResult?.count || 0),
        freightPaidGross,
        freightRecovered,
        freightPaidTotal,
        freightBilledIncome,
      };
    } catch (error) {
      console.error('Error in getTransactionStats service:', error);
      throw error;
    }
  },

  // Create purchase return transaction
  async createPurchaseReturnTransaction(
    transactionData: InsertTransaction,
    returns: Array<{
      batch_id: string;
      quantity: string;
      price_per_unit: string;
      total_amount: string;
      discount?: string;
      discount_per_unit?: string;
    }>,
    existingTx?: any
  ): Promise<Transaction> {
    const { batchInventoryService } = await import('./batchInventoryService');

    // Dispatch vendor-leg reuses this helper with stock_destination=client + AR id.
    // Return freight on the PR row is simple warehouse PR only — dispatch uses settlements.
    // Inbound purchase freight stays payable to vendor (company bears that cost on return).
    const isDispatchVendorLeg =
      (transactionData as any).stock_destination === 'client' ||
      !!(transactionData as any).account_receivable_id;

    const allowTxnReturnFreight = !isDispatchVendorLeg;

    const execute = async (tx: any) => {
      try {
        // Validate required fields
        if (!transactionData.destination_account_id) {
          throw new Error('Destination account is required for purchase return');
        }

        if (!returns || returns.length === 0) {
          throw new Error('At least one product return is required');
        }

        // Company scope: same company as the original purchase (dashboard / ledger)
        let returnCompanyId =
          typeof (transactionData as any).company_id === 'string'
            ? (transactionData as any).company_id.trim()
            : '';
        if (!returnCompanyId && returns[0]?.batch_id) {
          const [batchRow] = await tx
            .select({
              product_id: batchInventory.product_id,
              purchase_transaction_id: batchInventory.transaction_id,
            })
            .from(batchInventory)
            .where(eq(batchInventory.id, returns[0].batch_id))
            .limit(1);
          if (batchRow?.purchase_transaction_id) {
            const [origPurchase] = await tx
              .select({ company_id: transactions.company_id })
              .from(transactions)
              .where(eq(transactions.id, batchRow.purchase_transaction_id))
              .limit(1);
            if (origPurchase?.company_id) {
              returnCompanyId = String(origPurchase.company_id).trim();
            }
          }
          if (!returnCompanyId && batchRow?.product_id) {
            const [prod] = await tx
              .select({ company_id: productsInventory.company_id })
              .from(productsInventory)
              .where(eq(productsInventory.id, batchRow.product_id))
              .limit(1);
            if (prod?.company_id) {
              returnCompanyId = String(prod.company_id).trim();
            }
          }
        }
        if (!returnCompanyId) {
          throw new Error(
            'Company is required for purchase returns (set on original purchase or return payload)'
          );
        }

        // Get destination account
        const [destinationAccount] = await tx
          .select()
          .from(accounts)
          .where(eq(accounts.id, transactionData.destination_account_id));

        if (!destinationAccount) {
          throw new Error('Destination account not found');
        }

        // Return freight (optional, simple purchase return only):
        // - company: freight_paid=true + freight_source_account_id → debit cash/bank
        // - vendor:  freight_paid=true + no source → audit only (no cash)
        // - split: freight_company_share debited from bank; vendor share no cash
        const freightAmount = allowTxnReturnFreight
          ? toNumber((transactionData as any).freight_amount)
          : 0;
        const freightPaid = allowTxnReturnFreight
          ? (transactionData as any).freight_paid === true
          : false;
        const freightSourceAccountId =
          allowTxnReturnFreight && freightAmount > 0 && freightPaid
            ? ((transactionData as any).freight_source_account_id || null)
            : null;
        // Cash debit = company share when provided (split), else full amount when company pays
        const rawCompanyShare = (transactionData as any).freight_company_share;
        const freightCompanyShare =
          rawCompanyShare !== undefined && rawCompanyShare !== null && rawCompanyShare !== ''
            ? toNumber(rawCompanyShare)
            : freightPaid && freightSourceAccountId
              ? freightAmount
              : 0;
        // Strip non-column field before insert
        const { freight_company_share: _fcs, ...transactionDataForInsert } =
          transactionData as any;

        // Cash debit = company share (split or full). Persist that amount when company pays
        // from bank so TB / cash-book freight matches cash out — not the vendor share.
        // Full return-freight total (incl. vendor share) stays in description notes.
        const freightCashDebitPreview =
          freightAmount > 0 && freightPaid && !!freightSourceAccountId
            ? Math.max(0, freightCompanyShare)
            : 0;
        const isFreightSplit =
          freightCashDebitPreview > 0.005 &&
          freightAmount - freightCashDebitPreview > 0.005;
        const persistedFreightAmount = isFreightSplit
          ? freightCashDebitPreview
          : freightAmount;

        // Process transaction data
        const processedTransaction = await insertWithDefaults('transactions', {
          ...transactionDataForInsert,
          type: isDispatchVendorLeg ? 'dispatch_purchase_return' : 'purchase_return',
          paid_amount: transactionData.paid_amount || '0.00',
          freight_amount: persistedFreightAmount.toFixed(2),
          freight_paid: freightAmount > 0 ? freightPaid : false,
          freight_source_account_id: freightSourceAccountId,
          company_id: returnCompanyId,
        });

        // Auto-calculate remaining_payment (goods only — freight is separate)
        const totalAmount = parseFloat(processedTransaction.total_amount?.toString() || '0');
        const paidAmount = parseFloat(processedTransaction.paid_amount?.toString() || '0');
        processedTransaction.remaining_payment = (totalAmount - paidAmount).toFixed(2);

        // Destination account: money received for goods return
        const currentDestBalance = parseFloat(destinationAccount.balance.toString());
        let newDestBalance = currentDestBalance + paidAmount;

        let freightAccountOpening = 0;
        let freightAccountClosing = 0;
        const freightCashDebit = freightCashDebitPreview;
        const freightCashMoved = freightCashDebit > 0.005;

        if (freightCashMoved) {
          if (freightSourceAccountId === transactionData.destination_account_id) {
            // Same account: net goods in − company freight share out
            newDestBalance = currentDestBalance + paidAmount - freightCashDebit;
            if (newDestBalance < 0) {
              throw new Error(
                `Insufficient balance to pay return freight of ${freightCashDebit.toFixed(2)}. ` +
                  `Account balance ${currentDestBalance.toFixed(2)} + return received ${paidAmount.toFixed(2)} ` +
                  `is not enough after freight.`
              );
            }
            freightAccountOpening = currentDestBalance;
            freightAccountClosing = newDestBalance;
          } else {
            const [freightAccount] = await tx
              .select({ id: accounts.id, name: accounts.name, balance: accounts.balance })
              .from(accounts)
              .where(eq(accounts.id, freightSourceAccountId));

            if (!freightAccount) {
              throw new Error('Freight source account not found');
            }

            freightAccountOpening = parseFloat(freightAccount.balance.toString());
            freightAccountClosing = freightAccountOpening - freightCashDebit;
            if (freightAccountClosing < 0) {
              throw new Error(
                `Insufficient balance to pay return freight of ${freightCashDebit.toFixed(2)} ` +
                  `from "${freightAccount.name}". Available balance: ${freightAccountOpening.toFixed(2)}.`
              );
            }
          }
        }

        // Opening/closing on primary cash movement
        if (paidAmount !== 0 || (freightCashMoved && freightSourceAccountId === transactionData.destination_account_id)) {
          processedTransaction.opening_balance = currentDestBalance.toString();
          processedTransaction.closing_balance = newDestBalance.toString();
        } else if (freightCashMoved) {
          processedTransaction.opening_balance = freightAccountOpening.toString();
          processedTransaction.closing_balance = freightAccountClosing.toString();
        } else {
          processedTransaction.opening_balance = currentDestBalance.toString();
          processedTransaction.closing_balance = newDestBalance.toString();
        }

        // Create the transaction
        const [newTransaction] = await tx
          .insert(transactions)
          .values(processedTransaction)
          .returning();

        // Auto-generate purchase return invoice number (PR_0000001, ...)
        const purchaseReturnInvoiceNumber =
          processedTransaction.purchase_invoice_number?.trim();
        let finalPurchaseReturnInvoiceNumber = purchaseReturnInvoiceNumber;

        if (!purchaseReturnInvoiceNumber || purchaseReturnInvoiceNumber === '') {
          const allPurchaseReturns = await tx
            .select({ purchase_invoice_number: transactions.purchase_invoice_number })
            .from(transactions)
            .where(
              and(
                or(
                  eq(transactions.type, 'purchase_return'),
                  eq(transactions.type, 'dispatch_purchase_return')
                ),
                sql`${transactions.purchase_invoice_number} IS NOT NULL`,
                sql`${transactions.purchase_invoice_number} != ''`
              )
            );

          let maxNumber = 0;
          for (const row of allPurchaseReturns) {
            if (row.purchase_invoice_number) {
              const match = row.purchase_invoice_number.match(/^PR_(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) maxNumber = num;
              }
            }
          }

          finalPurchaseReturnInvoiceNumber = `PR_${(maxNumber + 1)
            .toString()
            .padStart(7, '0')}`;

          await tx
            .update(transactions)
            .set({
              purchase_invoice_number: finalPurchaseReturnInvoiceNumber,
              updated_at: sql`now()`,
            })
            .where(eq(transactions.id, newTransaction.id));

          newTransaction.purchase_invoice_number = finalPurchaseReturnInvoiceNumber;
        }

        // Process each return item
        let accountPayableId: string | null = null;
        const productJunctions = [];
        const notesParts: string[] = [];
        let totalProfitLoss = 0; // Track total profit/loss for transaction
        /** Unpaid inbound (vendor) freight share on returned qty — company loss; AP stays payable. */
        let inboundFreightLoss = 0;

        for (const returnItem of returns) {
          // Get batch details
          const [batch] = await tx
            .select()
            .from(batchInventory)
            .where(eq(batchInventory.id, returnItem.batch_id));

          if (!batch) {
            throw new Error(`Batch with ID ${returnItem.batch_id} not found`);
          }

          // Validate return quantity
          const availableQty = parseFloat(batch.available_quantity.toString());
          const returnQty = parseFloat(returnItem.quantity);

          if (returnQty > availableQty) {
            throw new Error(`Return quantity (${returnQty}) cannot exceed available quantity (${availableQty}) for batch ${batch.batch_number}`);
          }

          // Calculate profit/loss for this return item
          // profit_loss = (return_price_per_unit - purchase_price_per_unit) * quantity
          // Negative value = loss, Positive value = profit
          const returnPricePerUnit = parseFloat(returnItem.price_per_unit);
          const purchasePricePerUnit = parseFloat(batch.purchase_price_per_unit.toString());
          const itemProfitLoss = (returnPricePerUnit - purchasePricePerUnit) * returnQty;
          totalProfitLoss += itemProfitLoss;

          // Get original purchase transaction (AP + inbound freight for company-loss recognition)
          // Unpaid vendor inbound freight stays on AP; company bears it as P/L loss on return.
          const [purchaseTransaction] = await tx
            .select({
              account_payable_id: transactions.account_payable_id,
              freight_amount: transactions.freight_amount,
              freight_paid: transactions.freight_paid,
            })
            .from(transactions)
            .where(eq(transactions.id, batch.transaction_id));

          if (!purchaseTransaction) {
            throw new Error(`Original purchase transaction not found for batch ${batch.batch_number}`);
          }

          // Use the first account_payable_id found (all batches should be from same vendor for a return)
          if (!accountPayableId) {
            accountPayableId = purchaseTransaction.account_payable_id;
          } else if (accountPayableId !== purchaseTransaction.account_payable_id) {
            throw new Error('All batches must be from the same vendor for a single return transaction');
          }

          // Vendor freight still due on AP → company loss for returned qty (do not clear AP)
          // Only for simple purchase return (not dispatch vendor leg)
          if (allowTxnReturnFreight) {
            const purchaseFreightAmt = toNumber(purchaseTransaction.freight_amount);
            const purchaseFreightUnpaid =
              purchaseFreightAmt > 0 && purchaseTransaction.freight_paid !== true;
            if (purchaseFreightUnpaid) {
              const [qtyRow] = await tx
                .select({
                  total_qty: sql<number>`COALESCE(SUM(${batchInventory.original_quantity}::numeric), 0)`,
                })
                .from(batchInventory)
                .where(eq(batchInventory.transaction_id, batch.transaction_id));
              const purchaseQty = Number(qtyRow?.total_qty) || 0;
              if (purchaseQty > 0) {
                inboundFreightLoss += purchaseFreightAmt * (returnQty / purchaseQty);
              }
            }
          }

          // Get product details
          const [product] = await tx
            .select()
            .from(productsInventory)
            .where(eq(productsInventory.id, batch.product_id));

          if (!product) {
            throw new Error(`Product with ID ${batch.product_id} not found`);
          }

          // Warehouse product qty before reduce (for junction audit only)
          const currentProductQty = parseFloat(product.quantity.toString());

          // Reduce batch quantity (also recalculates warehouse product qty safely)
          await batchInventoryService.reduceBatchQuantity(returnItem.batch_id, returnQty, tx);

          const [productAfter] = await tx
            .select({ quantity: productsInventory.quantity })
            .from(productsInventory)
            .where(eq(productsInventory.id, batch.product_id));
          const newProductQty = parseFloat(productAfter?.quantity?.toString() || '0');

          // Create product junction
          // Include company info for any type of purchase return that involves a product
          const junctionData = {
            transaction_id: newTransaction.id,
            product_id: batch.product_id,
            quantity: (-returnQty).toString(), // Negative for return
            quantity_before: currentProductQty.toFixed(2),
            quantity_after: newProductQty.toFixed(2),
            unit: product.unit || null,
            per_unit_rate: returnItem.price_per_unit,
            unit_price: returnItem.price_per_unit,
            total_amount: returnItem.total_amount,
            batch_id: returnItem.batch_id,
            notes: returnItem.discount || returnItem.discount_per_unit ? 
              `Discount: ${returnItem.discount || '0'}, Per Unit: ${returnItem.discount_per_unit || '0'}` : null,
            type: isDispatchVendorLeg ? 'dispatch_purchase_return' : 'purchase_return',
            discount: returnItem.discount || null,
            discount_per_unit: returnItem.discount_per_unit || null,
            company_id: product.company_id || null,
          };

          const processedJunction = await insertWithDefaults('transaction_product_junction', junctionData);
          const [newJunction] = await tx
            .insert(transactionProductJunction)
            .values(processedJunction)
            .returning();

          productJunctions.push(newJunction);

          // Build notes part for this product
          const productNote = `Purchase return of ${product.name} | ${returnQty} | ${returnItem.price_per_unit}/unit | ${returnItem.total_amount}`;
          notesParts.push(productNote);
        }

        // Update transaction with account_payable_id and concatenated notes
        // (freight loss notes appended after profit_loss calc below)
        let finalNote = notesParts.join('\n');
        if (transactionData.description) {
          finalNote = `${finalNote}\n${transactionData.description}`;
        }

        await tx
          .update(transactions)
          .set({
            account_payable_id: accountPayableId,
            description: finalNote,
            updated_at: sql`now()`,
          })
          .where(eq(transactions.id, newTransaction.id));

        // Update account payable balance (goods return only — inbound purchase freight stays payable)
        if (accountPayableId) {
          const [accountPayable] = await tx
            .select()
            .from(accountPayables)
            .where(eq(accountPayables.id, accountPayableId));

          if (accountPayable) {
            const currentBalance = parseFloat(accountPayable.balance.toString());
            const returnAmount = parseFloat(processedTransaction.remaining_payment?.toString() || '0');
            const newBalance = currentBalance - returnAmount; // Reduce balance (we owe less for goods)

            await tx
              .update(accountPayables)
              .set({
                balance: newBalance.toFixed(2),
                updated_at: sql`now()`,
              })
              .where(eq(accountPayables.id, accountPayableId));

            if (returnAmount !== 0) {
              const retDest = (processedTransaction as any).stock_destination;
              const retAr = processedTransaction.account_receivable_id;
              if (retDest === 'client' && retAr) {
                await adjustApDestinationBalance({
                  accountPayableId,
                  destination: 'site',
                  accountReceivableId: String(retAr),
                  delta: -returnAmount,
                  tx,
                });
              } else {
                await adjustApDestinationBalance({
                  accountPayableId,
                  destination: 'warehouse',
                  delta: -returnAmount,
                  tx,
                });
              }
            }
          }
        }

        // Update destination account balance (money received = paid_amount; may net freight if same account)
        await tx
          .update(accounts)
          .set({
            balance: newDestBalance.toFixed(2),
            updated_at: sql`now()`,
          })
          .where(eq(accounts.id, transactionData.destination_account_id));

        // Debit separate freight source account when company pays return freight
        if (
          freightCashMoved &&
          freightSourceAccountId &&
          freightSourceAccountId !== transactionData.destination_account_id
        ) {
          await tx
            .update(accounts)
            .set({
              balance: freightAccountClosing.toFixed(2),
              updated_at: sql`now()`,
            })
            .where(eq(accounts.id, freightSourceAccountId));
        }

        // Company losses on simple purchase return:
        // 1) Return freight company share (full or split cash out)
        // 2) Unpaid inbound vendor freight on returned stock (still due on AP; company bears P/L)
        const returnFreightLoss =
          allowTxnReturnFreight && freightCashMoved ? freightCashDebit : 0;
        const combinedProfitLoss =
          totalProfitLoss - returnFreightLoss - inboundFreightLoss;

        const lossNotes: string[] = [];
        if (returnFreightLoss > 0.005) {
          const vendorShareNote =
            freightAmount - returnFreightLoss > 0.005
              ? ` (of ${freightAmount.toFixed(2)} total; vendor share ${(freightAmount - returnFreightLoss).toFixed(2)})`
              : '';
          lossNotes.push(
            `Return freight loss (company paid): ${returnFreightLoss.toFixed(2)}${vendorShareNote}`
          );
        }
        if (inboundFreightLoss > 0.005) {
          lossNotes.push(
            `Inbound freight loss (still payable to vendor): ${inboundFreightLoss.toFixed(2)}`
          );
        }
        if (lossNotes.length > 0) {
          finalNote = `${finalNote}\n${lossNotes.join('\n')}`;
        }

        if (combinedProfitLoss !== 0 || lossNotes.length > 0) {
          await tx
            .update(transactions)
            .set({
              profit_loss: combinedProfitLoss.toFixed(2),
              description: finalNote,
              updated_at: sql`now()`,
            })
            .where(eq(transactions.id, newTransaction.id));
        }

        // Get updated transaction
        const [updatedTransaction] = await tx
          .select()
          .from(transactions)
          .where(eq(transactions.id, newTransaction.id));

        return {
          ...updatedTransaction,
          productJunctions,
        } as Transaction;
      } catch (error) {
        console.error('Error in createPurchaseReturnTransaction service:', error);
        throw error;
      }
    };

    if (existingTx) {
      return execute(existingTx);
    }
    return await db.transaction(execute);
  },

  // Create sale return transaction (inverse of purchase return).
  // Dispatch return reuses this with stock_destination=client — goods/AR only there;
  // return freight on the SR row is simple (warehouse) sale return only.
  async createSaleReturnTransaction(
    transactionData: InsertTransaction,
    returns: Array<{
      batch_id: string;
      quantity: string;
      price_per_unit: string;
      total_amount: string;
      discount?: string;
      discount_per_unit?: string;
      transaction_id: string;
    }>,
    existingTx?: any
  ): Promise<Transaction> {
    const { batchInventoryService } = await import('./batchInventoryService');

    // Dispatch orchestrator always sets stock_destination=client — block SR-row freight there.
    const isDispatchSaleReturnLeg =
      (transactionData as any).stock_destination === 'client';
    const allowTxnReturnFreight = !isDispatchSaleReturnLeg;

    const execute = async (tx: any) => {
      try {
        // Validate required fields
        if (!transactionData.source_account_id) {
          throw new Error('Source account is required for sale return');
        }

        if (!transactionData.account_receivable_id) {
          throw new Error('Account receivable (customer) is required for sale return');
        }

        if (!returns || returns.length === 0) {
          throw new Error('At least one product return is required');
        }

        // Company scope: same company as the original sale (ledger / AR company bucket)
        let returnCompanyId =
          typeof (transactionData as any).company_id === 'string'
            ? (transactionData as any).company_id.trim()
            : '';
        if (!returnCompanyId && returns[0]?.transaction_id) {
          const [origSale] = await tx
            .select({ company_id: transactions.company_id })
            .from(transactions)
            .where(eq(transactions.id, returns[0].transaction_id))
            .limit(1);
          if (origSale?.company_id) {
            returnCompanyId = String(origSale.company_id).trim();
          }
        }
        if (!returnCompanyId && returns[0]?.batch_id) {
          const [batchRow] = await tx
            .select({ product_id: batchInventory.product_id })
            .from(batchInventory)
            .where(eq(batchInventory.id, returns[0].batch_id))
            .limit(1);
          if (batchRow?.product_id) {
            const [prod] = await tx
              .select({ company_id: productsInventory.company_id })
              .from(productsInventory)
              .where(eq(productsInventory.id, batchRow.product_id))
              .limit(1);
            if (prod?.company_id) {
              returnCompanyId = String(prod.company_id).trim();
            }
          }
        }
        if (!returnCompanyId) {
          throw new Error(
            'Company is required for sale returns (set on original sale or return payload)'
          );
        }

        // Get source account (where refund is paid from)
        const [sourceAccount] = await tx
          .select()
          .from(accounts)
          .where(eq(accounts.id, transactionData.source_account_id));

        if (!sourceAccount) {
          throw new Error('Source account not found');
        }

        // Return freight (optional, simple sale return only — NOT dispatch):
        // - company: freight_paid=true + freight_source_account_id → debit cash/bank + P/L loss
        // - client:  freight_paid=true + no source → audit only (no cash)
        // - split: freight_company_share debited from bank; client share no cash
        const freightAmount = allowTxnReturnFreight
          ? toNumber((transactionData as any).freight_amount)
          : 0;
        const freightPaid = allowTxnReturnFreight
          ? (transactionData as any).freight_paid === true
          : false;
        const freightSourceAccountId =
          allowTxnReturnFreight && freightAmount > 0 && freightPaid
            ? ((transactionData as any).freight_source_account_id || null)
            : null;
        const rawCompanyShare = (transactionData as any).freight_company_share;
        const freightCompanyShare =
          rawCompanyShare !== undefined && rawCompanyShare !== null && rawCompanyShare !== ''
            ? toNumber(rawCompanyShare)
            : freightPaid && freightSourceAccountId
              ? freightAmount
              : 0;
        const { freight_company_share: _fcs, ...transactionDataForInsert } =
          transactionData as any;

        const freightCashDebitPreview =
          freightAmount > 0 && freightPaid && !!freightSourceAccountId
            ? Math.max(0, freightCompanyShare)
            : 0;
        const isFreightSplit =
          freightCashDebitPreview > 0.005 &&
          freightAmount - freightCashDebitPreview > 0.005;
        const persistedFreightAmount = isFreightSplit
          ? freightCashDebitPreview
          : freightAmount;

        // Process transaction data
        const processedTransaction = await insertWithDefaults('transactions', {
          ...transactionDataForInsert,
          type: isDispatchSaleReturnLeg ? 'dispatch_sale_return' : 'sale_return',
          paid_amount: transactionData.paid_amount || '0.00',
          freight_amount: allowTxnReturnFreight
            ? persistedFreightAmount.toFixed(2)
            : '0.00',
          freight_paid: allowTxnReturnFreight && freightAmount > 0 ? freightPaid : false,
          freight_source_account_id: allowTxnReturnFreight
            ? freightSourceAccountId
            : null,
          company_id: returnCompanyId,
        });

        // Auto-calculate remaining_payment (goods only — freight is separate)
        const totalAmount = parseFloat(processedTransaction.total_amount?.toString() || '0');
        const paidAmount = parseFloat(processedTransaction.paid_amount?.toString() || '0');
        processedTransaction.remaining_payment = (totalAmount - paidAmount).toFixed(2);

        const currentSourceBalance = parseFloat(sourceAccount.balance.toString());
        let newSourceBalance = currentSourceBalance - paidAmount;

        let freightAccountOpening = 0;
        let freightAccountClosing = 0;
        const freightCashDebit = freightCashDebitPreview;
        const freightCashMoved = freightCashDebit > 0.005;

        if (freightCashMoved) {
          if (freightSourceAccountId === transactionData.source_account_id) {
            // Same account: refund out + company freight share out
            newSourceBalance = currentSourceBalance - paidAmount - freightCashDebit;
            if (newSourceBalance < 0) {
              throw new Error(
                `Insufficient balance to pay refund and return freight of ${freightCashDebit.toFixed(2)}. ` +
                  `Account balance ${currentSourceBalance.toFixed(2)} is not enough after refund ${paidAmount.toFixed(2)}.`
              );
            }
            freightAccountOpening = currentSourceBalance;
            freightAccountClosing = newSourceBalance;
          } else {
            const [freightAccount] = await tx
              .select({ id: accounts.id, name: accounts.name, balance: accounts.balance })
              .from(accounts)
              .where(eq(accounts.id, freightSourceAccountId));

            if (!freightAccount) {
              throw new Error('Freight source account not found');
            }

            freightAccountOpening = parseFloat(freightAccount.balance.toString());
            freightAccountClosing = freightAccountOpening - freightCashDebit;
            if (freightAccountClosing < 0) {
              throw new Error(
                `Insufficient balance to pay return freight of ${freightCashDebit.toFixed(2)} ` +
                  `from "${freightAccount.name}". Available balance: ${freightAccountOpening.toFixed(2)}.`
              );
            }
          }
        } else if (newSourceBalance < 0) {
          throw new Error(
            `Insufficient balance in source account. Available: ${currentSourceBalance}, Required: ${paidAmount}`
          );
        }

        // Opening/closing on primary cash movement
        if (
          paidAmount !== 0 ||
          (freightCashMoved && freightSourceAccountId === transactionData.source_account_id)
        ) {
          processedTransaction.opening_balance = currentSourceBalance.toString();
          processedTransaction.closing_balance = newSourceBalance.toString();
        } else if (freightCashMoved) {
          processedTransaction.opening_balance = freightAccountOpening.toString();
          processedTransaction.closing_balance = freightAccountClosing.toString();
        } else {
          processedTransaction.opening_balance = currentSourceBalance.toString();
          processedTransaction.closing_balance = newSourceBalance.toString();
        }

        // Create the transaction
        const [newTransaction] = await tx
          .insert(transactions)
          .values(processedTransaction)
          .returning();

        // Auto-generate sale return invoice number if not provided
        const saleReturnInvoiceNumber = processedTransaction.sale_invoice_number?.trim();
        let finalSaleReturnInvoiceNumber = saleReturnInvoiceNumber;

        if (!saleReturnInvoiceNumber || saleReturnInvoiceNumber === '') {
          // Find all sale_return transactions with sale_invoice_number to get the maximum number
          const allSaleReturns = await tx
            .select({ sale_invoice_number: transactions.sale_invoice_number })
            .from(transactions)
            .where(
              and(
                or(
                  eq(transactions.type, 'sale_return'),
                  eq(transactions.type, 'dispatch_sale_return')
                ),
                sql`${transactions.sale_invoice_number} IS NOT NULL`
              )
            );

          let maxNumber = 0;
          for (const saleReturn of allSaleReturns) {
            if (saleReturn.sale_invoice_number) {
              // Match pattern SR_ followed by digits (e.g., SR_0000001)
              const match = saleReturn.sale_invoice_number.match(/^SR_(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) {
                  maxNumber = num;
                }
              }
            }
          }

          const nextNumber = maxNumber + 1;
          finalSaleReturnInvoiceNumber = `SR_${nextNumber.toString().padStart(7, '0')}`;

          // Update transaction with generated sale return invoice number
          await tx
            .update(transactions)
            .set({
              sale_invoice_number: finalSaleReturnInvoiceNumber,
              updated_at: sql`now()`
            })
            .where(eq(transactions.id, newTransaction.id));
          
          newTransaction.sale_invoice_number = finalSaleReturnInvoiceNumber;
        }

        // Process each return item
        const productJunctions = [];
        const notesParts: string[] = [];
        let totalProfitLoss = 0; // Track total profit/loss for transaction

        for (const returnItem of returns) {
          // Get batch details
          const [batch] = await tx
            .select()
            .from(batchInventory)
            .where(eq(batchInventory.id, returnItem.batch_id));

          if (!batch) {
            throw new Error(`Batch with ID ${returnItem.batch_id} not found`);
          }

          // Validate return quantity - check against what was sold
          const returnQty = parseFloat(returnItem.quantity);
          
          // Get the original sale transaction to validate quantity
          const [saleJunction] = await tx
            .select()
            .from(transactionProductSaleJunction)
            .where(
              and(
                eq(transactionProductSaleJunction.batch_id, returnItem.batch_id),
                eq(transactionProductSaleJunction.transaction_id, returnItem.transaction_id)
              )
            );

          if (!saleJunction) {
            throw new Error(`Sale junction not found for batch ${batch.batch_number} in transaction ${returnItem.transaction_id}`);
          }

          const soldQty = parseFloat(saleJunction.quantity.toString());
          
          if (returnQty > soldQty) {
            throw new Error(`Return quantity (${returnQty}) cannot exceed sold quantity (${soldQty}) for batch ${batch.batch_number}`);
          }

          // Calculate profit/loss for this return item
          // profit_loss = (cost_basis − return_price) × qty
          // Dispatch return: goods-only (matches dispatch_sale). Plain sale_return: landed.
          const returnPricePerUnit = parseFloat(returnItem.price_per_unit);
          const goodsCost = parseFloat(batch.purchase_price_per_unit.toString());
          const freightPerUnit =
            parseFloat(String((batch as any).freight_per_unit ?? 0)) || 0;
          const costBasis = isDispatchSaleReturnLeg
            ? goodsCost
            : goodsCost + freightPerUnit;
          const itemProfitLoss = (costBasis - returnPricePerUnit) * returnQty;
          totalProfitLoss += itemProfitLoss;

          // Get product details
          const [product] = await tx
            .select()
            .from(productsInventory)
            .where(eq(productsInventory.id, batch.product_id));

          if (!product) {
            throw new Error(`Product with ID ${batch.product_id} not found`);
          }

          // Get current product quantity (warehouse on-hand only)
          const currentProductQty = parseFloat(product.quantity.toString());

          // Get current batch available quantity
          const currentBatchQty = parseFloat(batch.available_quantity.toString());
          const newBatchQty = currentBatchQty + returnQty; // INCREASE for sale return

          // Increase batch quantity (items coming back)
          await batchInventoryService.increaseBatchQuantity(returnItem.batch_id, returnQty, tx);

          // Client-dispatch sold stock lives at_client. A normal sale return means
          // goods came back to the company — move returned qty to warehouse so
          // products_inventory.quantity (warehouse sum) updates. Warehouse batches
          // are a no-op inside moveBatchQuantityToWarehouse.
          const batchLocation = (batch as any).location || 'warehouse';
          if (batchLocation === 'at_client') {
            await batchInventoryService.moveBatchQuantityToWarehouse(
              returnItem.batch_id,
              returnQty,
              tx
            );
          }

          const [productAfterReturn] = await tx
            .select({ quantity: productsInventory.quantity })
            .from(productsInventory)
            .where(eq(productsInventory.id, batch.product_id));
          const newProductQty = parseFloat(
            productAfterReturn?.quantity?.toString() || String(currentProductQty + returnQty)
          );

          // Create product junction with POSITIVE quantity (showing addition back to inventory)
          const junctionData = {
            transaction_id: newTransaction.id,
            product_id: batch.product_id,
            quantity: returnQty.toString(), // POSITIVE for sale return
            quantity_before: currentProductQty.toFixed(2),
            quantity_after: newProductQty.toFixed(2),
            unit: product.unit || null,
            per_unit_rate: returnItem.price_per_unit,
            unit_price: returnItem.price_per_unit,
            total_amount: returnItem.total_amount,
            batch_id: returnItem.batch_id,
            notes: returnItem.discount || returnItem.discount_per_unit ? 
              `Discount: ${returnItem.discount || '0'}, Per Unit: ${returnItem.discount_per_unit || '0'}` : null,
            type: isDispatchSaleReturnLeg ? 'dispatch_sale_return' : 'sale_return',
            discount: returnItem.discount || null,
            discount_per_unit: returnItem.discount_per_unit || null,
            company_id: product.company_id || null,
          };

          const processedJunction = await insertWithDefaults('transaction_product_junction', junctionData);
          const [newJunction] = await tx
            .insert(transactionProductJunction)
            .values(processedJunction)
            .returning();

          productJunctions.push(newJunction);

          // Create transaction_product_sale_junction record for sale return
          const saleReturnJunctionData: InsertTransactionProductSaleJunction = {
            transaction_id: newTransaction.id,
            product_id: batch.product_id,
            batch_id: returnItem.batch_id,
            quantity: returnQty.toFixed(2),
            q_before: currentBatchQty.toFixed(2),
            q_after: newBatchQty.toFixed(2),
            purchase_price: costBasis.toFixed(2),
            sale_price: returnPricePerUnit.toFixed(2), // Return price (what we're refunding)
            profit_loss: itemProfitLoss.toFixed(2), // Can be negative
            type: isDispatchSaleReturnLeg ? 'dispatch_sale_return' : 'sale_return',
            transaction_product_id: newJunction.id,
          };

          const processedSaleReturnJunction = await insertWithDefaults('transaction_product_sale_junction', saleReturnJunctionData);
          await tx
            .insert(transactionProductSaleJunction)
            .values(processedSaleReturnJunction);

          // Build notes part for this product
          const productNote = `Sale return of ${product.name} | ${returnQty} | ${returnItem.price_per_unit}/unit | ${returnItem.total_amount}`;
          notesParts.push(productNote);
        }

        // Update transaction with concatenated notes
        const baseNote = notesParts.join('\n');
        let finalNote = transactionData.description
          ? `${baseNote}\n${transactionData.description}`
          : baseNote;

        await tx
          .update(transactions)
          .set({
            description: finalNote,
            updated_at: sql`now()`,
          })
          .where(eq(transactions.id, newTransaction.id));

        // Update account receivable balance (reduce what customer owes)
        if (processedTransaction.account_receivable_id) {
          const [accountReceivable] = await tx
            .select()
            .from(accountReceivables)
            .where(eq(accountReceivables.id, processedTransaction.account_receivable_id));

          if (accountReceivable) {
            const currentBalance = parseFloat(accountReceivable.balance.toString());
            const returnAmount = parseFloat(processedTransaction.remaining_payment?.toString() || '0');
            const newBalance = currentBalance - returnAmount; // Reduce balance (customer owes less)

            await tx
              .update(accountReceivables)
              .set({
                balance: newBalance.toFixed(2),
                updated_at: sql`now()`,
              })
              .where(eq(accountReceivables.id, processedTransaction.account_receivable_id));

            if (returnAmount !== 0) {
              await adjustArCompanyBalance({
                accountReceivableId: processedTransaction.account_receivable_id,
                companyId: returnCompanyId,
                delta: -returnAmount,
                tx,
              });
            }
          }
        }

        // Update source account balance (refund out; may net freight if same account)
        await tx
          .update(accounts)
          .set({
            balance: newSourceBalance.toFixed(2),
            updated_at: sql`now()`,
          })
          .where(eq(accounts.id, transactionData.source_account_id));

        // Debit separate freight source when company pays return freight (simple SR only)
        if (
          freightCashMoved &&
          freightSourceAccountId &&
          freightSourceAccountId !== transactionData.source_account_id
        ) {
          await tx
            .update(accounts)
            .set({
              balance: freightAccountClosing.toFixed(2),
              updated_at: sql`now()`,
            })
            .where(eq(accounts.id, freightSourceAccountId));
        }

        // Company loss: return freight company share (simple sale return only)
        const returnFreightLoss =
          allowTxnReturnFreight && freightCashMoved ? freightCashDebit : 0;
        const combinedProfitLoss = totalProfitLoss - returnFreightLoss;

        if (returnFreightLoss > 0.005) {
          const clientShareNote =
            freightAmount - returnFreightLoss > 0.005
              ? ` (of ${freightAmount.toFixed(2)} total; client share ${(freightAmount - returnFreightLoss).toFixed(2)})`
              : '';
          finalNote = `${finalNote}\nReturn freight loss (company paid): ${returnFreightLoss.toFixed(2)}${clientShareNote}`;
        }

        if (combinedProfitLoss !== 0 || returnFreightLoss > 0.005) {
          await tx
            .update(transactions)
            .set({
              profit_loss: combinedProfitLoss.toFixed(2),
              description: finalNote,
              updated_at: sql`now()`,
            })
            .where(eq(transactions.id, newTransaction.id));
        }

        // Get updated transaction
        const [updatedTransaction] = await tx
          .select()
          .from(transactions)
          .where(eq(transactions.id, newTransaction.id));

        return {
          ...updatedTransaction,
          productJunctions,
        } as Transaction;
      } catch (error) {
        console.error('Error in createSaleReturnTransaction service:', error);
        throw error;
      }
    };

    if (existingTx) {
      return execute(existingTx);
    }
    return await db.transaction(execute);
  },

  /**
   * Client-dispatch return orchestrator:
   * sold → vendor: sale return FIRST → move → purchase return → freight settlements.
   *
   * Isolation contract — do not break when editing simple purchase/sale returns:
   * - Freight lives only on outbound_freight / return_freight settlement legs here.
   * - createPurchaseReturnTransaction is called with stock_destination=client
   *   (blocks PR-row return freight; inbound purchase freight is never cleared there).
   * - createSaleReturnTransaction is called with stock_destination=client
   *   (blocks SR-row return freight; dispatch freight stays on settlement legs).
   */
  async createClientDispatchReturn(payload: {
    account_receivable_id: string;
    date: string;
    destination: 'warehouse' | 'vendor' | 'warehouse_then_vendor';
    description?: string | null;
    user_id?: string | null;
    mode_of_payment?: string | null;
    /** @deprecated legacy single freight — ignored when outbound_freight/return_freight present */
    freight_amount?: string | number | null;
    freight_paid?: boolean | null;
    freight_source_account_id?: string | null;
    absorb_freight_as_loss?: boolean | null;
    /** Dispute splits for original outbound freight (sold→vendor) */
    outbound_freight?: {
      amount: string | number;
      company: string | number;
      client: string | number;
      vendor: string | number;
      company_pay?: 'bank' | 'ap' | null;
      source_account_id?: string | null;
    } | null;
    /** Dispute splits for return-trip freight */
    return_freight?: {
      amount: string | number;
      company: string | number;
      client: string | number;
      vendor: string | number;
      company_pay?: 'bank' | 'ap' | null;
      source_account_id?: string | null;
    } | null;
    consign_items?: Array<{ batch_id: string; quantity?: string }>;
    sale_return?: {
      source_account_id: string;
      paid_amount?: string;
      total_amount: string;
      mode_of_payment?: string | null;
      description?: string | null;
      returns: Array<{
        batch_id: string;
        quantity: string;
        price_per_unit: string;
        total_amount: string;
        discount?: string;
        discount_per_unit?: string;
        transaction_id: string;
      }>;
    };
    purchase_return?: {
      destination_account_id: string;
      paid_amount?: string;
      total_amount: string;
      mode_of_payment?: string | null;
      description?: string | null;
      returns: Array<{
        batch_id: string;
        quantity: string;
        price_per_unit: string;
        total_amount: string;
        discount?: string;
        discount_per_unit?: string;
      }>;
    };
  }) {
    const { batchInventoryService } = await import('./batchInventoryService');

    const destination = payload.destination;
    const hasSaleReturns = !!(payload.sale_return?.returns && payload.sale_return.returns.length > 0);
    const hasPurchaseReturns = !!(
      payload.purchase_return?.returns && payload.purchase_return.returns.length > 0
    );
    const consignItems = payload.consign_items || [];

    if (!payload.account_receivable_id) {
      throw new Error('Client (account receivable) is required');
    }
    if (!hasSaleReturns && consignItems.length === 0 && !hasPurchaseReturns) {
      throw new Error('Select at least one sold or consign return line');
    }
    if ((destination === 'vendor' || destination === 'warehouse_then_vendor') && !hasPurchaseReturns) {
      throw new Error('Vendor return lines are required when returning stock to vendor');
    }

    return await db.transaction(async (tx) => {
      let saleReturnResult: Transaction | null = null;
      let purchaseReturnResult: Transaction | null = null;
      const movedBatchIds: string[] = [];

      // 1) Sale reverse (reactivates exhausted batches)
      if (hasSaleReturns && payload.sale_return) {
        let dispatchReturnCompanyId =
          typeof (payload.sale_return as any).company_id === 'string'
            ? String((payload.sale_return as any).company_id).trim()
            : typeof (payload as any).company_id === 'string'
              ? String((payload as any).company_id).trim()
              : '';
        if (!dispatchReturnCompanyId && payload.sale_return.returns?.[0]?.transaction_id) {
          const [origSale] = await tx
            .select({ company_id: transactions.company_id })
            .from(transactions)
            .where(eq(transactions.id, payload.sale_return.returns[0].transaction_id))
            .limit(1);
          if (origSale?.company_id) {
            dispatchReturnCompanyId = String(origSale.company_id).trim();
          }
        }

        saleReturnResult = await this.createSaleReturnTransaction(
          {
            type: 'dispatch_sale_return',
            account_receivable_id: payload.account_receivable_id,
            source_account_id: payload.sale_return.source_account_id,
            date: payload.date,
            total_amount: payload.sale_return.total_amount,
            paid_amount: payload.sale_return.paid_amount || '0.00',
            mode_of_payment:
              payload.sale_return.mode_of_payment || payload.mode_of_payment || 'cash',
            description:
              payload.sale_return.description ||
              payload.description ||
              'Client dispatch sale return',
            user_id: payload.user_id || undefined,
            stock_destination: 'client',
            company_id: dispatchReturnCompanyId || undefined,
          } as InsertTransaction,
          payload.sale_return.returns,
          tx
        );
        // Goods P/L same as standalone sale return:
        // (purchase_price − return_price) × qty — already set by createSaleReturnTransaction
        await tx
          .update(transactions)
          .set({
            stock_destination: 'client',
            updated_at: sql`now()`,
          })
          .where(eq(transactions.id, saleReturnResult.id));
        saleReturnResult = { ...saleReturnResult, stock_destination: 'client' } as Transaction;
      }

      // 2) Move only returned quantities to warehouse (leave remainder at client)
      const shouldMoveToWarehouse =
        destination === 'warehouse' ||
        destination === 'vendor' ||
        destination === 'warehouse_then_vendor';

      /** original batch_id → warehouse batch that holds moved qty (for vendor return remap) */
      const warehouseBatchBySource = new Map<string, string>();

      if (shouldMoveToWarehouse) {
        const moveQtyByBatch = new Map<string, number>();
        const addMoveQty = (batchId: string, qty: number) => {
          if (!(qty > 0)) return;
          moveQtyByBatch.set(batchId, (moveQtyByBatch.get(batchId) || 0) + qty);
        };

        for (const item of payload.sale_return?.returns || []) {
          addMoveQty(item.batch_id, parseFloat(String(item.quantity || 0)));
        }
        for (const item of consignItems) {
          addMoveQty(item.batch_id, parseFloat(String(item.quantity || 0)));
        }
        // Vendor-only lines (no sale/consign qty yet) still need stock at warehouse first
        for (const item of payload.purchase_return?.returns || []) {
          if (!moveQtyByBatch.has(item.batch_id)) {
            addMoveQty(item.batch_id, parseFloat(String(item.quantity || 0)));
          }
        }

        for (const [batchId, moveQty] of moveQtyByBatch.entries()) {
          const [batch] = await tx
            .select()
            .from(batchInventory)
            .where(eq(batchInventory.id, batchId));
          if (!batch) {
            throw new Error(`Batch ${batchId} not found`);
          }
          if (
            batch.location === 'at_client' &&
            batch.location_account_receivable_id &&
            batch.location_account_receivable_id !== payload.account_receivable_id
          ) {
            throw new Error(`Batch ${batch.batch_number} is not located at the selected client`);
          }

          const { warehouseBatch } = await batchInventoryService.moveBatchQuantityToWarehouse(
            batchId,
            moveQty,
            tx
          );
          warehouseBatchBySource.set(batchId, warehouseBatch.id);
          if (!movedBatchIds.includes(warehouseBatch.id)) {
            movedBatchIds.push(warehouseBatch.id);
          }
        }
      }

      // 3) Vendor purchase return (stock leaves warehouse / AP credit)
      if (
        (destination === 'vendor' || destination === 'warehouse_then_vendor') &&
        payload.purchase_return
      ) {
        const remappedPurchaseReturns = payload.purchase_return.returns.map((item) => ({
          ...item,
          batch_id: warehouseBatchBySource.get(item.batch_id) || item.batch_id,
        }));

        let dispatchPurchaseReturnCompanyId =
          typeof (payload.purchase_return as any).company_id === 'string'
            ? String((payload.purchase_return as any).company_id).trim()
            : typeof (payload as any).company_id === 'string'
              ? String((payload as any).company_id).trim()
              : '';
        if (!dispatchPurchaseReturnCompanyId && remappedPurchaseReturns[0]?.batch_id) {
          const [batchRow] = await tx
            .select({
              product_id: batchInventory.product_id,
              purchase_transaction_id: batchInventory.transaction_id,
            })
            .from(batchInventory)
            .where(eq(batchInventory.id, remappedPurchaseReturns[0].batch_id))
            .limit(1);
          if (batchRow?.purchase_transaction_id) {
            const [origPurchase] = await tx
              .select({ company_id: transactions.company_id })
              .from(transactions)
              .where(eq(transactions.id, batchRow.purchase_transaction_id))
              .limit(1);
            if (origPurchase?.company_id) {
              dispatchPurchaseReturnCompanyId = String(origPurchase.company_id).trim();
            }
          }
        }

        purchaseReturnResult = await this.createPurchaseReturnTransaction(
          {
            type: 'dispatch_purchase_return',
            destination_account_id: payload.purchase_return.destination_account_id,
            date: payload.date,
            total_amount: payload.purchase_return.total_amount,
            paid_amount: payload.purchase_return.paid_amount || '0.00',
            mode_of_payment:
              payload.purchase_return.mode_of_payment || payload.mode_of_payment || 'cash',
            description:
              payload.purchase_return.description ||
              payload.description ||
              'Client dispatch vendor return',
            user_id: payload.user_id || undefined,
            stock_destination: 'client',
            account_receivable_id: payload.account_receivable_id,
            company_id: dispatchPurchaseReturnCompanyId || undefined,
          } as InsertTransaction,
          remappedPurchaseReturns,
          tx
        );
        await tx
          .update(transactions)
          .set({
            stock_destination: 'client',
            account_receivable_id: payload.account_receivable_id,
            updated_at: sql`now()`,
          })
          .where(eq(transactions.id, purchaseReturnResult.id));
        purchaseReturnResult = {
          ...purchaseReturnResult,
          stock_destination: 'client',
          account_receivable_id: payload.account_receivable_id,
        } as Transaction;
      }

      // Consign-only restock to warehouse: no money legs — still write a list row
      if (
        !saleReturnResult &&
        !purchaseReturnResult &&
        movedBatchIds.length > 0 &&
        destination === 'warehouse'
      ) {
        const processedAudit = await insertWithDefaults('transactions', {
          type: 'dispatch_sale_return',
          account_receivable_id: payload.account_receivable_id,
          date: payload.date,
          total_amount: '0.00',
          paid_amount: '0.00',
          remaining_payment: '0.00',
          stock_destination: 'client',
          mode_of_payment: (payload.mode_of_payment as any) || 'cash',
          description:
            payload.description ||
            `Client dispatch return — restock to warehouse`,
          user_id: payload.user_id || undefined,
          freight_amount: '0.00',
          freight_paid: false,
        });
        const [auditTxn] = await tx
          .insert(transactions)
          .values(processedAudit)
          .returning();

        // Same SR_ invoice sequence as createSaleReturnTransaction
        const allSaleReturns = await tx
          .select({ sale_invoice_number: transactions.sale_invoice_number })
          .from(transactions)
          .where(
            and(
              or(
                eq(transactions.type, 'sale_return'),
                eq(transactions.type, 'dispatch_sale_return')
              ),
              sql`${transactions.sale_invoice_number} IS NOT NULL`
            )
          );
        let maxNumber = 0;
        for (const row of allSaleReturns) {
          const match = row.sale_invoice_number?.match(/^SR_(\d+)$/);
          if (match) {
            const num = parseInt(match[1], 10);
            if (num > maxNumber) maxNumber = num;
          }
        }
        const srNumber = `SR_${(maxNumber + 1).toString().padStart(7, '0')}`;
        await tx
          .update(transactions)
          .set({ sale_invoice_number: srNumber, updated_at: sql`now()` })
          .where(eq(transactions.id, auditTxn.id));
        auditTxn.sale_invoice_number = srNumber;

        saleReturnResult = auditTxn as Transaction;
      }

      // 4) Freight settlements (sold → vendor): new transactions dated return day
      type FreightSplit = {
        amount: number;
        company: number;
        client: number;
        vendor: number;
        company_pay: 'bank' | 'ap';
        source_account_id: string | null;
      };

      const parseFreightSplit = (
        raw: typeof payload.outbound_freight | typeof payload.return_freight,
        label: string,
        kind: 'outbound' | 'return'
      ): FreightSplit | null => {
        if (!raw) return null;
        const amount = toNumber(raw.amount);
        if (!(amount > 0)) return null;
        const company = toNumber(raw.company);
        const client = toNumber(raw.client);
        const vendor = toNumber(raw.vendor);
        const sum = company + client + vendor;
        if (Math.abs(sum - amount) > 0.02) {
          throw new Error(
            `${label}: company+client+vendor (${sum.toFixed(2)}) must equal amount (${amount.toFixed(2)})`
          );
        }
        const company_pay = raw.company_pay === 'ap' ? 'ap' : 'bank';
        const source_account_id =
          (raw.source_account_id as string | null | undefined) || null;
        if (company > 0.00001 && company_pay === 'bank' && !source_account_id) {
          throw new Error(`${label}: select bank/cash account for company share`);
        }
        // Return client/vendor shares = company pays transporter from bank, recovers on AR/AP.
        if (
          kind === 'return' &&
          (client > 0.00001 || vendor > 0.00001) &&
          !source_account_id
        ) {
          throw new Error(
            `${label}: select bank/cash account — client/vendor shares are paid from company account and recovered on AR/AP`
          );
        }
        return { amount, company, client, vendor, company_pay, source_account_id };
      };

      const resolvePurchaseTxForReturn = async (): Promise<{
        account_payable_id: string | null;
        freight_amount: string | number | null;
        freight_paid: boolean | null;
        freight_source_account_id: string | null;
      } | null> => {
        const sampleBatchId =
          payload.purchase_return?.returns?.[0]?.batch_id ||
          payload.sale_return?.returns?.[0]?.batch_id ||
          consignItems[0]?.batch_id;
        if (!sampleBatchId) return null;
        const [batch] = await tx
          .select({ transaction_id: batchInventory.transaction_id })
          .from(batchInventory)
          .where(eq(batchInventory.id, sampleBatchId));
        if (!batch?.transaction_id) return null;
        const [purchaseTxRow] = await tx
          .select({
            account_payable_id: transactions.account_payable_id,
            freight_amount: transactions.freight_amount,
            freight_paid: transactions.freight_paid,
            freight_source_account_id: transactions.freight_source_account_id,
          })
          .from(transactions)
          .where(eq(transactions.id, batch.transaction_id));
        return purchaseTxRow
          ? {
              account_payable_id: purchaseTxRow.account_payable_id || null,
              freight_amount: purchaseTxRow.freight_amount,
              freight_paid: purchaseTxRow.freight_paid,
              freight_source_account_id:
                (purchaseTxRow as any).freight_source_account_id || null,
            }
          : null;
      };

      const resolveVendorApId = async (): Promise<string | null> => {
        let accountPayableId =
          (purchaseReturnResult as any)?.account_payable_id || null;
        if (accountPayableId) return accountPayableId;
        const purchaseTx = await resolvePurchaseTxForReturn();
        return purchaseTx?.account_payable_id || null;
      };

      /** Case 3: purchase freight was client-paid (never on AP/AR remaining). */
      const resolveOriginalClientPaidFreight = async (): Promise<boolean> => {
        const purchaseTx = await resolvePurchaseTxForReturn();
        if (!purchaseTx) return false;
        const amt = toNumber(purchaseTx.freight_amount);
        return (
          amt > 0 &&
          purchaseTx.freight_paid === true &&
          !purchaseTx.freight_source_account_id
        );
      };

      /** Case 2: purchase freight was company-paid from cash/bank (never on AP; billed on AR). */
      const resolveOriginalCompanyPaidFreight = async (): Promise<boolean> => {
        const purchaseTx = await resolvePurchaseTxForReturn();
        if (!purchaseTx) return false;
        const amt = toNumber(purchaseTx.freight_amount);
        return (
          amt > 0 &&
          purchaseTx.freight_paid === true &&
          !!purchaseTx.freight_source_account_id
        );
      };

      const originalClientPaidFreight = await resolveOriginalClientPaidFreight();
      const originalCompanyPaidFreight = await resolveOriginalCompanyPaidFreight();

      const postFreightSettlement = async (
        kind: 'outbound' | 'return',
        split: FreightSplit,
        accountPayableId: string | null
      ): Promise<Transaction> => {
        if (
          !accountPayableId &&
          (kind === 'outbound' ||
            split.vendor > 0.00001 ||
            (split.company > 0.00001 && split.company_pay === 'ap'))
        ) {
          throw new Error(`Cannot post ${kind} freight settlement: vendor (AP) not found`);
        }

        let bankDelta = 0;
        let apDelta = 0;
        let arDelta = 0;
        const companyOnAp =
          split.company > 0.00001 && split.company_pay === 'ap';
        // Case 2 outbound: purchase already paid full freight from company — do not cash out again.
        const skipOutboundCompanyCash =
          kind === 'outbound' &&
          originalCompanyPaidFreight &&
          split.company > 0.00001 &&
          split.company_pay === 'bank';
        if (
          split.company > 0.00001 &&
          split.company_pay === 'bank' &&
          !skipOutboundCompanyCash
        ) {
          bankDelta -= split.company;
        }
        // Return: client/vendor shares are company cash advances (recover on AR / AP later).
        if (kind === 'return' && split.client > 0.00001) {
          bankDelta -= split.client;
        }
        if (kind === 'return' && split.vendor > 0.00001) {
          bankDelta -= split.vendor;
        }

        if (kind === 'outbound') {
          if (originalClientPaidFreight) {
            // Case 3: freight never on AP — AP residual only (no full clear).
            // Client paid transporter full amount; after split they only bear `client`,
            // so AR credits them for company+vendor (arDelta = client − amount).
            // Company slice of that refund is settled either by bank cash or by putting
            // company on AP (expense + AP) — both add company back so we do not also
            // refund the client for the company share (avoids TB double-count).
            if (companyOnAp) apDelta += split.company;
            if (split.vendor > 0.00001) apDelta -= split.vendor;
            arDelta = split.client - split.amount;
            if (
              split.company > 0.00001 &&
              (split.company_pay === 'bank' || split.company_pay === 'ap')
            ) {
              arDelta += split.company;
            }
          } else if (originalCompanyPaidFreight) {
            // Case 2: freight never on AP (company paid cash) — AP residual only.
            // Freight was billed on AR. No second company bank cash.
            // Company-on-AP: keep that slice on AR (same wash as Case 3) so clearing
            // AR + booking PL + increasing AP does not unbalance TB by `company`.
            // Company-bank: clear full AR and book PL only (expense replaces lost recovery).
            if (companyOnAp) apDelta += split.company;
            if (split.vendor > 0.00001) apDelta -= split.vendor;
            arDelta = split.client - split.amount;
            if (companyOnAp) arDelta += split.company;
          } else {
            // Case 1: vendor paid transporter — reimburse vendor for company+client shares.
            // Clear billed freight from AP/AR, then:
            // AP: +company (if on vendor bill) +client (collect from client, remit to vendor).
            //     Vendor share stays cleared (vendor absorbs — not paid back).
            //     Company bank share is cash to vendor now (not left on AP).
            // AR: +client share (client reimburses us).
            apDelta =
              (companyOnAp ? split.company : 0) +
              (split.client > 0.00001 ? split.client : 0) -
              split.amount;
            arDelta = split.client - split.amount;
          }
        } else {
          // Return freight is new — no clear of original purchase freight.
          if (companyOnAp) apDelta += split.company;
          if (split.vendor > 0.00001) apDelta -= split.vendor;
          if (split.client > 0.00001) arDelta += split.client;
        }

        let opening = 0;
        let closing = 0;
        let sourceId: string | null = null;
        if (bankDelta < -0.00001 && split.source_account_id) {
          sourceId = split.source_account_id;
          const [bankAcc] = await tx
            .select({ id: accounts.id, balance: accounts.balance })
            .from(accounts)
            .where(eq(accounts.id, sourceId));
          if (!bankAcc) throw new Error('Freight payment account not found');
          opening = parseFloat(bankAcc.balance.toString());
          closing = opening + bankDelta;
          if (closing < -0.00001) {
            throw new Error('Insufficient balance in the freight payment account');
          }
          await tx
            .update(accounts)
            .set({ balance: Number(closing.toFixed(2)), updated_at: sql`now()` })
            .where(eq(accounts.id, sourceId));
        }

        if (Math.abs(apDelta) > 0.00001 && accountPayableId) {
          const [ap] = await tx
            .select({ id: accountPayables.id, balance: accountPayables.balance })
            .from(accountPayables)
            .where(eq(accountPayables.id, accountPayableId));
          if (!ap) throw new Error('Account payable not found for freight settlement');
          await tx
            .update(accountPayables)
            .set({
              balance: (parseFloat(ap.balance.toString()) + apDelta).toFixed(2),
              updated_at: sql`now()`,
            })
            .where(eq(accountPayables.id, accountPayableId));
        }

        // Prefer sale return company, else original sale from return lines
        let settlementCompanyId =
          (saleReturnResult as any)?.company_id
            ? String((saleReturnResult as any).company_id).trim()
            : '';
        if (!settlementCompanyId && payload.sale_return?.returns?.[0]?.transaction_id) {
          const [origSale] = await tx
            .select({ company_id: transactions.company_id })
            .from(transactions)
            .where(eq(transactions.id, payload.sale_return.returns[0].transaction_id))
            .limit(1);
          if (origSale?.company_id) {
            settlementCompanyId = String(origSale.company_id).trim();
          }
        }

        if (Math.abs(arDelta) > 0.00001) {
          const [ar] = await tx
            .select({ id: accountReceivables.id, balance: accountReceivables.balance })
            .from(accountReceivables)
            .where(eq(accountReceivables.id, payload.account_receivable_id));
          if (!ar) throw new Error('Account receivable not found for freight settlement');
          await tx
            .update(accountReceivables)
            .set({
              balance: (parseFloat(ar.balance.toString()) + arDelta).toFixed(2),
              updated_at: sql`now()`,
            })
            .where(eq(accountReceivables.id, payload.account_receivable_id));

          if (settlementCompanyId) {
            await adjustArCompanyBalance({
              accountReceivableId: payload.account_receivable_id,
              companyId: settlementCompanyId,
              delta: arDelta,
              tx,
            });
          }
        }

        const title =
          kind === 'outbound'
            ? 'Outbound freight settlement'
            : 'Return freight settlement';
        // Case 1: clear AP+AR. Case 2: clear AR only. Case 3: clear neither (residual AP).
        const outboundClearedAp =
          kind === 'outbound' &&
          !originalClientPaidFreight &&
          !originalCompanyPaidFreight;
        const outboundClearedAr =
          kind === 'outbound' && !originalClientPaidFreight;
        let outboundNote: string | null = null;
        if (kind === 'outbound') {
          if (originalClientPaidFreight) {
            if (split.company > 0.00001 && split.company_pay === 'bank') {
              outboundNote =
                'residual AP only (client paid original; AR refund vendor; company settled via bank)';
            } else if (split.company > 0.00001 && split.company_pay === 'ap') {
              outboundNote =
                'residual AP only (client paid original; AR refund vendor; company on vendor bill)';
            } else {
              outboundNote =
                'residual AP only (client paid original; AR refund co+ve overpay)';
            }
          } else if (originalCompanyPaidFreight) {
            outboundNote = companyOnAp
              ? 'cleared AR only (company paid original; residual AP; company on vendor bill)'
              : 'cleared AR only (company paid original; residual AP; company expense recognized; no outbound cash)';
          } else {
            outboundNote = `cleared ${split.amount.toFixed(2)} (Case 1: remittance to vendor = company+client; vendor share absorbed)`;
          }
        }
        const desc = [
          title,
          outboundNote,
          `total ${split.amount.toFixed(2)}`,
          `company ${split.company.toFixed(2)}`,
          `client ${split.client.toFixed(2)}`,
          `vendor ${split.vendor.toFixed(2)}`,
          saleReturnResult?.id ? `sale_return ${saleReturnResult.id}` : null,
          purchaseReturnResult?.id ? `purchase_return ${purchaseReturnResult.id}` : null,
          payload.description || null,
        ]
          .filter(Boolean)
          .join(' | ');

        // Company share on P/L for TB freight expense. Case 2 outbound: still book P/L
        // even when bankDelta stays 0 (purchase already paid cash — no second cash hit).
        const companyLoss = !(split.company > 0) ? 0 : -split.company;
        // Unique types (not description) identify outbound vs return.
        // total_amount = settlement/clear amount; remaining_payment = client share (AR debit field).
        // freight_amount stays 0 so ledgers never expand a Freight Remaining sub-row.
        const settlementType =
          kind === 'outbound'
            ? 'dispatch_outbound_freight_settlement'
            : 'dispatch_return_freight_settlement';
        // Case 1: always link outbound to AP (clear row). Case 2/3: only when AP moves.
        const linkAp =
          !!accountPayableId &&
          (outboundClearedAp ||
            Math.abs(apDelta) > 0.00001 ||
            split.vendor > 0.00001 ||
            companyOnAp);
        const linkAr =
          Math.abs(arDelta) > 0.00001 ||
          (kind === 'return' && split.client > 0.00001) ||
          outboundClearedAr;
        const bankMoved = bankDelta < -0.00001;
        const processed = await insertWithDefaults('transactions', {
          type: settlementType,
          date: payload.date,
          account_receivable_id: linkAr
            ? payload.account_receivable_id
            : undefined,
          account_payable_id: linkAp ? accountPayableId || undefined : undefined,
          source_account_id: sourceId || undefined,
          company_id: settlementCompanyId || undefined,
          total_amount: split.amount.toFixed(2),
          paid_amount: bankMoved ? Math.abs(bankDelta).toFixed(2) : '0.00',
          remaining_payment: split.client.toFixed(2),
          freight_amount: '0.00',
          // Ledger/UI: freight_paid=true ⇒ company share NOT on vendor bill (paid via bank
          // or Case 2 already paid on purchase). Do NOT set from bankMoved — client/vendor
          // return advances also cash out the bank without putting company on AP.
          freight_paid:
            split.company > 0.00001 ? split.company_pay === 'bank' : false,
          freight_source_account_id: sourceId || undefined,
          opening_balance: sourceId ? opening.toFixed(2) : undefined,
          closing_balance: sourceId ? closing.toFixed(2) : undefined,
          mode_of_payment: (payload.mode_of_payment as any) || 'cash',
          description: desc,
          stock_destination: 'client',
          profit_loss: companyLoss !== 0 ? companyLoss.toFixed(2) : undefined,
          user_id: payload.user_id || undefined,
        });

        const [row] = await tx.insert(transactions).values(processed).returning();
        return row as Transaction;
      };

      const vendorApId = await resolveVendorApId();
      const outboundSplit = parseFreightSplit(
        payload.outbound_freight,
        'Outbound freight',
        'outbound'
      );
      const returnSplit = parseFreightSplit(
        payload.return_freight,
        'Return freight',
        'return'
      );

      let outboundSettlement: Transaction | null = null;
      let returnSettlement: Transaction | null = null;

      // Outbound/return settlements: unique types. Outbound clears form outbound
      // amount on AR (not qty-proportional sale freight write-off).
      if (
        hasSaleReturns &&
        (destination === 'vendor' || destination === 'warehouse_then_vendor')
      ) {
        if (outboundSplit) {
          outboundSettlement = await postFreightSettlement('outbound', outboundSplit, vendorApId);
        }
        if (returnSplit) {
          returnSettlement = await postFreightSettlement('return', returnSplit, vendorApId);
        }
      }

      return {
        destination,
        account_receivable_id: payload.account_receivable_id,
        moved_batch_ids: movedBatchIds,
        sale_return: saleReturnResult,
        purchase_return: purchaseReturnResult,
        outbound_settlement: outboundSettlement,
        return_settlement: returnSettlement,
      };
    });
  },
};
