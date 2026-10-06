-- Database Migration Testing Script
-- Run this after migration to verify everything is correct

-- ============================================
-- 1. Verify Old Tables Are Dropped
-- ============================================
-- Should return 0 rows
SELECT 
    'Old tables check' AS test_name,
    COUNT(*) AS tables_found,
    CASE 
        WHEN COUNT(*) = 0 THEN '✅ PASS - All old tables dropped'
        ELSE '❌ FAIL - Old tables still exist'
    END AS result
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('inventory_history', 'payables', 'receivables');

-- ============================================
-- 2. Verify inventory_history_id Column Removed
-- ============================================
-- Should return 0 rows
SELECT 
    'inventory_history_id column check' AS test_name,
    COUNT(*) AS columns_found,
    CASE 
        WHEN COUNT(*) = 0 THEN '✅ PASS - Column removed'
        ELSE '❌ FAIL - Column still exists'
    END AS result
FROM information_schema.columns 
WHERE table_name = 'transaction_product_junction' 
AND column_name = 'inventory_history_id';

-- ============================================
-- 3. Verify New Columns in Transactions Table
-- ============================================
-- Should return 3 rows (remaining, profit_loss, user_id)
SELECT 
    'New transactions columns' AS test_name,
    column_name,
    data_type,
    is_nullable,
    CASE 
        WHEN column_name IN ('remaining', 'profit_loss', 'user_id') THEN '✅ PASS'
        ELSE '❌ FAIL'
    END AS result
FROM information_schema.columns 
WHERE table_name = 'transactions' 
AND column_name IN ('remaining', 'profit_loss', 'user_id')
ORDER BY column_name;

-- ============================================
-- 4. Verify New Columns in transaction_product_junction
-- ============================================
-- Should return 8 rows
SELECT 
    'New junction columns' AS test_name,
    column_name,
    data_type,
    CASE 
        WHEN column_name IN ('quantity_before', 'quantity_after', 'unit_price', 'batch_id', 'notes', 'type', 'discount', 'discount_per_unit') THEN '✅ PASS'
        ELSE '❌ FAIL'
    END AS result
FROM information_schema.columns 
WHERE table_name = 'transaction_product_junction' 
AND column_name IN ('quantity_before', 'quantity_after', 'unit_price', 'batch_id', 'notes', 'type', 'discount', 'discount_per_unit')
ORDER BY column_name;

-- ============================================
-- 5. Verify transaction_product_sale_junction Table Exists
-- ============================================
-- Should return 1 row
SELECT 
    'Sale junction table check' AS test_name,
    COUNT(*) AS tables_found,
    CASE 
        WHEN COUNT(*) = 1 THEN '✅ PASS - Table exists'
        ELSE '❌ FAIL - Table missing'
    END AS result
FROM information_schema.tables 
WHERE table_name = 'transaction_product_sale_junction';

-- ============================================
-- 6. Verify New Transaction Types in Enum
-- ============================================
-- Should include payable_advance and receivable_advance
SELECT 
    'Transaction type enum check' AS test_name,
    unnest(enum_range(NULL::transaction_type)) AS transaction_type
ORDER BY transaction_type;

-- Check specifically for new types
SELECT 
    'New transaction types check' AS test_name,
    CASE 
        WHEN 'payable_advance' = ANY(enum_range(NULL::transaction_type)::text[]) 
         AND 'receivable_advance' = ANY(enum_range(NULL::transaction_type)::text[])
        THEN '✅ PASS - New types exist'
        ELSE '❌ FAIL - New types missing'
    END AS result;

-- ============================================
-- 7. Verify transaction_product_sale_junction Structure
-- ============================================
SELECT 
    'Sale junction columns' AS test_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'transaction_product_sale_junction'
ORDER BY ordinal_position;

-- ============================================
-- 8. Summary Report
-- ============================================
SELECT 
    '=== MIGRATION TEST SUMMARY ===' AS summary;

SELECT 
    'Old tables dropped' AS check_item,
    CASE 
        WHEN (SELECT COUNT(*) FROM information_schema.tables 
              WHERE table_schema = 'public' 
              AND table_name IN ('inventory_history', 'payables', 'receivables')) = 0
        THEN '✅ PASS'
        ELSE '❌ FAIL'
    END AS status;

SELECT 
    'inventory_history_id removed' AS check_item,
    CASE 
        WHEN (SELECT COUNT(*) FROM information_schema.columns 
              WHERE table_name = 'transaction_product_junction' 
              AND column_name = 'inventory_history_id') = 0
        THEN '✅ PASS'
        ELSE '❌ FAIL'
    END AS status;

SELECT 
    'New transaction columns added' AS check_item,
    CASE 
        WHEN (SELECT COUNT(*) FROM information_schema.columns 
              WHERE table_name = 'transactions' 
              AND column_name IN ('remaining', 'profit_loss', 'user_id')) = 3
        THEN '✅ PASS'
        ELSE '❌ FAIL'
    END AS status;

SELECT 
    'New junction columns added' AS check_item,
    CASE 
        WHEN (SELECT COUNT(*) FROM information_schema.columns 
              WHERE table_name = 'transaction_product_junction' 
              AND column_name IN ('quantity_before', 'quantity_after', 'unit_price', 'batch_id', 'notes', 'type', 'discount', 'discount_per_unit')) >= 6
        THEN '✅ PASS'
        ELSE '❌ FAIL'
    END AS status;

SELECT 
    'Sale junction table exists' AS check_item,
    CASE 
        WHEN (SELECT COUNT(*) FROM information_schema.tables 
              WHERE table_name = 'transaction_product_sale_junction') = 1
        THEN '✅ PASS'
        ELSE '❌ FAIL'
    END AS status;

SELECT 
    'New transaction types added' AS check_item,
    CASE 
        WHEN 'payable_advance' = ANY(enum_range(NULL::transaction_type)::text[]) 
         AND 'receivable_advance' = ANY(enum_range(NULL::transaction_type)::text[])
        THEN '✅ PASS'
        ELSE '❌ FAIL'
    END AS status;

