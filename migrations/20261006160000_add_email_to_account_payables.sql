-- Add email to account payables (Wave 4 UI)
ALTER TABLE account_payables
ADD COLUMN IF NOT EXISTS email VARCHAR(255);
