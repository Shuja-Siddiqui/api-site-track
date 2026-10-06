-- Purchase dispatch logistics: stock destination on transactions + batch location

DO $$ BEGIN
  CREATE TYPE "stock_destination" AS ENUM ('warehouse', 'client');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "batch_location" AS ENUM ('warehouse', 'at_client');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

ALTER TABLE "transactions"
ADD COLUMN IF NOT EXISTS "stock_destination" "stock_destination" NOT NULL DEFAULT 'warehouse';

ALTER TABLE "batch_inventory"
ADD COLUMN IF NOT EXISTS "location" "batch_location" NOT NULL DEFAULT 'warehouse';

ALTER TABLE "batch_inventory"
ADD COLUMN IF NOT EXISTS "location_account_receivable_id" varchar;

DO $$ BEGIN
  ALTER TABLE "batch_inventory"
    ADD CONSTRAINT "batch_inventory_location_account_receivable_id_account_receivables_id_fk"
    FOREIGN KEY ("location_account_receivable_id")
    REFERENCES "public"."account_receivables"("id")
    ON DELETE no action ON UPDATE no action;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
