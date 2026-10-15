import {
  accountReceivables,
  agencies,
  transactions,
  transactionProductJunction,
  productsInventory,
  type AccountReceivable,
  type InsertAccountReceivable,
} from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, sql, count, and, or, like, inArray } from 'drizzle-orm';

function normalizeAgencyId<T extends { agency_id?: string | null }>(data: T): T {
  if (data.agency_id === '') {
    return { ...data, agency_id: null };
  }
  return data;
}

export const accountReceivablesService = {
  // Get all account receivables with filtering and pagination
  async getAllAccountReceivables(filters?: {
    search?: string;
    status?: string;
    city?: string;
    construction_category?: string;
    agency_id?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      let query = db
        .select({
          id: accountReceivables.id,
          ar_id: accountReceivables.ar_id,
          name: accountReceivables.name,
          number: accountReceivables.number,
          cnic: accountReceivables.cnic,
          city: accountReceivables.city,
          address: accountReceivables.address,
          status: accountReceivables.status,
          balance: accountReceivables.balance,
          initial_balance: accountReceivables.initial_balance,
          construction_category: accountReceivables.construction_category,
          agency_id: accountReceivables.agency_id,
          agency_name: agencies.agency_name,
          created_at: accountReceivables.created_at,
          updated_at: accountReceivables.updated_at,
        })
        .from(accountReceivables)
        .leftJoin(agencies, eq(accountReceivables.agency_id, agencies.id))
        .orderBy(desc(accountReceivables.created_at))
        .$dynamic();

      // Apply filters
      if (filters?.search) {
        query = query.where(
          or(
            like(accountReceivables.name, `%${filters.search}%`),
            like(accountReceivables.number, `%${filters.search}%`),
            like(accountReceivables.cnic, `%${filters.search}%`),
            like(accountReceivables.city, `%${filters.search}%`)
          )
        );
      }

      if (filters?.status) {
        query = query.where(eq(accountReceivables.status, filters.status as 'active' | 'inactive'));
      }

      if (filters?.city) {
        query = query.where(eq(accountReceivables.city, filters.city));
      }

      if (filters?.construction_category) {
        query = query.where(
          eq(
            accountReceivables.construction_category,
            filters.construction_category as 'grey' | 'finishing' | 'both'
          )
        );
      }

      if (filters?.agency_id) {
        query = query.where(eq(accountReceivables.agency_id, filters.agency_id));
      }

      // Apply pagination
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }

      const accountReceivablesList = await query;
      return accountReceivablesList;
    } catch (error) {
      console.error('Error in getAllAccountReceivables service:', error);
      throw error;
    }
  },

  // Get account receivable by ID
  async getAccountReceivableById(id: string): Promise<(AccountReceivable & { agency_name?: string | null }) | null> {
    try {
      const [accountReceivable] = await db
        .select({
          id: accountReceivables.id,
          ar_id: accountReceivables.ar_id,
          name: accountReceivables.name,
          number: accountReceivables.number,
          cnic: accountReceivables.cnic,
          city: accountReceivables.city,
          address: accountReceivables.address,
          status: accountReceivables.status,
          balance: accountReceivables.balance,
          initial_balance: accountReceivables.initial_balance,
          construction_category: accountReceivables.construction_category,
          agency_id: accountReceivables.agency_id,
          agency_name: agencies.agency_name,
          created_at: accountReceivables.created_at,
          updated_at: accountReceivables.updated_at,
        })
        .from(accountReceivables)
        .leftJoin(agencies, eq(accountReceivables.agency_id, agencies.id))
        .where(eq(accountReceivables.id, id));
      return accountReceivable || null;
    } catch (error) {
      console.error('Error in getAccountReceivableById service:', error);
      throw error;
    }
  },

  // Get account receivable statistics
  async getAccountReceivableStats() {
    try {
      const [totalAccountReceivables] = await db.select({ count: count() }).from(accountReceivables);
      
      const statusBreakdown = await db
        .select({
          status: accountReceivables.status,
          count: count(accountReceivables.id),
        })
        .from(accountReceivables)
        .groupBy(accountReceivables.status);

      const cityBreakdown = await db
        .select({
          city: accountReceivables.city,
          count: count(accountReceivables.id),
        })
        .from(accountReceivables)
        .where(sql`${accountReceivables.city} IS NOT NULL`)
        .groupBy(accountReceivables.city)
        .orderBy(desc(count(accountReceivables.id)));

      const constructionCategoryBreakdown = await db
        .select({
          construction_category: accountReceivables.construction_category,
          count: count(accountReceivables.id),
        })
        .from(accountReceivables)
        .where(sql`${accountReceivables.construction_category} IS NOT NULL`)
        .groupBy(accountReceivables.construction_category)
        .orderBy(desc(count(accountReceivables.id)));

      return {
        totalAccountReceivables: totalAccountReceivables?.count || 0,
        statusBreakdown,
        cityBreakdown,
        constructionCategoryBreakdown,
      };
    } catch (error) {
      console.error('Error in getAccountReceivableStats service:', error);
      throw error;
    }
  },

  // Create new account receivable
  async createAccountReceivable(accountReceivableData: InsertAccountReceivable): Promise<AccountReceivable> {
    try {
      const processedAccountReceivable = await insertWithDefaults(
        'account_receivables',
        normalizeAgencyId(accountReceivableData)
      );

      // Generate next ar_id in the format 0000001, 0000002, ...
      const [lastAccountReceivable] = await db
        .select({ ar_id: accountReceivables.ar_id })
        .from(accountReceivables)
        .orderBy(desc(accountReceivables.created_at), desc(accountReceivables.id))
        .limit(1);

      let nextNumber = 1;
      if (lastAccountReceivable?.ar_id) {
        // Extract numeric part from ar_id (format: 0000001)
        const numericPart = lastAccountReceivable.ar_id.replace(/\D/g, '');
        if (numericPart) {
          nextNumber = parseInt(numericPart, 10) + 1;
        }
      }

      const nextArId = nextNumber.toString().padStart(7, '0');

      // Use initial_balance if provided, otherwise default to 0.00
      const initialBalance = (accountReceivableData as any).initial_balance;
      const balanceValue = initialBalance !== undefined && initialBalance !== null && initialBalance !== '' 
        ? initialBalance.toString() 
        : '0.00';

      const [newAccountReceivable] = await db
        .insert(accountReceivables)
        .values({
          ...processedAccountReceivable,
          ar_id: nextArId,
          balance: balanceValue,
          initial_balance: initialBalance !== undefined && initialBalance !== null && initialBalance !== '' 
            ? initialBalance.toString() 
            : null,
        })
        .returning();

      return newAccountReceivable;
    } catch (error) {
      console.error('Error in createAccountReceivable service:', error);
      throw error;
    }
  },

  // Update account receivable
  async updateAccountReceivable(id: string, accountReceivableData: Partial<InsertAccountReceivable>): Promise<AccountReceivable | null> {
    try {
      const processedAccountReceivable = await insertWithDefaults(
        'account_receivables',
        normalizeAgencyId(accountReceivableData)
      );
      const [updatedAccountReceivable] = await db
        .update(accountReceivables)
        .set({ ...processedAccountReceivable, updated_at: new Date() })
        .where(eq(accountReceivables.id, id))
        .returning();
      return updatedAccountReceivable || null;
    } catch (error) {
      console.error('Error in updateAccountReceivable service:', error);
      throw error;
    }
  },

  // Recalculate and update balance for a specific account receivable from transactions table
  // Formula: SUM(remaining from sales + advances) - SUM(paid_amount from receipts)
  async recalculateAccountReceivableBalance(accountReceivableId: string): Promise<void> {
    const [result] = await db
      .select({
        totalRemaining: sql<number>`
          COALESCE(
            SUM(CASE 
              WHEN ${transactions.type} IN ('sale', 'receivable_advance', 'dispatch_sale') 
              THEN COALESCE(${transactions.remaining_payment}, 0) 
              ELSE 0 
            END) - 
            SUM(CASE 
              WHEN ${transactions.type} = 'receive_able' 
              THEN COALESCE(${transactions.paid_amount}, 0) 
              ELSE 0 
            END),
            0
          )
        `,
      })
      .from(transactions)
      .where(eq(transactions.account_receivable_id, accountReceivableId));

    const balance = parseFloat(result?.totalRemaining?.toString() || '0');

    await db
      .update(accountReceivables)
      .set({
        balance: balance.toFixed(2),
        updated_at: sql`now()`,
      })
      .where(eq(accountReceivables.id, accountReceivableId));
  },

  // Delete account receivable
  async deleteAccountReceivable(id: string): Promise<{ success: boolean; message: string }> {
    try {
      const result = await db.delete(accountReceivables).where(eq(accountReceivables.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Account Receivable deleted successfully' : 'Account Receivable not found'
      };
    } catch (error) {
      console.error('Error in deleteAccountReceivable service:', error);
      throw error;
    }
  },

  /**
   * Stock in/out history for this AR (client site), from product junction rows
   * on transactions tagged to the receivable (dispatch purchases, sales, returns).
   */
  async getInventoryHistory(accountReceivableId: string) {
    try {
      const history = await db
        .select({
          id: transactionProductJunction.id,
          product_id: transactionProductJunction.product_id,
          product_name: productsInventory.name,
          transaction_id: transactionProductJunction.transaction_id,
          batch_id: transactionProductJunction.batch_id,
          type: transactionProductJunction.type,
          quantity: transactionProductJunction.quantity,
          quantity_before: transactionProductJunction.quantity_before,
          quantity_after: transactionProductJunction.quantity_after,
          unit_price: transactionProductJunction.unit_price,
          per_unit_rate: transactionProductJunction.per_unit_rate,
          total_amount: transactionProductJunction.total_amount,
          notes: transactionProductJunction.notes,
          discount: transactionProductJunction.discount,
          discount_per_unit: transactionProductJunction.discount_per_unit,
          created_at: transactionProductJunction.created_at,
          updated_at: transactionProductJunction.updated_at,
          transaction_type: transactions.type,
          transaction_date: transactions.date,
          freight_amount: transactions.freight_amount,
          freight_paid: transactions.freight_paid,
          stock_destination: transactions.stock_destination,
        })
        .from(transactionProductJunction)
        .innerJoin(
          transactions,
          eq(transactionProductJunction.transaction_id, transactions.id)
        )
        .leftJoin(
          productsInventory,
          eq(transactionProductJunction.product_id, productsInventory.id)
        )
        .where(eq(transactions.account_receivable_id, accountReceivableId))
        .orderBy(desc(transactionProductJunction.created_at));

      const purchaseTxnIds = [
        ...new Set(
          history
            .filter((row) => (row.type === 'purchase' || row.type === 'dispatch_purchase') && row.transaction_id)
            .map((row) => row.transaction_id as string)
        ),
      ];

      const purchaseQtyByTxn = new Map<string, number>();
      if (purchaseTxnIds.length > 0) {
        const qtyRows = await db
          .select({
            transaction_id: transactionProductJunction.transaction_id,
            total_qty: sql<number>`coalesce(sum(abs(${transactionProductJunction.quantity}::numeric)), 0)`,
          })
          .from(transactionProductJunction)
          .where(
            and(
              inArray(transactionProductJunction.transaction_id, purchaseTxnIds),
              inArray(transactionProductJunction.type, ['purchase', 'dispatch_purchase'])
            )
          )
          .groupBy(transactionProductJunction.transaction_id);

        for (const row of qtyRows) {
          if (row.transaction_id) {
            purchaseQtyByTxn.set(row.transaction_id, Number(row.total_qty) || 0);
          }
        }
      }

      const round2 = (n: number) => Math.round(n * 100) / 100;

      return history.map((row) => {
        const unitPrice = parseFloat(String(row.unit_price ?? row.per_unit_rate ?? 0)) || 0;
        const lineQty = Math.abs(parseFloat(String(row.quantity ?? 0)) || 0);
        const lineTotal = parseFloat(String(row.total_amount ?? 0)) || unitPrice * lineQty;
        const freightAmount = parseFloat(String(row.freight_amount ?? 0)) || 0;

        let freightPerUnit = 0;
        let freightForLine = 0;
        if ((row.type === 'purchase' || row.type === 'dispatch_purchase') && freightAmount > 0 && row.transaction_id) {
          const txnPurchaseQty = purchaseQtyByTxn.get(row.transaction_id) || 0;
          if (txnPurchaseQty > 0) {
            freightPerUnit = freightAmount / txnPurchaseQty;
            freightForLine = freightPerUnit * lineQty;
          } else if (lineQty > 0) {
            freightPerUnit = freightAmount / lineQty;
            freightForLine = freightAmount;
          }
        }

        return {
          ...row,
          freight_per_unit: round2(freightPerUnit).toFixed(2),
          unit_with_freight: round2(unitPrice + freightPerUnit).toFixed(2),
          freight_for_line: round2(freightForLine).toFixed(2),
          total_with_freight: round2(lineTotal + freightForLine).toFixed(2),
        };
      });
    } catch (error) {
      console.error('Error in getInventoryHistory (AR) service:', error);
      throw error;
    }
  },
};

