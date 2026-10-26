-- Link login users (role=purchaser) to purchasers 1:1
ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "purchaser_id" varchar;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'users_purchaser_id_purchasers_id_fk'
  ) THEN
    ALTER TABLE "users"
      ADD CONSTRAINT "users_purchaser_id_purchasers_id_fk"
      FOREIGN KEY ("purchaser_id") REFERENCES "public"."purchasers"("id")
      ON DELETE SET NULL ON UPDATE NO ACTION;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "users_purchaser_id_unique"
  ON "users" ("purchaser_id")
  WHERE "purchaser_id" IS NOT NULL;
