-- Purchase company scope: purchaser may cover many companies; store which company on the txn
ALTER TABLE transactions
  ADD COLUMN IF NOT EXISTS company_id varchar;

CREATE INDEX IF NOT EXISTS transactions_company_id_idx
  ON transactions (company_id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'transactions_company_id_fkey'
  ) THEN
    ALTER TABLE transactions
      ADD CONSTRAINT transactions_company_id_fkey
      FOREIGN KEY (company_id) REFERENCES companies(id)
      ON DELETE SET NULL;
  END IF;
END $$;
