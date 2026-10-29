-- Per-company opening/current balances for each Account Receivable
CREATE TABLE IF NOT EXISTS account_receivable_company_balances (
  id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
  account_receivable_id varchar NOT NULL REFERENCES account_receivables(id) ON DELETE CASCADE,
  company_id varchar NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
  initial_balance numeric(15, 2) NOT NULL DEFAULT 0.00,
  balance numeric(15, 2) NOT NULL DEFAULT 0.00,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS ar_company_balances_ar_company_uidx
  ON account_receivable_company_balances (account_receivable_id, company_id);

CREATE INDEX IF NOT EXISTS ar_company_balances_ar_id_idx
  ON account_receivable_company_balances (account_receivable_id);

CREATE INDEX IF NOT EXISTS ar_company_balances_company_id_idx
  ON account_receivable_company_balances (company_id);
