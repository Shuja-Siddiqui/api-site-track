-- Migration: Vendor to Account Payable
-- Run this SQL file directly against your database

BEGIN;

-- Step 1: Rename enum vendor_status to account_payable_status
ALTER TYPE vendor_status RENAME TO account_payable_status;

-- Step 2: Rename table vendors to account_payables
ALTER TABLE vendors RENAME TO account_payables;

-- Step 3: Rename table vendor_production_junction to account_payable_production_junction
ALTER TABLE vendor_production_junction RENAME TO account_payable_production_junction;

-- Step 4: Rename column vendor_id to account_payable_id in account_payable_production_junction
ALTER TABLE account_payable_production_junction RENAME COLUMN vendor_id TO account_payable_id;

-- Step 5: Rename table purchaser_vendor_junction to purchaser_account_payable_junction
ALTER TABLE purchaser_vendor_junction RENAME TO purchaser_account_payable_junction;

-- Step 6: Rename column vendor_id to account_payable_id in purchaser_account_payable_junction
ALTER TABLE purchaser_account_payable_junction RENAME COLUMN vendor_id TO account_payable_id;

-- Step 7: Rename column vendor_id to account_payable_id in transactions table
ALTER TABLE transactions RENAME COLUMN vendor_id TO account_payable_id;

-- Step 8: Rename column vendor_id to account_payable_id in payables table
ALTER TABLE payables RENAME COLUMN vendor_id TO account_payable_id;

-- Step 9: Rename column vendor_id to account_payable_id in receivables table
ALTER TABLE receivables RENAME COLUMN vendor_id TO account_payable_id;

COMMIT;

-- Step 10: Update transaction_type enum - change advance_vendor_payment to advance_account_payable_payment
-- IMPORTANT: This must be in a separate transaction because new enum values must be committed first
BEGIN;

-- First, add the new enum value (must be committed separately)
ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'advance_account_payable_payment';

COMMIT;

-- Step 11: Update existing records (in a new transaction after enum value is committed)
BEGIN;

UPDATE transactions 
SET type = 'advance_account_payable_payment' 
WHERE type = 'advance_vendor_payment';

-- Note: PostgreSQL doesn't support removing enum values directly
-- The old value 'advance_vendor_payment' will remain in the enum but won't be used

COMMIT;

