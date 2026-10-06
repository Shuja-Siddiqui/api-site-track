ALTER TABLE "transactions"
ADD COLUMN IF NOT EXISTS "freight_amount" numeric(15, 2) NOT NULL DEFAULT 0.00;

ALTER TABLE "transactions"
ADD COLUMN IF NOT EXISTS "freight_paid" boolean NOT NULL DEFAULT false;

