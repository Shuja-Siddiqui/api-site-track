-- Merge Site Tracking User scalar fields into Procure `users`.
-- Keep existing Procure columns/types; add only missing ST columns.

ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "cnic" varchar(30) DEFAULT '' NOT NULL;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "gender" varchar(20) DEFAULT '' NOT NULL;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "purchaser_all_products" boolean DEFAULT false NOT NULL;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "already_assigned" boolean DEFAULT false NOT NULL;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "is_edit" boolean DEFAULT false NOT NULL;
