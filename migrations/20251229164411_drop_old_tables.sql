-- Migration: Drop old tables (inventory_history, payables, receivables) and remove inventory_history_id column
-- This migration completes Phase 1 of the schema refactoring

-- Step 1: Drop foreign key constraint on transaction_product_junction.inventory_history_id
-- (if it exists) - Find and drop the actual constraint name dynamically
DO $$ 
DECLARE
    constraint_name_var TEXT;
BEGIN
    -- Find the actual constraint name
    SELECT constraint_name INTO constraint_name_var
    FROM information_schema.table_constraints 
    WHERE table_name = 'transaction_product_junction'
    AND constraint_type = 'FOREIGN KEY'
    AND constraint_name LIKE '%inventory_history%';
    
    -- Drop the constraint if it exists
    IF constraint_name_var IS NOT NULL THEN
        EXECUTE format('ALTER TABLE transaction_product_junction DROP CONSTRAINT IF EXISTS %I', constraint_name_var);
    END IF;
END $$;

-- Step 2: Remove inventory_history_id column from transaction_product_junction
ALTER TABLE transaction_product_junction 
DROP COLUMN IF EXISTS inventory_history_id;

-- Step 3: Drop foreign key constraints on payables and receivables tables
-- (if they exist, to avoid constraint errors when dropping tables)
DO $$ 
BEGIN
    -- Drop payables foreign keys
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE table_name = 'payables' 
        AND constraint_type = 'FOREIGN KEY'
    ) THEN
        ALTER TABLE payables DROP CONSTRAINT IF EXISTS payables_account_payable_id_account_payables_id_fk;
        ALTER TABLE payables DROP CONSTRAINT IF EXISTS payables_transaction_id_transactions_id_fk;
    END IF;
    
    -- Drop receivables foreign keys
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE table_name = 'receivables' 
        AND constraint_type = 'FOREIGN KEY'
    ) THEN
        ALTER TABLE receivables DROP CONSTRAINT IF EXISTS receivables_account_receivable_id_account_receivables_id_fk;
        ALTER TABLE receivables DROP CONSTRAINT IF EXISTS receivables_transaction_id_transactions_id_fk;
    END IF;
    
    -- Drop inventory_history foreign keys
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE table_name = 'inventory_history' 
        AND constraint_type = 'FOREIGN KEY'
    ) THEN
        ALTER TABLE inventory_history DROP CONSTRAINT IF EXISTS inventory_history_product_id_products_inventory_id_fk;
        ALTER TABLE inventory_history DROP CONSTRAINT IF EXISTS inventory_history_transaction_id_transactions_id_fk;
        ALTER TABLE inventory_history DROP CONSTRAINT IF EXISTS inventory_history_batch_id_batch_inventory_id_fk;
    END IF;
END $$;

-- Step 4: Drop the old tables
DROP TABLE IF EXISTS payables CASCADE;
DROP TABLE IF EXISTS receivables CASCADE;
DROP TABLE IF EXISTS inventory_history CASCADE;

-- Step 5: Drop enum types if they're no longer used (optional, can be kept for backward compatibility)
-- Note: Keeping payable_status and receivable_status enums as they might be referenced elsewhere
-- DROP TYPE IF EXISTS payable_status CASCADE;
-- DROP TYPE IF EXISTS receivable_status CASCADE;

-- Migration complete
-- All data has been migrated to transactions table and transaction_product_junction table
-- The new structure uses:
--   - transactions.remaining for payable/receivable balances
--   - transactions.profit_loss for sale profit/loss tracking
--   - transaction_product_junction.quantity_before/quantity_after for inventory tracking
--   - transaction_product_sale_junction for sale-specific profit/loss tracking

