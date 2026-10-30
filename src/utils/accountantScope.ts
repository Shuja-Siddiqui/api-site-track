import type { Request } from 'express';
import { companiesService } from '../services/companiesService';

export type AccountantCompanyScope =
  | { scoped: false; companyIds: null }
  | { scoped: true; companyIds: string[] };

/**
 * Resolve company wall for accountants.
 * - Non-accountant → unrestricted
 * - Accountant with no companies assigned → unrestricted (safe rollout)
 * - Accountant with ≥1 company → scoped to those company IDs
 */
export async function getAccountantScope(
  user: Request['user'] | undefined
): Promise<AccountantCompanyScope> {
  if (!user || user.role !== 'accountant') {
    return { scoped: false, companyIds: null };
  }

  const companyIds = await companiesService.getAccessibleCompanyIdsForAccountant(user.userId);
  if (companyIds.length === 0) {
    return { scoped: false, companyIds: null };
  }

  return { scoped: true, companyIds };
}

/** Merge optional query company_id with accountant scope into service filters. */
export function mergeCompanyScopeFilters<T extends Record<string, unknown>>(
  filters: T,
  scope: AccountantCompanyScope
): T & { company_ids?: string[] } {
  if (!scope.scoped) {
    return filters;
  }

  const requested =
    typeof filters.company_id === 'string' && filters.company_id.trim()
      ? filters.company_id.trim()
      : null;

  if (requested) {
    if (!scope.companyIds.includes(requested)) {
      // Outside wall → empty result set
      return { ...filters, company_id: undefined, company_ids: [] };
    }
    return { ...filters, company_ids: undefined };
  }

  return { ...filters, company_ids: scope.companyIds };
}
