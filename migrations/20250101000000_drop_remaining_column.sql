-- Migration: Drop 'remaining' column from transactions table
-- Date: 2025-01-01
-- Description: Migrate data from 'remaining' to 'remaining_payment' and drop 'remaining' column

BEGIN;

-- Step 1: Migrate data from 'remaining' to 'remaining_payment' where remaining_payment is NULL
-- This ensures we don't lose any data
UPDATE transactions
SET remaining_payment = remaining
WHERE remaining IS NOT NULL 
  AND remaining_payment IS NULL;

-- Step 2: Drop the 'remaining' column
ALTER TABLE transactions DROP COLUMN IF EXISTS remaining;

COMMIT;

