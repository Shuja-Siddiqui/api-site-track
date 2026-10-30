import type { Request } from 'express';
import { eq } from 'drizzle-orm';
import { db } from '../db';
import { users } from '../shared/schema';
import { companiesService } from '../services/companiesService';
import {
  getAccountantScope,
  mergeCompanyScopeFilters,
  type AccountantCompanyScope,
} from './accountantScope';

export type PurchaserCompanyScope =
  | { scoped: false; companyIds: null; purchaserId: null }
  | { scoped: true; companyIds: string[]; purchaserId: string };

export type RoleCompanyScope =
  | (AccountantCompanyScope & { kind: 'accountant' | 'none'; purchaserId: null })
  | (PurchaserCompanyScope & { kind: 'purchaser' });

/**
 * Resolve company wall for purchasers (fail-closed).
 * - Non-purchaser → unrestricted (other roles unchanged)
 * - Purchaser missing users.purchaser_id or 0 companies → scoped empty
 * - Purchaser with ≥1 company → those company IDs + purchaserId
 */
export async function getPurchaserScope(
  user: Request['user'] | undefined
): Promise<PurchaserCompanyScope> {
  if (!user || user.role !== 'purchaser') {
    return { scoped: false, companyIds: null, purchaserId: null };
  }

  const [row] = await db
    .select({ purchaser_id: users.purchaser_id })
    .from(users)
    .where(eq(users.id, user.userId))
    .limit(1);

  const purchaserId = row?.purchaser_id?.trim() || null;
  if (!purchaserId) {
    return { scoped: true, companyIds: [], purchaserId: '' };
  }

  const companyIds = await companiesService.getAccessibleCompanyIdsForPurchaser(purchaserId);
  return { scoped: true, companyIds, purchaserId };
}

/**
 * Accountant wall first (unchanged), else purchaser wall.
 * Roles are mutually exclusive; non-scoped roles stay unrestricted.
 */
export async function getRoleCompanyScope(
  user: Request['user'] | undefined
): Promise<RoleCompanyScope> {
  const accountant = await getAccountantScope(user);
  if (accountant.scoped) {
    return { ...accountant, kind: 'accountant', purchaserId: null };
  }
  if (user?.role === 'purchaser') {
    const purchaser = await getPurchaserScope(user);
    return { ...purchaser, kind: 'purchaser' };
  }
  return { scoped: false, companyIds: null, kind: 'none', purchaserId: null };
}

export { mergeCompanyScopeFilters };

/** Company wall + force purchaser_id when purchaser-scoped. */
export function mergePurchaserScopeFilters<T extends Record<string, unknown>>(
  filters: T,
  scope: RoleCompanyScope | PurchaserCompanyScope | AccountantCompanyScope
): T & { company_ids?: string[]; purchaser_id?: string } {
  const withCompany = mergeCompanyScopeFilters(filters, scope as AccountantCompanyScope);
  const purchaserId =
    'purchaserId' in scope && scope.scoped && scope.purchaserId
      ? scope.purchaserId
      : null;
  if (purchaserId) {
    return { ...withCompany, purchaser_id: purchaserId };
  }
  return withCompany;
}
