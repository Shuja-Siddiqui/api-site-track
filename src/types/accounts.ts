import { Account, InsertAccount } from '../shared/schema';

// Request types for accounts
export interface CreateAccountRequest {
  name: string;
  account_number: string;
  handler?: string;
  account_type: 'petty' | 'bank' | 'cash';
  balance?: number;
  status?: 'active' | 'inactive';
  city?: string;
}

export interface UpdateAccountRequest {
  name?: string;
  account_number?: string;
  handler?: string;
  account_type?: 'petty' | 'bank' | 'cash';
  balance?: number;
  status?: 'active' | 'inactive';
  city?: string;
}

export interface AccountFilters {
  search?: string;
  status?: 'active' | 'inactive';
  account_type?: 'petty' | 'bank' | 'cash';
  page?: number;
  limit?: number;
}

// Response types for accounts
export interface AccountResponse {
  success: boolean;
  data?: Account | Account[];
  message?: string;
  count?: number;
  errors?: Array<{
    field: string;
    message: string;
    code: string;
  }>;
}

export interface AccountStatsResponse {
  success: boolean;
  data?: {
    totalAccounts: number;
    activeAccounts: number;
    inactiveAccounts: number;
    totalBalance: number;
    averageBalance: number;
    maxBalance: number;
    minBalance: number;
    accountTypes: Array<{
      account_type: string;
      count: number;
    }>;
  };
  message?: string;
}

// Service method types
export interface AccountsService {
  getAllAccounts(filters?: AccountFilters): Promise<Account[]>;
  getAccountStats(): Promise<AccountStatsResponse['data']>;
  getAccountById(id: string): Promise<Account | null>;
  createAccount(accountData: InsertAccount): Promise<Account>;
  updateAccount(id: string, accountData: Partial<InsertAccount>): Promise<Account | null>;
  deleteAccount(id: string): Promise<boolean>;
  getAccountsByType(accountType: 'petty' | 'bank' | 'cash'): Promise<Account[]>;
  getAccountsByStatus(status: 'active' | 'inactive'): Promise<Account[]>;
  searchAccounts(searchTerm: string): Promise<Account[]>;
}

