-- Add original_quantity, status, unit columns and rename quantity to available_quantity

-- 1) Add new columns
ALTER TABLE batch_inventory
  ADD COLUMN original_quantity DECIMAL(15,2),
  ADD COLUMN unit VARCHAR(50);

-- 2) Create enum type for status if not exists and add status column
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'batch_status') THEN
    CREATE TYPE batch_status AS ENUM ('active', 'exhausted', 'expired');
  END IF;
END$$;

ALTER TABLE batch_inventory
  ADD COLUMN status batch_status NOT NULL DEFAULT 'active';

-- 3) Rename quantity to available_quantity
ALTER TABLE batch_inventory
  RENAME COLUMN quantity TO available_quantity;

-- 4) Backfill original_quantity from available_quantity
UPDATE batch_inventory
SET original_quantity = available_quantity
WHERE original_quantity IS NULL;

-- 5) Backfill status based on available_quantity
UPDATE batch_inventory
SET status = 'exhausted'
WHERE available_quantity = 0;

UPDATE batch_inventory
SET status = 'active'
WHERE available_quantity > 0;

-- 6) Make original_quantity NOT NULL
ALTER TABLE batch_inventory
  ALTER COLUMN original_quantity SET NOT NULL,
  ALTER COLUMN original_quantity SET DEFAULT 0.00;



