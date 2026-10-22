import { accounts, transactions, accountPayables, accountReceivables, batchInventory, type Account, type InsertAccount } from '../shared/schema';
import { db, insertWithDefaults } from '../db';
import { eq, desc, asc, sql, count, and, or, like, inArray, gt, lt } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

// Create aliases for accounts table
const sourceAccounts = alias(accounts, 'sourceAccounts');
const destAccounts = alias(accounts, 'destAccounts');
const freightSourceAccounts = alias(accounts, 'freightSourceAccounts');

export const accountsService = {
  // Get all accounts with optional filtering and pagination
  async getAllAccounts(filters?: {
    search?: string;
    status?: string;
    account_type?: string;
    page?: number;
    limit?: number;
  }) {
    try {
      // Start with base query
      let accountsList = await db
        .select()
        .from(accounts)
        .orderBy(desc(accounts.created_at));
      
      // Apply filters
      if (filters?.search) {
        accountsList = accountsList.filter(account => 
          account.name.toLowerCase().includes(filters.search!.toLowerCase()) ||
          account.account_number.toLowerCase().includes(filters.search!.toLowerCase()) ||
          (account.handler && account.handler.toLowerCase().includes(filters.search!.toLowerCase()))
        );
      }
      
      if (filters?.status) {
        accountsList = accountsList.filter(account => account.status === filters.status);
      }
      
      if (filters?.account_type) {
        accountsList = accountsList.filter(account => account.account_type === filters.account_type);
      }
      
      // Apply pagination if needed
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        const startIndex = offset;
        const endIndex = offset + filters.limit;
        accountsList = accountsList.slice(startIndex, endIndex);
      }
      
      return accountsList;
    } catch (error) {
      console.error('Error in getAllAccounts service:', error);
      throw error;
    }
  },

  // Get account statistics
  async getAccountStats() {
    try {
      const [totalResult] = await db.select({ count: count() }).from(accounts);
      const [activeResult] = await db.select({ count: count() }).from(accounts).where(eq(accounts.status, 'active'));
      
      const balanceResult = await db.select({
        totalBalance: sql<number>`SUM(${accounts.balance})`,
        averageBalance: sql<number>`AVG(${accounts.balance})`,
        maxBalance: sql<number>`MAX(${accounts.balance})`,
        minBalance: sql<number>`MIN(${accounts.balance})`,
      }).from(accounts);
      
      const accountTypesResult = await db.select({
        account_type: accounts.account_type,
        count: count(),
      }).from(accounts).groupBy(accounts.account_type);

      return {
        totalAccounts: totalResult?.count || 0,
        activeAccounts: activeResult?.count || 0,
        inactiveAccounts: (totalResult?.count || 0) - (activeResult?.count || 0),
        totalBalance: balanceResult[0]?.totalBalance || 0,
        averageBalance: balanceResult[0]?.averageBalance || 0,
        maxBalance: balanceResult[0]?.maxBalance || 0,
        minBalance: balanceResult[0]?.minBalance || 0,
        accountTypes: accountTypesResult,
      };
    } catch (error) {
      console.error('Error in getAccountStats service:', error);
      throw error;
    }
  },

  // Get account by ID
  async getAccountById(id: string): Promise<Account | null> {
    try {
      const [account] = await db.select().from(accounts).where(eq(accounts.id, id));
      return account || null;
    } catch (error) {
      console.error('Error in getAccountById service:', error);
      throw error;
    }
  },

  // Create new account
  async createAccount(accountData: InsertAccount): Promise<Account> {
    try {
      const processedAccount = await insertWithDefaults('accounts', accountData);
      const [newAccount] = await db
        .insert(accounts)
        .values(processedAccount)
        .returning();
      return newAccount;
    } catch (error) {
      console.error('Error in createAccount service:', error);
      throw error;
    }
  },

  // Update account
  async updateAccount(id: string, accountData: Partial<InsertAccount>): Promise<Account | null> {
    try {
      const [updatedAccount] = await db
        .update(accounts)
        .set({
          ...accountData,
          updated_at: sql`now()`,
        })
        .where(eq(accounts.id, id))
        .returning();
      return updatedAccount || null;
    } catch (error) {
      console.error('Error in updateAccount service:', error);
      throw error;
    }
  },

  // Check if account has transactions
  async hasTransactions(accountId: string): Promise<boolean> {
    try {
      const [result] = await db
        .select({ count: count() })
        .from(transactions)
        .where(
          or(
            eq(transactions.source_account_id, accountId),
            eq(transactions.destination_account_id, accountId),
            eq(transactions.freight_source_account_id, accountId)
          )
        );
      return (result?.count ?? 0) > 0;
    } catch (error) {
      console.error('Error checking transactions:', error);
      return false;
    }
  },

  // Delete account (only if no transactions)
  async deleteAccount(id: string): Promise<{ success: boolean; message: string }> {
    try {
      // Check if account has transactions
      const hasTrans = await this.hasTransactions(id);
      if (hasTrans) {
        return {
          success: false,
          message: 'Cannot delete account with existing transactions'
        };
      }

      const result = await db.delete(accounts).where(eq(accounts.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      
      return {
        success: deleted,
        message: deleted ? 'Account deleted successfully' : 'Account not found'
      };
    } catch (error) {
      console.error('Error in deleteAccount service:', error);
      throw error;
    }
  },

  // Get accounts by type
  async getAccountsByType(accountType: 'petty' | 'bank' | 'cash') {
    try {
      const accountsList = await db
        .select()
        .from(accounts)
        .where(eq(accounts.account_type, accountType))
        .orderBy(desc(accounts.created_at));
      return accountsList;
    } catch (error) {
      console.error('Error in getAccountsByType service:', error);
      throw error;
    }
  },

  // Get accounts by status
  async getAccountsByStatus(status: 'active' | 'inactive') {
    try {
      const accountsList = await db
        .select()
        .from(accounts)
        .where(eq(accounts.status, status))
        .orderBy(desc(accounts.created_at));
      return accountsList;
    } catch (error) {
      console.error('Error in getAccountsByStatus service:', error);
      throw error;
    }
  },

  // Search accounts
  async searchAccounts(searchTerm: string) {
    try {
      const accountsList = await db
        .select()
        .from(accounts)
        .where(
          or(
            like(accounts.name, `%${searchTerm}%`),
            like(accounts.account_number, `%${searchTerm}%`),
            like(accounts.handler, `%${searchTerm}%`)
          )
        )
        .orderBy(desc(accounts.created_at));
      return accountsList;
    } catch (error) {
      console.error('Error in searchAccounts service:', error);
      throw error;
    }
  },

  // Get account transactions
  async getAccountTransactions(accountId: string) {
    try {
      // Include freight cash-outs from this account (freight_source_account_id)
      const conditions = [
        or(
          eq(transactions.source_account_id, accountId),
          eq(transactions.destination_account_id, accountId),
          eq(transactions.freight_source_account_id, accountId)
        )
      ];

      // Get all transactions for this account with joined account names
      const allTransactions = await db
        .select({
          id: transactions.id,
          type: transactions.type,
          source_account_id: transactions.source_account_id,
          destination_account_id: transactions.destination_account_id,
          freight_source_account_id: transactions.freight_source_account_id,
          freight_amount: transactions.freight_amount,
          freight_paid: transactions.freight_paid,
          total_amount: transactions.total_amount,
          opening_balance: transactions.opening_balance,
          closing_balance: transactions.closing_balance,
          description: transactions.description,
          mode_of_payment: transactions.mode_of_payment,
          paid_amount: transactions.paid_amount,
          remaining_payment: transactions.remaining_payment,
          profit_loss: transactions.profit_loss,
          user_id: transactions.user_id,
          date: transactions.date,
          account_payable_id: transactions.account_payable_id,
          account_receivable_id: transactions.account_receivable_id,
          purchaser_id: transactions.purchaser_id,
          purchase_invoice_number: transactions.purchase_invoice_number,
          payment_invoice_number: transactions.payment_invoice_number,
          receipt_invoice_number: transactions.receipt_invoice_number,
          sale_invoice_number: transactions.sale_invoice_number,
          created_at: transactions.created_at,
          updated_at: transactions.updated_at,
          // Related account data
          source_account_name: sourceAccounts.name,
          source_account_number: sourceAccounts.account_number,
          source_account_type: sourceAccounts.account_type,
          destination_account_name: destAccounts.name,
          destination_account_number: destAccounts.account_number,
          destination_account_type: destAccounts.account_type,
          freight_source_account_name: freightSourceAccounts.name,
          freight_source_account_number: freightSourceAccounts.account_number,
          freight_source_account_type: freightSourceAccounts.account_type,
        })
        .from(transactions)
        .leftJoin(sourceAccounts, eq(transactions.source_account_id, sourceAccounts.id))
        .leftJoin(destAccounts, eq(transactions.destination_account_id, destAccounts.id))
        .leftJoin(
          freightSourceAccounts,
          eq(transactions.freight_source_account_id, freightSourceAccounts.id)
        )
        .where(and(...conditions))
        // Oldest first so Opening→Closing chains top-to-bottom like a cash book
        .orderBy(asc(transactions.created_at), asc(transactions.id));

      // Filter based on transaction type and account role
      const filteredTransactions = allTransactions.filter(transaction => {
        const isFreightSource =
          transaction.freight_paid === true &&
          Number(transaction.freight_amount || 0) > 0 &&
          transaction.freight_source_account_id === accountId;

        // For transfer_in, only show if account is the destination (receiving money)
        if (transaction.type === 'transfer_in') {
          return transaction.destination_account_id === accountId || isFreightSource;
        }
        
        // For transfer_out, only show if account is the source (sending money)
        if (transaction.type === 'transfer_out') {
          return transaction.source_account_id === accountId || isFreightSource;
        }
        
        // Source, destination, or freight payer
        return true;
      });

      // Expand freight cash-outs into their own history rows so the cash book is clear.
      // Same-account company freight on a sale (client reimbursed freight in paid_amount):
      //   1) Sale — goods cash in only
      //   2) Freight recovered — client reimbursement in (if paid > goods)
      //   3) Freight paid — cash out to transporter
      // So Paid/Total never look like "2800 paid on an 1800 sale" with a mystery freight line.
      const expanded: any[] = [];
      for (const tx of filteredTransactions) {
        const isPrimaryRole =
          tx.source_account_id === accountId || tx.destination_account_id === accountId;
        const freightAmt = Number(tx.freight_amount || 0) || 0;
        const isFreightRole =
          tx.freight_paid === true &&
          freightAmt > 0 &&
          tx.freight_source_account_id === accountId;
        const sameAccountFreight = isPrimaryRole && isFreightRole;

        const storedOpen =
          tx.opening_balance !== null && tx.opening_balance !== undefined
            ? parseFloat(String(tx.opening_balance))
            : null;
        const storedClose =
          tx.closing_balance !== null && tx.closing_balance !== undefined
            ? parseFloat(String(tx.closing_balance))
            : null;

        const goodsTotal = Number(tx.total_amount || 0) || 0;
        const paidTotal = Number(tx.paid_amount || 0) || 0;
        const invoice =
          tx.purchase_invoice_number ||
          tx.sale_invoice_number ||
          tx.payment_invoice_number ||
          tx.receipt_invoice_number ||
          null;
        const parentLabel = String(tx.type || 'transaction').replace(/_/g, ' ');
        const isSaleLike =
          tx.type === 'sale' ||
          tx.type === 'advance_sale_inventory' ||
          tx.type === 'dispatch_sale';

        // Sale + same-account company freight: 2 or 3 clear cash steps
        if (
          sameAccountFreight &&
          isSaleLike &&
          storedOpen !== null &&
          !Number.isNaN(storedOpen) &&
          storedClose !== null &&
          !Number.isNaN(storedClose)
        ) {
          const freightRecovered = Math.min(
            freightAmt,
            Math.max(0, paidTotal - goodsTotal)
          );
          const goodsCashIn = Math.min(paidTotal, goodsTotal);
          let cursor = storedOpen;

          // 1) Goods receipt
          const afterGoods = cursor + goodsCashIn;
          expanded.push({
            ...tx,
            row_kind: 'primary',
            row_key: tx.id,
            paid_amount: goodsCashIn.toFixed(2),
            total_amount: goodsTotal.toFixed(2),
            description:
              tx.description?.trim() ||
              (invoice
                ? `Sale goods received (${invoice})`
                : 'Sale goods received'),
            opening_balance: cursor.toFixed(2),
            closing_balance: afterGoods.toFixed(2),
          });
          cursor = afterGoods;

          // 2) Freight recovered from client (portion of paid above goods)
          if (freightRecovered > 0.001) {
            const afterRecovered = cursor + freightRecovered;
            expanded.push({
              ...tx,
              row_kind: 'freight_recovered',
              row_key: `${tx.id}-freight-in`,
              parent_transaction_id: tx.id,
              type: 'freight_recovered',
              paid_amount: freightRecovered.toFixed(2),
              total_amount: freightRecovered.toFixed(2),
              remaining_payment: '0.00',
              description: invoice
                ? `Freight recovered from client (${invoice})`
                : 'Freight recovered from client',
              source_account_id: null,
              source_account_name: null,
              source_account_number: null,
              source_account_type: null,
              destination_account_id: accountId,
              destination_account_name: (tx as any).destination_account_name || null,
              destination_account_number: (tx as any).destination_account_number || null,
              destination_account_type: (tx as any).destination_account_type || null,
              opening_balance: cursor.toFixed(2),
              closing_balance: afterRecovered.toFixed(2),
            });
            cursor = afterRecovered;
          }

          // 3) Freight paid to transporter
          const afterFreightOut = cursor - freightAmt;
          expanded.push({
            ...tx,
            row_kind: 'freight',
            row_key: `${tx.id}-freight`,
            parent_transaction_id: tx.id,
            type: 'freight_paid',
            paid_amount: freightAmt.toFixed(2),
            total_amount: freightAmt.toFixed(2),
            remaining_payment: '0.00',
            description: invoice
              ? `Freight paid to transporter (${parentLabel} · ${invoice})`
              : `Freight paid to transporter (${parentLabel})`,
            source_account_id: accountId,
            source_account_name: (tx as any).freight_source_account_name || null,
            source_account_number: (tx as any).freight_source_account_number || null,
            source_account_type: (tx as any).freight_source_account_type || null,
            destination_account_id: null,
            destination_account_name: null,
            destination_account_number: null,
            destination_account_type: null,
            opening_balance: cursor.toFixed(2),
            closing_balance: afterFreightOut.toFixed(2),
          });
          continue;
        }

        let primaryOpen: string | number | null = tx.opening_balance;
        let primaryClose: string | number | null = tx.closing_balance;
        let freightOpen: string | number | null = null;
        let freightClose: string | number | null = null;

        if (
          sameAccountFreight &&
          storedOpen !== null &&
          !Number.isNaN(storedOpen) &&
          storedClose !== null &&
          !Number.isNaN(storedClose)
        ) {
          // Non-sale (e.g. purchase): goods/payment step then freight out
          const afterGoods = storedClose + freightAmt;
          primaryOpen = storedOpen.toFixed(2);
          primaryClose = afterGoods.toFixed(2);
          freightOpen = afterGoods.toFixed(2);
          freightClose = storedClose.toFixed(2);
        } else if (!isPrimaryRole && isFreightRole) {
          freightOpen = tx.opening_balance;
          freightClose = tx.closing_balance;
        }

        if (isPrimaryRole) {
          expanded.push({
            ...tx,
            row_kind: 'primary',
            row_key: tx.id,
            opening_balance: primaryOpen,
            closing_balance: primaryClose,
          });
        }

        if (isFreightRole) {
          expanded.push({
            ...tx,
            row_kind: 'freight',
            row_key: `${tx.id}-freight`,
            parent_transaction_id: tx.id,
            type: 'freight_paid',
            paid_amount: freightAmt.toFixed(2),
            total_amount: freightAmt.toFixed(2),
            remaining_payment: '0.00',
            description: invoice
              ? `Freight paid to transporter (${parentLabel} · ${invoice})`
              : `Freight paid to transporter (${parentLabel})`,
            source_account_id: accountId,
            source_account_name: (tx as any).freight_source_account_name || null,
            source_account_number: (tx as any).freight_source_account_number || null,
            source_account_type: (tx as any).freight_source_account_type || null,
            destination_account_id: null,
            destination_account_name: null,
            destination_account_number: null,
            destination_account_type: null,
            opening_balance: freightOpen,
            closing_balance: freightClose,
          });
        }
      }

      // Oldest first: Deposit → Sale goods → Freight recovered → Freight paid (balances chain)
      return expanded;
    } catch (error) {
      console.error('Error in getAccountTransactions service:', error);
      throw error;
    }
  },

  // Get Trial Balance
  // Based on proper accounting principles: using ending balances and excluding transfers
  async getTrialBalance() {
    try {
      // DEBIT SIDE - Assets and Expenses

      // 1. Bank/Cash Accounts - DEBIT (positive balances only)
      // Using ending balances from accounts table (transfers are already reflected in balances)
      // Separate the capital account (Maknisa-Bank-ACC) from other accounts
      const allAccounts = await db
        .select({
          id: accounts.id,
          name: accounts.name,
          balance: accounts.balance,
        })
        .from(accounts)
        .where(eq(accounts.status, 'active'));

      // Find the capital account (Maknisa-Bank-ACC) - the account that received the initial deposit
      const capitalAccount = allAccounts.find(acc => 
        acc.name.toLowerCase().includes('maknisa') || 
        acc.name.toLowerCase().includes('bank-acc') ||
        acc.name.toLowerCase().includes('capital')
      ) || allAccounts.find(acc => parseFloat(String(acc.balance || 0)) > 0); // Fallback to largest balance

      const otherAccounts = allAccounts.filter(acc => 
        acc.id !== capitalAccount?.id &&
        parseFloat(String(acc.balance || 0)) > 0
      );

      const capitalAccountBalance = capitalAccount ? parseFloat(String(capitalAccount.balance || 0)) : 0;
      const otherAccountsTotal = otherAccounts.reduce((sum, acc) => sum + parseFloat(String(acc.balance || 0)), 0);

      const bankCashDebit = [
        ...(capitalAccount && capitalAccountBalance > 0 ? [{
          id: capitalAccount.id,
          name: capitalAccount.name,
          balance: capitalAccountBalance,
          isCapitalAccount: true,
        }] : []),
        ...otherAccounts.map(acc => ({
          id: acc.id,
          name: acc.name,
          balance: parseFloat(String(acc.balance || 0)),
          isCapitalAccount: false,
        })),
      ];

      const totalBankCashDebit = capitalAccountBalance + otherAccountsTotal;

      // 2. Account Receivables (positive balances - customers owe us) - DEBIT
      const accountReceivablesPositive = await db
        .select({
          id: accountReceivables.id,
          name: accountReceivables.name,
          balance: accountReceivables.balance,
        })
        .from(accountReceivables)
        .where(and(
          eq(accountReceivables.status, 'active'),
          gt(sql`CAST(${accountReceivables.balance} AS NUMERIC)`, 0)
        ));

      const totalARPositive = accountReceivablesPositive.reduce((sum, ar) => sum + parseFloat(String(ar.balance || 0)), 0);

      // 3. Advance to Suppliers - DEBIT (Asset)
      // Represented purely by negative A/P balances (vendors owe us because we paid them in advance)
      const accountPayablesNegative = await db
        .select({
          id: accountPayables.id,
          name: accountPayables.name,
          balance: accountPayables.balance,
        })
        .from(accountPayables)
        .where(and(
          eq(accountPayables.status, 'active'),
          lt(sql`CAST(${accountPayables.balance} AS NUMERIC)`, 0)
        ));

      const totalAdvanceToSuppliers = accountPayablesNegative.reduce(
        (sum, ap) => sum + Math.abs(parseFloat(String(ap.balance || 0))),
        0
      );

      const advanceToSuppliersList = accountPayablesNegative.map(ap => ({
        id: ap.id,
        name: ap.name,
        balance: Math.abs(parseFloat(String(ap.balance || 0))),
      }));

      // 4. Inventory Value - DEBIT (Asset)
      // Calculate from purchases minus purchase returns (matching user's calculation)
      const purchases = await db
        .select({
          total: sql<number>`COALESCE(SUM(CAST(${transactions.total_amount} AS NUMERIC)), 0)`,
        })
        .from(transactions)
        .where(
          inArray(transactions.type, [
            'purchase',
            'advance_purchase_inventory',
            'dispatch_purchase',
          ])
        );

      const purchaseReturns = await db
        .select({
          total: sql<number>`COALESCE(SUM(CAST(${transactions.total_amount} AS NUMERIC)), 0)`,
        })
        .from(transactions)
        .where(
          inArray(transactions.type, ['purchase_return', 'dispatch_purchase_return'])
        );

      const totalPurchases = parseFloat(String(purchases[0]?.total || 0));
      const totalPurchaseReturns = parseFloat(String(purchaseReturns[0]?.total || 0));

      // Inventory = goods only (purchases − returns). Vendor freight on the bill
      // is counted under Freight Paid (same as dashboard), not capitalized here.
      // Client dispatch profit_loss is also goods-only; inbound freight stays on
      // Freight Paid / Recovered (not embedded in dispatch sale margin).
      const totalInventory = totalPurchases - totalPurchaseReturns;

      // 5. Expenses - DEBIT (Operating Expenses)
      // Calculate each expense type separately
      const payrollExpenses = await db
        .select({
          total: sql<number>`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`,
        })
        .from(transactions)
        .where(eq(transactions.type, 'payroll'));

      const fixedUtilityExpenses = await db
        .select({
          total: sql<number>`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`,
        })
        .from(transactions)
        .where(eq(transactions.type, 'fixed_utility'));

      const fixedExpenseExpenses = await db
        .select({
          total: sql<number>`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`,
        })
        .from(transactions)
        .where(eq(transactions.type, 'fixed_expense'));

      const miscellaneousExpenses = await db
        .select({
          total: sql<number>`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`,
        })
        .from(transactions)
        .where(eq(transactions.type, 'miscellaneous'));

      const otherExpenses = await db
        .select({
          total: sql<number>`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`,
        })
        .from(transactions)
        .where(eq(transactions.type, 'other_expense'));

      const lostAndDamageExpenses = await db
        .select({
          total: sql<number>`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`,
        })
        .from(transactions)
        .where(eq(transactions.type, 'lost_and_damage'));

      // Freight Paid (gross): company cash to transporter OR vendor freight on purchase bill.
      const freightPaidResult = await db
        .select({
          total: sql<number>`COALESCE(SUM(CAST(${transactions.freight_amount} AS NUMERIC)), 0)`,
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
            )`
          )
        );

      // Dispatch settlements store company freight on profit_loss (freight_amount is 0).
      // Include ALL outbound/return rows with company PL < 0. Return client/vendor shares
      // are cash advances (BS only); company PL is the real freight expense.
      const settlementFreightResult = await db
        .select({
          total: sql<number>`COALESCE(SUM(ABS(CAST(${transactions.profit_loss} AS NUMERIC))), 0)`,
        })
        .from(transactions)
        .where(
          and(
            sql`CAST(${transactions.profit_loss} AS NUMERIC) < 0`,
            sql`${transactions.type} IN (
              'dispatch_return_freight_settlement',
              'dispatch_outbound_freight_settlement'
            )`
          )
        );

      // Sale freight billed to client (expense recovery / billed income):
      // - unpaid (freight_paid=false): on AR remaining
      // - company-paid (paid + source): cash out already in Freight Paid; client still reimburses → recover
      // Client-paid (paid, no source) is neither company expense nor recovery.
      // Return settlement remaining_payment is client AR (cash advance) — BS only, not recovery.
      // Includes dispatch_sale: dispatch goods margin is separate; this is the freight wash.
      const freightRecoveredResult = await db
        .select({
          total: sql<number>`COALESCE(SUM(CAST(${transactions.freight_amount} AS NUMERIC)), 0)`,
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
            )`
          )
        );

      const totalPayroll = parseFloat(String(payrollExpenses[0]?.total || 0));
      const totalFixedUtility = parseFloat(String(fixedUtilityExpenses[0]?.total || 0));
      const totalFixedExpense = parseFloat(String(fixedExpenseExpenses[0]?.total || 0));
      const totalMiscellaneous = parseFloat(String(miscellaneousExpenses[0]?.total || 0));
      const totalOtherExpense = parseFloat(String(otherExpenses[0]?.total || 0));
      const totalLostAndDamage = parseFloat(String(lostAndDamageExpenses[0]?.total || 0));
      const totalFreightPaidGross =
        parseFloat(String(freightPaidResult[0]?.total || 0)) +
        parseFloat(String(settlementFreightResult[0]?.total || 0));
      const totalFreightRecovered = parseFloat(
        String(freightRecoveredResult[0]?.total || 0)
      );
      const totalFreightPaid = Math.max(0, totalFreightPaidGross - totalFreightRecovered);
      // Unpaid sale freight with no matching company/vendor freight expense → credit income
      const totalFreightBilledIncome = Math.max(
        0,
        totalFreightRecovered - totalFreightPaidGross
      );
      
      const totalExpenses =
        totalPayroll +
        totalFixedUtility +
        totalFixedExpense +
        totalMiscellaneous +
        totalOtherExpense +
        totalLostAndDamage +
        totalFreightPaid;

      // CREDIT SIDE - Liabilities, Equity, and Revenue

      // 6. Account Payables (positive balances - we owe vendors) - CREDIT (Liability)
      const accountPayablesPositive = await db
        .select({
          id: accountPayables.id,
          name: accountPayables.name,
          balance: accountPayables.balance,
        })
        .from(accountPayables)
        .where(and(
          eq(accountPayables.status, 'active'),
          gt(sql`CAST(${accountPayables.balance} AS NUMERIC)`, 0)
        ));

      const totalAPPositive = accountPayablesPositive.reduce((sum, ap) => sum + parseFloat(String(ap.balance || 0)), 0);

      // 7. Account Receivables (negative balances - we owe customers) - CREDIT (Liability/Advance)
      const accountReceivablesNegative = await db
        .select({
          id: accountReceivables.id,
          name: accountReceivables.name,
          balance: accountReceivables.balance,
        })
        .from(accountReceivables)
        .where(and(
          eq(accountReceivables.status, 'active'),
          lt(sql`CAST(${accountReceivables.balance} AS NUMERIC)`, 0)
        ));

      const totalARNegative = accountReceivablesNegative.reduce((sum, ar) => sum + Math.abs(parseFloat(String(ar.balance || 0))), 0);

      // 8. Capital/Deposits - CREDIT (Equity)
      const deposits = await db
        .select({
          total: sql<number>`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`,
        })
        .from(transactions)
        .where(eq(transactions.type, 'deposit'));

      const totalDeposits = parseFloat(String(deposits[0]?.total || 0));

      // 9. Sales Revenue - CREDIT (Net Sales = Sales - Sale Returns)
      // NOTE: advance_sale_payment is NOT revenue - it's a liability (Advance from Customers)
      // Only actual sales (sale and advance_sale_inventory) are revenue
      const sales = await db
        .select({
          total: sql<number>`COALESCE(SUM(CAST(${transactions.total_amount} AS NUMERIC)), 0)`,
        })
        .from(transactions)
        .where(
          inArray(transactions.type, [
            'sale',
            'advance_sale_inventory',
            'dispatch_sale',
          ])
        );

      const saleReturns = await db
        .select({
          total: sql<number>`COALESCE(SUM(CAST(${transactions.total_amount} AS NUMERIC)), 0)`,
        })
        .from(transactions)
        .where(inArray(transactions.type, ['sale_return', 'dispatch_sale_return']));

      const totalSales = parseFloat(String(sales[0]?.total || 0));
      const totalSaleReturns = parseFloat(String(saleReturns[0]?.total || 0));
      const netSales = totalSales - totalSaleReturns;

      // Calculate totals
      // DEBIT SIDE: Assets + Expenses
      const totalDebit = totalBankCashDebit + totalARPositive + totalAdvanceToSuppliers + totalInventory + totalExpenses;

      // CREDIT SIDE: Liabilities + Equity + Revenue (+ unpaid sale freight income when not recovering expense)
      const totalCredit =
        totalAPPositive +
        totalARNegative +
        totalDeposits +
        netSales +
        totalFreightBilledIncome;

      // Difference (should be zero or very close to zero)
      const calculatedDifference = totalDebit - totalCredit;

      return {
        debit: {
          capitalAccount: capitalAccount && capitalAccountBalance > 0 ? {
            id: capitalAccount.id,
            name: capitalAccount.name,
            balance: capitalAccountBalance,
          } : null,
          otherBankCashAccounts: otherAccounts.map(acc => ({
            id: acc.id,
            name: acc.name,
            balance: parseFloat(String(acc.balance || 0)),
          })),
          accountReceivablesPositive: accountReceivablesPositive.map(ar => ({
            id: ar.id,
            name: ar.name,
            balance: parseFloat(String(ar.balance || 0)),
          })),
          advanceToSuppliers: advanceToSuppliersList,
          inventory: totalInventory,
          payrollExpense: totalPayroll,
          fixedUtilityExpense: totalFixedUtility,
          fixedExpense: totalFixedExpense,
          miscellaneousExpense: totalMiscellaneous,
          otherExpense: totalOtherExpense,
          lostAndDamageExpense: totalLostAndDamage,
          freightPaid: totalFreightPaid,
          freightPaidGross: totalFreightPaidGross,
          freightRecovered: totalFreightRecovered,
          freightExpense: totalFreightPaid, // alias — net freight (after client reimbursement)
          expenses: totalExpenses, // Total for backward compatibility
          total: totalDebit,
        },
        credit: {
          accountPayablesPositive: accountPayablesPositive.map(ap => ({
            id: ap.id,
            name: ap.name,
            balance: parseFloat(String(ap.balance || 0)),
          })),
          accountReceivablesNegative: accountReceivablesNegative.map(ar => ({
            id: ar.id,
            name: ar.name,
            balance: Math.abs(parseFloat(String(ar.balance || 0))),
          })),
          capital: totalDeposits,
          salesRevenue: netSales,
          freightBilledIncome: totalFreightBilledIncome,
          total: totalCredit,
        },
        difference: calculatedDifference,
        // Debug information to help identify discrepancies
        debug: {
          totalPurchases,
          totalPurchaseReturns,
          totalSales,
          totalSaleReturns,
          netSales,
          totalExpenses,
          totalFreightPaid,
          totalFreightPaidGross,
          totalFreightRecovered,
          totalFreightBilledIncome,
          breakdown: {
            debitComponents: {
              bankCash: totalBankCashDebit,
              arPositive: totalARPositive,
              advanceToSuppliers: totalAdvanceToSuppliers,
              inventory: totalInventory,
              payroll: totalPayroll,
              fixedUtility: totalFixedUtility,
              fixedExpense: totalFixedExpense,
              miscellaneous: totalMiscellaneous,
              otherExpense: totalOtherExpense,
              lostAndDamage: totalLostAndDamage,
              freightPaidGross: totalFreightPaidGross,
              freightRecovered: totalFreightRecovered,
              freightPaid: totalFreightPaid,
              totalExpenses: totalExpenses,
            },
            creditComponents: {
              apPositive: totalAPPositive,
              arNegative: totalARNegative,
              capital: totalDeposits,
              sales: netSales,
              freightBilledIncome: totalFreightBilledIncome,
            },
          },
        },
      };
    } catch (error) {
      console.error('Error in getTrialBalance service:', error);
      throw error;
    }
  }
};
