-- Prefer company_id FK on purchase/sale line items; drop denormalized name string.
-- Backfill any missing company_id from products_inventory first.
UPDATE transaction_product_junction tpj
SET company_id = p.company_id
FROM products_inventory p
WHERE tpj.product_id = p.id
  AND tpj.company_id IS NULL
  AND p.company_id IS NOT NULL;

ALTER TABLE "transaction_product_junction"
  DROP COLUMN IF EXISTS "company_name";
