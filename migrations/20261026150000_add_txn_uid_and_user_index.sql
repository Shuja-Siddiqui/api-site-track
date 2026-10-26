-- Human-readable transaction UID (txn-26oct2026-000000) + indexes for creator lookup

ALTER TABLE "transactions"
  ADD COLUMN IF NOT EXISTS "txn_uid" varchar(32);

-- Backfill existing rows: per calendar day, sequence starts at 000000
WITH numbered AS (
  SELECT
    id,
    'txn-' || lower(to_char(created_at, 'DDmonYYYY')) || '-' ||
      lpad(((row_number() OVER (
        PARTITION BY (created_at::date)
        ORDER BY created_at ASC, id ASC
      )) - 1)::text, 6, '0') AS new_uid
  FROM transactions
  WHERE txn_uid IS NULL
)
UPDATE transactions t
SET txn_uid = n.new_uid
FROM numbered n
WHERE t.id = n.id;

ALTER TABLE "transactions"
  ALTER COLUMN "txn_uid" SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "transactions_txn_uid_unique"
  ON "transactions" ("txn_uid");

CREATE INDEX IF NOT EXISTS "transactions_user_id_idx"
  ON "transactions" ("user_id");

-- Allocate next txn_uid on insert when not provided (date rolls daily; seq resets per day)
CREATE OR REPLACE FUNCTION allocate_txn_uid()
RETURNS TRIGGER AS $$
DECLARE
  prefix text;
  next_seq integer;
BEGIN
  IF NEW.txn_uid IS NULL OR NEW.txn_uid = '' THEN
    prefix := 'txn-' || lower(to_char(COALESCE(NEW.created_at, now()), 'DDmonYYYY')) || '-';
    PERFORM pg_advisory_xact_lock(hashtext(prefix));
    SELECT COALESCE(MAX(CAST(RIGHT(txn_uid, 6) AS INTEGER)), -1) + 1
      INTO next_seq
      FROM transactions
      WHERE txn_uid LIKE prefix || '%';
    NEW.txn_uid := prefix || lpad(next_seq::text, 6, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS transactions_txn_uid_bi ON transactions;
CREATE TRIGGER transactions_txn_uid_bi
  BEFORE INSERT ON transactions
  FOR EACH ROW
  EXECUTE PROCEDURE allocate_txn_uid();
