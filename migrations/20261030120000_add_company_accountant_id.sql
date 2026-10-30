-- Option B: 1 accountant → N companies; each company → 0|1 accountant
ALTER TABLE companies
  ADD COLUMN IF NOT EXISTS accountant_id varchar;

CREATE INDEX IF NOT EXISTS companies_accountant_id_idx
  ON companies (accountant_id)
  WHERE accountant_id IS NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'companies_accountant_id_fkey'
  ) THEN
    ALTER TABLE companies
      ADD CONSTRAINT companies_accountant_id_fkey
      FOREIGN KEY (accountant_id) REFERENCES users(id)
      ON DELETE SET NULL;
  END IF;
END $$;
