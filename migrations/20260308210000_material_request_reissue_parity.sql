-- Material request ST parity: reissue stages + durable receiving-issue fields.
-- Additive only (site-ops). Safe to re-run.

DO $$ BEGIN
  ALTER TYPE st_stage_name ADD VALUE IF NOT EXISTS 'PURCHASER_REISSUE';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TYPE st_stage_name ADD VALUE IF NOT EXISTS 'RECEIVING_REISSUE';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- PG versions without IF NOT EXISTS on ADD VALUE: try plain add (ignore if exists).
DO $$ BEGIN
  ALTER TYPE st_stage_name ADD VALUE 'PURCHASER_REISSUE';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TYPE st_stage_name ADD VALUE 'RECEIVING_REISSUE';
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE material_requests
  ADD COLUMN IF NOT EXISTS re_released_qty double precision,
  ADD COLUMN IF NOT EXISTS re_received_qty double precision,
  ADD COLUMN IF NOT EXISTS received_in_good_condition boolean,
  ADD COLUMN IF NOT EXISTS receiving_issue_reason text,
  ADD COLUMN IF NOT EXISTS extra_stage_wise_qty jsonb;
