-- Rename amount and total_payment columns for transactions, payables, and receivables

-- Transactions table: amount -> total_amount, total_payment -> paid_amount
ALTER TABLE transactions
  RENAME COLUMN amount TO total_amount;

ALTER TABLE transactions
  RENAME COLUMN total_payment TO paid_amount;

-- Payables table: amount -> total_amount, total_payment -> paid_amount
ALTER TABLE payables
  RENAME COLUMN amount TO total_amount;

ALTER TABLE payables
  RENAME COLUMN total_payment TO paid_amount;

-- Receivables table: amount -> total_amount, total_payment -> paid_amount
ALTER TABLE receivables
  RENAME COLUMN amount TO total_amount;

ALTER TABLE receivables
  RENAME COLUMN total_payment TO paid_amount;


