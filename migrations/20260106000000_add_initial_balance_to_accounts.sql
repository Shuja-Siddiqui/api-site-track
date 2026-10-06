-- Add initial_balance column to account_payables table
ALTER TABLE account_payables 
ADD COLUMN initial_balance DECIMAL(15, 2);

-- Add initial_balance column to account_receivables table
ALTER TABLE account_receivables 
ADD COLUMN initial_balance DECIMAL(15, 2);
