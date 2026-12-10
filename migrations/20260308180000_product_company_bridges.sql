-- Bridge Procure SKUs ↔ Tracking nominals; construction sites ↔ AR clients.
-- Additive only; does not alter Procure purchase math or company walls.

ALTER TABLE products_inventory
  ADD COLUMN IF NOT EXISTS site_product_id integer;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'products_inventory_site_product_id_fkey'
  ) THEN
    ALTER TABLE products_inventory
      ADD CONSTRAINT products_inventory_site_product_id_fkey
      FOREIGN KEY (site_product_id) REFERENCES product_nominals(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS products_inventory_site_product_id_idx
  ON products_inventory (site_product_id);

ALTER TABLE construction_sites
  ADD COLUMN IF NOT EXISTS account_receivable_id varchar;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'construction_sites_account_receivable_id_fkey'
  ) THEN
    ALTER TABLE construction_sites
      ADD CONSTRAINT construction_sites_account_receivable_id_fkey
      FOREIGN KEY (account_receivable_id) REFERENCES account_receivables(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS construction_sites_account_receivable_id_idx
  ON construction_sites (account_receivable_id);
