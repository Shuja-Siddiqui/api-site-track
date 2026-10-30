import {
  accountReceivableCompanyBalances,
  companies,
  transactions,
} from '../shared/schema';
import { db } from '../db';
import { and, eq, inArray, sql, gt } from 'drizzle-orm';

const AP_OPEN_TYPES = [
  'purchase',
  'advance_purchase_inventory',
  'dispatch_purchase',
  'payable_advance',
] as const;

export type CompanyPartyBalanceRow = {
  company_id: string;
  company_name: string;
  ar_balance: number;
  ap_balance: number;
};

function money(v: unknown): number {
  const n = parseFloat(String(v ?? 0));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

/**
 * Company-wise AR (from per-company AR balances) and AP (open bill remaining on company txs).
 * Pass companyIds to restrict; omit/null = all companies.
 */
export async function getCompanyPartyBalances(companyIds?: string[] | null): Promise<{
  byCompany: CompanyPartyBalanceRow[];
  arPositive: number;
  arCredit: number;
  apPositive: number;
  apPrepaid: number;
  arCount: number;
  apCount: number;
}> {
  if (companyIds && companyIds.length === 0) {
    return {
      byCompany: [],
      arPositive: 0,
      arCredit: 0,
      apPositive: 0,
      apPrepaid: 0,
      arCount: 0,
      apCount: 0,
    };
  }

  let companyRows = await db
    .select({ id: companies.id, company_name: companies.company_name })
    .from(companies)
    .orderBy(companies.company_name);

  if (companyIds) {
    const allowed = new Set(companyIds);
    companyRows = companyRows.filter((c) => allowed.has(c.id));
  }

  const ids = companyRows.map((c) => c.id);
  if (ids.length === 0) {
    return {
      byCompany: [],
      arPositive: 0,
      arCredit: 0,
      apPositive: 0,
      apPrepaid: 0,
      arCount: 0,
      apCount: 0,
    };
  }

  const arRows = await db
    .select({
      company_id: accountReceivableCompanyBalances.company_id,
      total: sql<string>`COALESCE(SUM(${accountReceivableCompanyBalances.balance}), 0)`,
      ar_count: sql<number>`COUNT(DISTINCT ${accountReceivableCompanyBalances.account_receivable_id})`,
    })
    .from(accountReceivableCompanyBalances)
    .where(inArray(accountReceivableCompanyBalances.company_id, ids))
    .groupBy(accountReceivableCompanyBalances.company_id);

  const apRows = await db
    .select({
      company_id: transactions.company_id,
      total: sql<string>`COALESCE(SUM(CAST(${transactions.remaining_payment} AS NUMERIC)), 0)`,
      ap_count: sql<number>`COUNT(DISTINCT ${transactions.account_payable_id})`,
    })
    .from(transactions)
    .where(
      and(
        inArray(transactions.company_id, ids),
        inArray(transactions.type, AP_OPEN_TYPES as unknown as string[]),
        sql`${transactions.account_payable_id} IS NOT NULL`,
        gt(sql`CAST(${transactions.remaining_payment} AS NUMERIC)`, 0)
      )
    )
    .groupBy(transactions.company_id);

  const arMap = new Map(arRows.map((r) => [r.company_id, money(r.total)]));
  const apMap = new Map(
    apRows.map((r) => [r.company_id as string, money(r.total)])
  );

  const byCompany: CompanyPartyBalanceRow[] = companyRows.map((c) => ({
    company_id: c.id,
    company_name: c.company_name,
    ar_balance: arMap.get(c.id) ?? 0,
    ap_balance: apMap.get(c.id) ?? 0,
  }));

  let arPositive = 0;
  let arCredit = 0;
  let apPositive = 0;
  for (const row of byCompany) {
    if (row.ar_balance > 0) arPositive += row.ar_balance;
    else arCredit += Math.abs(row.ar_balance);
    if (row.ap_balance > 0) apPositive += row.ap_balance;
  }

  const arCountRow = await db
    .select({
      n: sql<number>`COUNT(DISTINCT ${accountReceivableCompanyBalances.account_receivable_id})`,
    })
    .from(accountReceivableCompanyBalances)
    .where(inArray(accountReceivableCompanyBalances.company_id, ids));

  const apCountRow = await db
    .select({
      n: sql<number>`COUNT(DISTINCT ${transactions.account_payable_id})`,
    })
    .from(transactions)
    .where(
      and(
        inArray(transactions.company_id, ids),
        inArray(transactions.type, AP_OPEN_TYPES as unknown as string[]),
        sql`${transactions.account_payable_id} IS NOT NULL`,
        gt(sql`CAST(${transactions.remaining_payment} AS NUMERIC)`, 0)
      )
    );

  return {
    byCompany,
    arPositive: money(arPositive),
    arCredit: money(arCredit),
    apPositive: money(apPositive),
    apPrepaid: 0,
    arCount: Number(arCountRow[0]?.n || 0),
    apCount: Number(apCountRow[0]?.n || 0),
  };
}
