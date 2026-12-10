-- Remove Tracking-only purchaser↔product entitlement storage.
-- Product authority now comes from Procure (companies + purchasers_product_junction + users.purchaser_all_products).
-- site_purchasers remains as site membership only.

DROP TABLE IF EXISTS purchaser_product_nominals CASCADE;

ALTER TABLE site_purchasers
  DROP COLUMN IF EXISTS all_products,
  DROP COLUMN IF EXISTS product_ids;
