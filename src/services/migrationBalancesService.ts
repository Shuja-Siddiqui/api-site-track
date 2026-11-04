/**
 * Admin-only helpers for client cutover: set AP destination / AR company
 * opening balances and keep master AP/AR balance = sum of child rows.
 */
import {
  accountPayables,
  accountPayableDestinationBalances,
  accountReceivables,
  accountReceivableCompanyBalances,
} from '../shared/schema';
import { db } from '../db';
import { eq, and, isNull, sql } from 'drizzle-orm';
import { listArCompanyBalances } from './accountReceivablesService';

function parseMoney(value: unknown): number {
  if (value === null || value === undefined || value === '') return 0;
  const n = parseFloat(String(value));
  return Number.isFinite(n) ? n : 0;
}

function money(n: number): string {
  return (Math.round(n * 100) / 100).toFixed(2);
}

export type MigrationApDestinationInput = {
  destination: 'warehouse' | 'site';
  account_receivable_id?: string | null;
  initial_balance: string | number;
  balance: string | number;
};

export type MigrationArCompanyInput = {
  company_id: string;
  initial_balance: string | number;
  balance: string | number;
};

export const migrationBalancesService = {
  async listApDestinations(accountPayableId: string) {
    const ap = await db
      .select({
        id: accountPayables.id,
        name: accountPayables.name,
        balance: accountPayables.balance,
        initial_balance: accountPayables.initial_balance,
      })
      .from(accountPayables)
      .where(eq(accountPayables.id, accountPayableId))
      .limit(1);
    if (!ap[0]) throw new Error('Account Payable not found');

    const rows = await db
      .select({
        id: accountPayableDestinationBalances.id,
        destination: accountPayableDestinationBalances.destination,
        account_receivable_id: accountPayableDestinationBalances.account_receivable_id,
        ar_name: accountReceivables.name,
        initial_balance: accountPayableDestinationBalances.initial_balance,
        balance: accountPayableDestinationBalances.balance,
      })
      .from(accountPayableDestinationBalances)
      .leftJoin(
        accountReceivables,
        eq(accountPayableDestinationBalances.account_receivable_id, accountReceivables.id)
      )
      .where(eq(accountPayableDestinationBalances.account_payable_id, accountPayableId));

    const warehouse = rows.find((r) => r.destination === 'warehouse') || null;
    const sites = rows
      .filter((r) => r.destination === 'site')
      .sort((a, b) => String(a.ar_name || '').localeCompare(String(b.ar_name || '')));

    return {
      account_payable: ap[0],
      warehouse: warehouse
        ? {
            id: warehouse.id,
            destination: 'warehouse' as const,
            account_receivable_id: null as string | null,
            name: 'Warehouse',
            initial_balance: warehouse.initial_balance,
            balance: warehouse.balance,
          }
        : {
            id: null as string | null,
            destination: 'warehouse' as const,
            account_receivable_id: null as string | null,
            name: 'Warehouse',
            initial_balance: '0.00',
            balance: '0.00',
          },
      sites: sites.map((s) => ({
        id: s.id,
        destination: 'site' as const,
        account_receivable_id: s.account_receivable_id,
        name: s.ar_name || 'Unknown site',
        initial_balance: s.initial_balance,
        balance: s.balance,
      })),
    };
  },

  async putApDestinations(
    accountPayableId: string,
    destinations: MigrationApDestinationInput[]
  ) {
    const ap = await db
      .select({ id: accountPayables.id })
      .from(accountPayables)
      .where(eq(accountPayables.id, accountPayableId))
      .limit(1);
    if (!ap[0]) throw new Error('Account Payable not found');

    const normalized: MigrationApDestinationInput[] = [];
    let hasWarehouse = false;
    for (const d of destinations) {
      if (d.destination === 'warehouse') {
        hasWarehouse = true;
        normalized.push({
          destination: 'warehouse',
          account_receivable_id: null,
          initial_balance: d.initial_balance,
          balance: d.balance,
        });
      } else {
        const arId = String(d.account_receivable_id || '').trim();
        if (!arId) throw new Error('account_receivable_id required for site destination');
        normalized.push({
          destination: 'site',
          account_receivable_id: arId,
          initial_balance: d.initial_balance,
          balance: d.balance,
        });
      }
    }
    if (!hasWarehouse) {
      normalized.unshift({
        destination: 'warehouse',
        account_receivable_id: null,
        initial_balance: 0,
        balance: 0,
      });
    }

    await db.transaction(async (tx) => {
      const keepSiteIds = new Set(
        normalized
          .filter((d) => d.destination === 'site')
          .map((d) => String(d.account_receivable_id))
      );

      const existing = await tx
        .select()
        .from(accountPayableDestinationBalances)
        .where(eq(accountPayableDestinationBalances.account_payable_id, accountPayableId));

      for (const row of existing) {
        if (row.destination === 'site' && row.account_receivable_id) {
          if (!keepSiteIds.has(row.account_receivable_id)) {
            await tx
              .delete(accountPayableDestinationBalances)
              .where(eq(accountPayableDestinationBalances.id, row.id));
          }
        }
      }

      for (const d of normalized) {
        const ib = money(parseMoney(d.initial_balance));
        const bal = money(parseMoney(d.balance));
        if (d.destination === 'warehouse') {
          const [wh] = await tx
            .select()
            .from(accountPayableDestinationBalances)
            .where(
              and(
                eq(accountPayableDestinationBalances.account_payable_id, accountPayableId),
                eq(accountPayableDestinationBalances.destination, 'warehouse'),
                isNull(accountPayableDestinationBalances.account_receivable_id)
              )
            )
            .limit(1);
          if (wh) {
            await tx
              .update(accountPayableDestinationBalances)
              .set({
                initial_balance: ib,
                balance: bal,
                updated_at: sql`now()`,
              })
              .where(eq(accountPayableDestinationBalances.id, wh.id));
          } else {
            await tx.insert(accountPayableDestinationBalances).values({
              account_payable_id: accountPayableId,
              destination: 'warehouse',
              account_receivable_id: null,
              initial_balance: ib,
              balance: bal,
            });
          }
        } else {
          const arId = String(d.account_receivable_id);
          const [site] = await tx
            .select()
            .from(accountPayableDestinationBalances)
            .where(
              and(
                eq(accountPayableDestinationBalances.account_payable_id, accountPayableId),
                eq(accountPayableDestinationBalances.destination, 'site'),
                eq(accountPayableDestinationBalances.account_receivable_id, arId)
              )
            )
            .limit(1);
          if (site) {
            await tx
              .update(accountPayableDestinationBalances)
              .set({
                initial_balance: ib,
                balance: bal,
                updated_at: sql`now()`,
              })
              .where(eq(accountPayableDestinationBalances.id, site.id));
          } else {
            await tx.insert(accountPayableDestinationBalances).values({
              account_payable_id: accountPayableId,
              destination: 'site',
              account_receivable_id: arId,
              initial_balance: ib,
              balance: bal,
            });
          }
        }
      }

      const sumRows = await tx
        .select({
          bal: sql<string>`COALESCE(SUM(${accountPayableDestinationBalances.balance}), 0)`,
          ib: sql<string>`COALESCE(SUM(${accountPayableDestinationBalances.initial_balance}), 0)`,
        })
        .from(accountPayableDestinationBalances)
        .where(eq(accountPayableDestinationBalances.account_payable_id, accountPayableId));

      await tx
        .update(accountPayables)
        .set({
          balance: money(parseMoney(sumRows[0]?.bal)),
          initial_balance: money(parseMoney(sumRows[0]?.ib)),
          updated_at: sql`now()`,
        })
        .where(eq(accountPayables.id, accountPayableId));
    });

    return this.listApDestinations(accountPayableId);
  },

  async listArCompanyBalancesForMigration(accountReceivableId: string) {
    const ar = await db
      .select({
        id: accountReceivables.id,
        name: accountReceivables.name,
        balance: accountReceivables.balance,
        initial_balance: accountReceivables.initial_balance,
      })
      .from(accountReceivables)
      .where(eq(accountReceivables.id, accountReceivableId))
      .limit(1);
    if (!ar[0]) throw new Error('Account Receivable not found');

    const rows = await listArCompanyBalances(accountReceivableId);
    return {
      account_receivable: ar[0],
      companies: rows,
    };
  },

  async putArCompanyBalances(
    accountReceivableId: string,
    companyBalances: MigrationArCompanyInput[]
  ) {
    const ar = await db
      .select({ id: accountReceivables.id })
      .from(accountReceivables)
      .where(eq(accountReceivables.id, accountReceivableId))
      .limit(1);
    if (!ar[0]) throw new Error('Account Receivable not found');

    const keep = new Set(
      companyBalances.map((c) => String(c.company_id).trim()).filter(Boolean)
    );
    if (keep.size !== companyBalances.length) {
      throw new Error('Each row needs a company_id');
    }

    await db.transaction(async (tx) => {
      const existing = await tx
        .select()
        .from(accountReceivableCompanyBalances)
        .where(
          eq(accountReceivableCompanyBalances.account_receivable_id, accountReceivableId)
        );

      for (const row of existing) {
        if (!keep.has(row.company_id)) {
          await tx
            .delete(accountReceivableCompanyBalances)
            .where(eq(accountReceivableCompanyBalances.id, row.id));
        }
      }

      for (const c of companyBalances) {
        const companyId = String(c.company_id).trim();
        const ib = money(parseMoney(c.initial_balance));
        const bal = money(parseMoney(c.balance));
        const [found] = await tx
          .select()
          .from(accountReceivableCompanyBalances)
          .where(
            and(
              eq(accountReceivableCompanyBalances.account_receivable_id, accountReceivableId),
              eq(accountReceivableCompanyBalances.company_id, companyId)
            )
          )
          .limit(1);
        if (found) {
          await tx
            .update(accountReceivableCompanyBalances)
            .set({
              initial_balance: ib,
              balance: bal,
              updated_at: sql`now()`,
            })
            .where(eq(accountReceivableCompanyBalances.id, found.id));
        } else {
          await tx.insert(accountReceivableCompanyBalances).values({
            account_receivable_id: accountReceivableId,
            company_id: companyId,
            initial_balance: ib,
            balance: bal,
          });
        }
      }

      const sumRows = await tx
        .select({
          bal: sql<string>`COALESCE(SUM(${accountReceivableCompanyBalances.balance}), 0)`,
          ib: sql<string>`COALESCE(SUM(${accountReceivableCompanyBalances.initial_balance}), 0)`,
        })
        .from(accountReceivableCompanyBalances)
        .where(
          eq(accountReceivableCompanyBalances.account_receivable_id, accountReceivableId)
        );

      await tx
        .update(accountReceivables)
        .set({
          balance: money(parseMoney(sumRows[0]?.bal)),
          initial_balance: money(parseMoney(sumRows[0]?.ib)),
          updated_at: sql`now()`,
        })
        .where(eq(accountReceivables.id, accountReceivableId));
    });

    return this.listArCompanyBalancesForMigration(accountReceivableId);
  },
};
