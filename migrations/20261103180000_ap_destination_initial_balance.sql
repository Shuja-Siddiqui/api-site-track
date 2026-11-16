-- Migration opening amount per AP destination bucket (warehouse / AR site).
-- Additive only; does not change existing balance values.
ALTER TABLE account_payable_destination_balances
  ADD COLUMN IF NOT EXISTS initial_balance numeric(15, 2) NOT NULL DEFAULT 0.00;
