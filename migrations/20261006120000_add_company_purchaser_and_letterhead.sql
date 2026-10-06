-- Wave 1: Companies 1:1 purchaser + letterhead key for prints
ALTER TABLE companies
  ADD COLUMN IF NOT EXISTS letterhead_key varchar(100),
  ADD COLUMN IF NOT EXISTS purchaser_id varchar;

CREATE UNIQUE INDEX IF NOT EXISTS companies_purchaser_id_unique
  ON companies (purchaser_id)
  WHERE purchaser_id IS NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'companies_purchaser_id_fkey'
  ) THEN
    ALTER TABLE companies
      ADD CONSTRAINT companies_purchaser_id_fkey
      FOREIGN KEY (purchaser_id) REFERENCES purchasers(id)
      ON DELETE SET NULL;
  END IF;
END $$;
