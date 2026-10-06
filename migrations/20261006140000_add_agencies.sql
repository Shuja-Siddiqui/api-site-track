DO $$ BEGIN
  CREATE TYPE "agency_status" AS ENUM ('active', 'inactive');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "agencies" (
  "id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "agency_name" varchar(200) NOT NULL,
  "address" text,
  "city" varchar(100),
  "phone" varchar(30),
  "status" "agency_status" DEFAULT 'active' NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

ALTER TABLE "account_receivables"
  ADD COLUMN IF NOT EXISTS "agency_id" varchar REFERENCES "agencies"("id");

CREATE INDEX IF NOT EXISTS "idx_account_receivables_agency_id"
  ON "account_receivables" ("agency_id");
