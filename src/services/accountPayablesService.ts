import {
  accountPayables,
  accountPayableProductionJunction,
  accountPayableDestinationBalances,
  accountReceivables,
  productsInventory,
  transactions,
  type AccountPayable,
  type AccountPayableDestinationBalance,
  type InsertAccountPayable,
} from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, sql, count, and, or, like, inArray, isNull } from 'drizzle-orm';

function parseMoney(value: unknown): number {
  if (value === null || value === undefined || value === '') return 0;
  const n = parseFloat(String(value));
  return Number.isFinite(n) ? n : 0;
}

export type ApDestination = 'warehouse' | 'site';

/**
 * Adjust (or create) a per-destination AP balance row by delta.
 * Does not update account_payables.balance — callers update that separately.
 */
export async function adjustApDestinationBalance(params: {
  accountPayableId: string;
  destination: ApDestination;
  accountReceivableId?: string | null;
  delta: number;
  tx?: any;
}): Promise<AccountPayableDestinationBalance> {
  const dbCtx = params.tx || db;
  const delta = Math.round(params.delta * 100) / 100;
  const arId =
    params.destination === 'site'
      ? String(params.accountReceivableId || '').trim() || null
      : null;

  if (params.destination === 'site' && !arId) {
    throw new Error('accountReceivableId is required for site destination balance');
  }

  const where =
    params.destination === 'warehouse'
      ? and(
          eq(accountPayableDestinationBalances.account_payable_id, params.accountPayableId),
          eq(accountPayableDestinationBalances.destination, 'warehouse'),
          isNull(accountPayableDestinationBalances.account_receivable_id)
        )
      : and(
          eq(accountPayableDestinationBalances.account_payable_id, params.accountPayableId),
          eq(accountPayableDestinationBalances.destination, 'site'),
          eq(accountPayableDestinationBalances.account_receivable_id, arId!)
        );

  const [existing] = await dbCtx
    .select()
    .from(accountPayableDestinationBalances)
    .where(where)
    .limit(1);

  if (existing) {
    const next = Math.round((parseMoney(existing.balance) + delta) * 100) / 100;
    const [updated] = await dbCtx
      .update(accountPayableDestinationBalances)
      .set({
        balance: next.toFixed(2),
        updated_at: sql`now()`,
      })
      .where(eq(accountPayableDestinationBalances.id, existing.id))
      .returning();
    return updated;
  }

  const [created] = await dbCtx
    .insert(accountPayableDestinationBalances)
    .values({
      account_payable_id: params.accountPayableId,
      destination: params.destination,
      account_receivable_id: arId,
      initial_balance: '0.00',
      balance: delta.toFixed(2),
    })
    .returning();
  return created;
}

export async function getApDestinationBalance(params: {
  accountPayableId: string;
  destination: ApDestination;
  accountReceivableId?: string | null;
}): Promise<AccountPayableDestinationBalance | null> {
  const arId =
    params.destination === 'site'
      ? String(params.accountReceivableId || '').trim() || null
      : null;
  const where =
    params.destination === 'warehouse'
      ? and(
          eq(accountPayableDestinationBalances.account_payable_id, params.accountPayableId),
          eq(accountPayableDestinationBalances.destination, 'warehouse'),
          isNull(accountPayableDestinationBalances.account_receivable_id)
        )
      : and(
          eq(accountPayableDestinationBalances.account_payable_id, params.accountPayableId),
          eq(accountPayableDestinationBalances.destination, 'site'),
          eq(accountPayableDestinationBalances.account_receivable_id, arId!)
        );
  const [row] = await db
    .select()
    .from(accountPayableDestinationBalances)
    .where(where)
    .limit(1);
  return row || null;
}

export const accountPayablesService = {
  // Get all account payables with optional filtering and pagination
  async getAllAccountPayables(filters?: {
    search?: string;
    city?: string;
    status?: string;
    company_ids?: string[];
    page?: number;
    limit?: number;
  }) {
    try {
      if (filters?.company_ids && filters.company_ids.length === 0) {
        return [];
      }

      // Start with base query
      let accountPayablesList = await db
        .select()
        .from(accountPayables)
        .orderBy(desc(accountPayables.created_at));

      if (filters?.company_ids && filters.company_ids.length > 0) {
        const viaProducts = await db
          .selectDistinct({ id: accountPayableProductionJunction.account_payable_id })
          .from(accountPayableProductionJunction)
          .innerJoin(
            productsInventory,
            eq(accountPayableProductionJunction.product_id, productsInventory.id)
          )
          .where(inArray(productsInventory.company_id, filters.company_ids));

        const viaTx = await db
          .selectDistinct({ id: transactions.account_payable_id })
          .from(transactions)
          .where(
            and(
              inArray(transactions.company_id, filters.company_ids),
              sql`${transactions.account_payable_id} IS NOT NULL`
            )
          );

        const allowed = new Set(
          [...viaProducts, ...viaTx]
            .map((r) => r.id)
            .filter((id): id is string => Boolean(id))
        );
        accountPayablesList = accountPayablesList.filter((ap) => allowed.has(ap.id));
      }
      
      // Apply filters
      if (filters?.search) {
        accountPayablesList = accountPayablesList.filter(accountPayable => 
          accountPayable.name.toLowerCase().includes(filters.search!.toLowerCase()) ||
          accountPayable.number?.toLowerCase().includes(filters.search!.toLowerCase()) ||
          accountPayable.address?.toLowerCase().includes(filters.search!.toLowerCase()) ||
          accountPayable.city?.toLowerCase().includes(filters.search!.toLowerCase())
        );
      }
      
      if (filters?.city) {
        accountPayablesList = accountPayablesList.filter(accountPayable => accountPayable.city === filters.city);
      }
      
      if (filters?.status) {
        accountPayablesList = accountPayablesList.filter(accountPayable => accountPayable.status === filters.status);
      }
      
      // Apply pagination if needed
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        const startIndex = offset;
        const endIndex = offset + filters.limit;
        accountPayablesList = accountPayablesList.slice(startIndex, endIndex);
      }
      
      return accountPayablesList;
    } catch (error) {
      console.error('Error in getAllAccountPayables service:', error);
      throw error;
    }
  },

  // Get account payable statistics
  async getAccountPayableStats() {
    try {
      const [totalResult] = await db.select({ count: count() }).from(accountPayables);
      
      const statusResult = await db.select({
        status: accountPayables.status,
        count: count(),
      }).from(accountPayables).groupBy(accountPayables.status);

      const cityResult = await db.select({
        city: accountPayables.city,
        count: count(),
      }).from(accountPayables).groupBy(accountPayables.city);

      return {
        totalAccountPayables: totalResult?.count || 0,
        statusBreakdown: statusResult,
        cityBreakdown: cityResult,
      };
    } catch (error) {
      console.error('Error in getAccountPayableStats service:', error);
      throw error;
    }
  },

  // Get account payable by ID
  async getAccountPayableById(id: string): Promise<AccountPayable | null> {
    try {
      const [accountPayable] = await db.select().from(accountPayables).where(eq(accountPayables.id, id));
      return accountPayable || null;
    } catch (error) {
      console.error('Error in getAccountPayableById service:', error);
      throw error;
    }
  },

  // Create new account payable
  async createAccountPayable(accountPayableData: InsertAccountPayable): Promise<AccountPayable> {
    try {
      const processedAccountPayable = await insertWithDefaults('account_payables', accountPayableData);

      // Generate next ap_id in the format AP_00001, AP_00002, ...
      const [lastAccountPayable] = await db
        .select({ ap_id: accountPayables.ap_id })
        .from(accountPayables)
        .orderBy(desc(accountPayables.created_at), desc(accountPayables.id))
        .limit(1);

      let nextNumber = 1;
      if (lastAccountPayable?.ap_id) {
        const match = lastAccountPayable.ap_id.match(/^AP_(\d+)$/);
        if (match) {
          nextNumber = parseInt(match[1], 10) + 1;
        }
      }

      const nextApId = `AP_${nextNumber.toString().padStart(5, '0')}`;

      // Use initial_balance if provided, otherwise default to 0.00
      const initialBalance = (accountPayableData as any).initial_balance;
      const balanceValue = initialBalance !== undefined && initialBalance !== null && initialBalance !== '' 
        ? initialBalance.toString() 
        : '0.00';

      const [newAccountPayable] = await db
        .insert(accountPayables)
        .values({
          ...processedAccountPayable,
          ap_id: nextApId,
          balance: balanceValue,
          initial_balance: initialBalance !== undefined && initialBalance !== null && initialBalance !== '' 
            ? initialBalance.toString() 
            : null,
        })
        .returning();

      return newAccountPayable;
    } catch (error) {
      console.error('Error in createAccountPayable service:', error);
      throw error;
    }
  },

  // Update account payable
  async updateAccountPayable(id: string, accountPayableData: Partial<InsertAccountPayable>): Promise<AccountPayable | null> {
    try {
      const [updatedAccountPayable] = await db
        .update(accountPayables)
        .set({
          ...accountPayableData,
          updated_at: sql`now()`,
        })
        .where(eq(accountPayables.id, id))
        .returning();
      return updatedAccountPayable || null;
    } catch (error) {
      console.error('Error in updateAccountPayable service:', error);
      throw error;
    }
  },

  // Recalculate and update balance for a specific account payable from transactions table
  // Formula: SUM(remaining from purchases + advances) - SUM(paid_amount from payments) - SUM(total_amount from returns) + SUM(paid_amount from receive_able_vendor)
  // Note: receive_able_vendor has DEBIT = -(paid_amount), so we add paid_amount to balance
  async recalculateAccountPayableBalance(accountPayableId: string): Promise<void> {
    const [result] = await db
      .select({
        totalRemaining: sql<number>`
          COALESCE(
            SUM(CASE 
              WHEN ${transactions.type} IN ('purchase', 'payable_advance', 'dispatch_purchase') 
              THEN COALESCE(${transactions.remaining_payment}, 0) 
              ELSE 0 
            END) - 
            SUM(CASE 
              WHEN ${transactions.type} = 'pay_able' 
              THEN COALESCE(${transactions.paid_amount}, 0) 
              ELSE 0 
            END) -
            SUM(CASE 
              WHEN ${transactions.type} IN ('purchase_return', 'dispatch_purchase_return') 
              THEN COALESCE(${transactions.total_amount}, 0) 
              ELSE 0 
            END) +
            SUM(CASE 
              WHEN ${transactions.type} = 'receive_able_vendor' 
              THEN COALESCE(${transactions.paid_amount}, 0) 
              ELSE 0 
            END),
            0
          )
        `,
      })
      .from(transactions)
      .where(eq(transactions.account_payable_id, accountPayableId));

    const balance = parseFloat(result?.totalRemaining?.toString() || '0');

    await db
      .update(accountPayables)
      .set({
        balance: balance.toFixed(2),
        updated_at: sql`now()`,
      })
      .where(eq(accountPayables.id, accountPayableId));
  },

  // Delete account payable
  async deleteAccountPayable(id: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db.delete(accountPayables).where(eq(accountPayables.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Account Payable deleted successfully' : 'Account Payable not found'
      };
    } catch (error) {
      console.error('Error in deleteAccountPayable service:', error);
      throw error;
    }
  },

  // Get account payables by city
  async getAccountPayablesByCity(city: string) {
    try {
      const accountPayablesList = await db
        .select()
        .from(accountPayables)
        .where(eq(accountPayables.city, city))
        .orderBy(desc(accountPayables.created_at));
      return accountPayablesList;
    } catch (error) {
      console.error('Error in getAccountPayablesByCity service:', error);
      throw error;
    }
  },

  // Get account payables by status
  async getAccountPayablesByStatus(status: string) {
    try {
      const accountPayablesList = await db
        .select()
        .from(accountPayables)
        .where(eq(accountPayables.status, status as 'active' | 'inactive'))
        .orderBy(desc(accountPayables.created_at));
      return accountPayablesList;
    } catch (error) {
      console.error('Error in getAccountPayablesByStatus service:', error);
      throw error;
    }
  },

  // Search account payables
  async searchAccountPayables(searchTerm: string) {
    try {
      const accountPayablesList = await db
        .select()
        .from(accountPayables)
        .where(
          or(
            like(accountPayables.name, `%${searchTerm}%`),
            like(accountPayables.number, `%${searchTerm}%`),
            like(accountPayables.address, `%${searchTerm}%`),
            like(accountPayables.city, `%${searchTerm}%`)
          )
        )
        .orderBy(desc(accountPayables.created_at));
      return accountPayablesList;
    } catch (error) {
      console.error('Error in searchAccountPayables service:', error);
      throw error;
    }
  },

  /**
   * Payment destination buckets for a vendor (stored balances).
   * Optional companyIds scopes site/warehouse visibility via open purchase txs.
   */
  async getPaymentBuckets(
    accountPayableId: string,
    companyIds?: string[] | null
  ): Promise<{
    total: number;
    warehouse: { balance: number };
    sites: Array<{
      account_receivable_id: string;
      name: string;
      balance: number;
    }>;
  }> {
    const ap = await this.getAccountPayableById(accountPayableId);
    if (!ap) {
      throw new Error('Account Payable not found');
    }

    const rows = await db
      .select({
        destination: accountPayableDestinationBalances.destination,
        account_receivable_id: accountPayableDestinationBalances.account_receivable_id,
        balance: accountPayableDestinationBalances.balance,
        ar_name: accountReceivables.name,
      })
      .from(accountPayableDestinationBalances)
      .leftJoin(
        accountReceivables,
        eq(accountPayableDestinationBalances.account_receivable_id, accountReceivables.id)
      )
      .where(eq(accountPayableDestinationBalances.account_payable_id, accountPayableId));

    let allowedArIds: Set<string> | null = null;
    let allowWarehouse = true;
    if (companyIds && companyIds.length === 0) {
      return {
        total: 0,
        warehouse: { balance: 0 },
        sites: [],
      };
    }
    if (companyIds && companyIds.length > 0) {
      const purchaseTypes = [
        'purchase',
        'advance_purchase_inventory',
        'dispatch_purchase',
      ] as const;

      // All purchase txs for this vendor (used to detect pure opening balances)
      const allPurchases = await db
        .select({
          account_receivable_id: transactions.account_receivable_id,
          stock_destination: transactions.stock_destination,
          company_id: transactions.company_id,
        })
        .from(transactions)
        .where(
          and(
            eq(transactions.account_payable_id, accountPayableId),
            inArray(transactions.type, [...purchaseTypes])
          )
        );

      if (allPurchases.length === 0) {
        // Opening destination balances with no purchase history — show stored buckets
        allowedArIds = null;
        allowWarehouse = true;
      } else {
        // Include company-scoped purchases + legacy rows with null company_id
        // (null company would otherwise hide Pay-for destinations for accountants)
        const scoped = allPurchases.filter(
          (r) =>
            !r.company_id || companyIds.includes(String(r.company_id))
        );
        allowedArIds = new Set(
          scoped
            .map((r) => r.account_receivable_id)
            .filter((id): id is string => !!id)
        );
        allowWarehouse = scoped.some(
          (r) => !r.stock_destination || r.stock_destination === 'warehouse'
        );
      }
    }

    let warehouseBalance = 0;
    const sites: Array<{
      account_receivable_id: string;
      name: string;
      balance: number;
    }> = [];

    for (const row of rows) {
      const bal = parseMoney(row.balance);
      if (row.destination === 'warehouse') {
        if (allowWarehouse) warehouseBalance = bal;
        continue;
      }
      if (!row.account_receivable_id) continue;
      if (allowedArIds && !allowedArIds.has(row.account_receivable_id)) continue;
      sites.push({
        account_receivable_id: row.account_receivable_id,
        name: row.ar_name || 'Unknown site',
        balance: bal,
      });
    }

    sites.sort((a, b) => a.name.localeCompare(b.name));

    return {
      total: parseMoney(ap.balance),
      warehouse: { balance: warehouseBalance },
      sites,
    };
  },
};

