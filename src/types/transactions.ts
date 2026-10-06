import { 
  Transaction, 
  InsertTransaction,
  TransactionProductJunction,
  InsertTransactionProductJunction,
  TransactionProductSaleJunction,
  InsertTransactionProductSaleJunction
} from '../shared/schema';

export interface TransactionWithRelations extends Transaction {
  source_account_name?: string;
  destination_account_name?: string;
  account_payable_name?: string;
  account_receivable_name?: string;
  purchaser_name?: string;
  product_name?: string;
  // Note: Transaction type from ../shared/schema already includes:
  // - remaining (decimal)
  // - profit_loss (decimal)
  // - user_id (varchar)
}

export interface TransactionFilters {
  search?: string;
  type?: string;
  account_payable_id?: string;
  account_receivable_id?: string;
  purchaser_id?: string;
  product_id?: string;
  source_account_id?: string;
  destination_account_id?: string;
  mode_of_payment?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
}

export interface TransactionStats {
  totalTransactions: number;
  totalAmount: number;
  averageAmount: number;
  maxAmount: number;
  minAmount: number;
  typeStats: Array<{
    type: string;
    count: number;
    totalAmount: number;
  }>;
  modeStats: Array<{
    mode_of_payment: string | null;
    count: number;
    totalAmount: number;
  }>;
}

export interface TransactionFormData {
  type: string;
  source_account_id?: string;
  destination_account_id?: string;
  total_amount?: string;
  opening_balance?: string;
  closing_balance?: string;
  description?: string;
  mode_of_payment?: string;
  quantity?: string;
  unit?: string;
  per_unit_rate?: string;
  paid_amount?: string;
  remaining_payment?: string;
  freight_amount?: string;
  freight_paid?: boolean;
  profit_loss?: string; // NEW: Profit/loss for sales (can be negative)
  user_id?: string; // NEW: User who created the transaction
  date?: string;
  account_payable_id?: string;
  account_receivable_id?: string;
  purchaser_id?: string;
  product_id?: string;
  inventory_history_id?: string; // TODO: Remove after migration
  sale_profit?: string;
}

export const TRANSACTION_TYPES = [
  { value: 'deposit', label: 'Deposit' },
  { value: 'transfer', label: 'Transfer' },
  { value: 'purchase', label: 'Purchase' },
  { value: 'purchase_return', label: 'Purchase Return' },
  { value: 'sale', label: 'Sale' },
  { value: 'sale_return', label: 'Sale Return' },
  { value: 'advance_purchase_inventory', label: 'Advance Purchase Inventory' },
  { value: 'advance_sale_payment', label: 'Advance Sale Payment' },
  { value: 'advance_purchase_payment', label: 'Advance Purchase Payment' },
  { value: 'advance_sale_inventory', label: 'Advance Sale Inventory' },
  { value: 'asset_purchase', label: 'Asset Purchase' },
  { value: 'loan', label: 'Loan' },
  { value: 'loan_return', label: 'Loan Return' },
  { value: 'other_expense', label: 'Other Expense' },
  { value: 'lost_and_damage', label: 'Lost and Damage' },
  { value: 'pay_able', label: 'Payable' },
  { value: 'receive_able', label: 'Receivable' },
  { value: 'payable_advance', label: 'Payable Advance' },
  { value: 'receivable_advance', label: 'Receivable Advance' },
] as const;

export const MODE_OF_PAYMENT_OPTIONS = [
  { value: 'check', label: 'Check' },
  { value: 'cash', label: 'Cash' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'pay_order', label: 'Pay Order' },
] as const;

export type TransactionType = typeof TRANSACTION_TYPES[number]['value'];
export type ModeOfPayment = typeof MODE_OF_PAYMENT_OPTIONS[number]['value'];

// Extended junction interfaces with additional fields
export interface TransactionProductJunctionExtended extends TransactionProductJunction {
  product_name?: string;
  product_brand?: string;
  product_unit?: string;
  product_current_price?: string | number;
  batch_number?: string;
  batch_available_quantity?: string | number;
}

// Extended sale junction interface
export interface TransactionProductSaleJunctionExtended extends TransactionProductSaleJunction {
  product_name?: string;
  batch_number?: string;
  transaction_product?: TransactionProductJunctionExtended;
}
