-- Purchaser isolation cardinality:
-- 1 purchaser → many companies (drop unique on companies.purchaser_id)
-- 1 product → 1 purchaser (unique product_id on purchasers_product_junction)

-- 1) Allow one purchaser on many companies
DROP INDEX IF EXISTS companies_purchaser_id_unique;

CREATE INDEX IF NOT EXISTS companies_purchaser_id_idx
  ON companies (purchaser_id)
  WHERE purchaser_id IS NOT NULL;

-- 2) Dedupe junction so each product keeps at most one purchaser
-- Prefer company.purchaser_id when set; otherwise keep earliest created row.
WITH ranked AS (
  SELECT
    j.id,
    ROW_NUMBER() OVER (
      PARTITION BY j.product_id
      ORDER BY
        CASE
          WHEN c.purchaser_id IS NOT NULL AND j.purchaser_id = c.purchaser_id THEN 0
          ELSE 1
        END,
        j.created_at ASC NULLS LAST,
        j.id ASC
    ) AS rn
  FROM purchasers_product_junction j
  LEFT JOIN products_inventory p ON p.id = j.product_id
  LEFT JOIN companies c ON c.id = p.company_id
)
DELETE FROM purchasers_product_junction j
USING ranked r
WHERE j.id = r.id AND r.rn > 1;

-- 3) Enforce 1 product → 1 purchaser
CREATE UNIQUE INDEX IF NOT EXISTS purchasers_product_junction_product_id_unique
  ON purchasers_product_junction (product_id);
