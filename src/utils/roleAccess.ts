/** Procure finance roles only — construction ST roles do not get finance ACL. */
export type UserRole = 'admin' | 'accountant' | 'purchaser' | 'seller';

export type ApiResource =
  | 'accounts'
  | 'accounts_write'
  | 'users'
  | 'masters'
  | 'purchases'
  | 'sales'
  | 'payments'
  | 'receipts'
  | 'ledgers'
  | 'purchaser_site_ledger'
  | 'transactions'
  | 'products';

const ROLE_API: Record<ApiResource, UserRole[]> = {
  accounts: ['admin', 'accountant'],
  accounts_write: ['admin'],
  users: ['admin'],
  masters: ['admin', 'accountant'],
  purchases: ['admin', 'accountant', 'purchaser'],
  sales: ['admin', 'accountant', 'seller'],
  payments: ['admin', 'accountant', 'purchaser'],
  receipts: ['admin', 'accountant', 'seller'],
  ledgers: ['admin', 'accountant'],
  purchaser_site_ledger: ['admin', 'accountant', 'purchaser'],
  transactions: ['admin', 'accountant', 'purchaser', 'seller'],
  products: ['admin', 'accountant', 'purchaser', 'seller'],
};

export function roleCanAccess(role: string | undefined, resource: ApiResource): boolean {
  if (!role) return false;
  return ROLE_API[resource].includes(role as UserRole);
}

export function shouldMaskAccountBalances(role: string | undefined): boolean {
  return role === 'accountant';
}

/** Strip cash/bank balance fields for accountant responses */
export function maskAccountRecord<T extends Record<string, any>>(account: T): T {
  return {
    ...account,
    balance: null,
    initial_balance: null,
  };
}

export function maskAccountsList<T extends Record<string, any>>(accounts: T[]): T[] {
  return accounts.map(maskAccountRecord);
}

export function maskAccountStats(stats: Record<string, any>): Record<string, any> {
  return {
    ...stats,
    totalBalance: null,
    balancesMasked: true,
  };
}
