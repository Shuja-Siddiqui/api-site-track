-- Freight paid: cash/bank account that paid freight for the batch
ALTER TABLE "transactions"
  ADD COLUMN IF NOT EXISTS "freight_source_account_id" varchar;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'transactions_freight_source_account_id_accounts_id_fk'
  ) THEN
    ALTER TABLE "transactions"
      ADD CONSTRAINT "transactions_freight_source_account_id_accounts_id_fk"
      FOREIGN KEY ("freight_source_account_id") REFERENCES "public"."accounts"("id")
      ON DELETE no action ON UPDATE no action;
  END IF;
END $$;
