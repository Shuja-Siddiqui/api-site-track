-- Additive: generic product nominals (Cement) with optional parent link on inventory SKUs.
-- Procure purchase/sale/stock remain on products_inventory only.

CREATE TABLE IF NOT EXISTS product_nominals (
  id serial PRIMARY KEY,
  name text NOT NULL,
  unit text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS product_nominals_name_unit_uidx
  ON product_nominals (lower(btrim(name)), lower(btrim(coalesce(unit, ''))));

ALTER TABLE products_inventory
  ADD COLUMN IF NOT EXISTS nominal_id integer
    REFERENCES product_nominals(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS products_inventory_nominal_id_idx
  ON products_inventory (nominal_id);

ALTER TABLE material_requests
  ADD COLUMN IF NOT EXISTS nominal_id integer
    REFERENCES product_nominals(id) ON DELETE SET NULL;

ALTER TABLE material_requests
  ADD COLUMN IF NOT EXISTS release_allocations jsonb;

-- Allow request-by-nominal before purchaser picks a concrete SKU.
ALTER TABLE material_requests
  ALTER COLUMN product_id DROP NOT NULL;

CREATE INDEX IF NOT EXISTS material_requests_nominal_id_idx
  ON material_requests (nominal_id);
