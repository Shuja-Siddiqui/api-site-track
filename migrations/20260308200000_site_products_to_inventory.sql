-- Convert site-ops product identity from product_nominals (int) to products_inventory (uuid).
-- Procure purchase/company logic unchanged.

-- 1) Ensure every nominal has a mapped inventory SKU (create missing rows).
DO $$
DECLARE
  nom RECORD;
  inv_id varchar;
  company_uuid varchar;
  company_label varchar;
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'product_nominals'
  ) THEN
    SELECT id, company_name INTO company_uuid, company_label
    FROM companies
    ORDER BY created_at ASC NULLS LAST, id ASC
    LIMIT 1;

    FOR nom IN SELECT id, name, unit FROM product_nominals LOOP
      SELECT id INTO inv_id
      FROM products_inventory
      WHERE site_product_id = nom.id
      LIMIT 1;

      IF inv_id IS NULL THEN
        SELECT id INTO inv_id
        FROM products_inventory
        WHERE lower(trim(name)) = lower(trim(nom.name))
        LIMIT 1;
      END IF;

      IF inv_id IS NULL THEN
        inv_id := gen_random_uuid()::varchar;
        INSERT INTO products_inventory (
          id, name, unit, quantity, current_price, company_id, company_name, site_product_id, created_at, updated_at
        ) VALUES (
          inv_id,
          left(trim(nom.name), 150),
          left(coalesce(nullif(trim(nom.unit), ''), 'unit'), 50),
          0,
          0,
          company_uuid,
          company_label,
          nom.id,
          now(),
          now()
        );
      ELSIF NOT EXISTS (
        SELECT 1 FROM products_inventory WHERE id = inv_id AND site_product_id = nom.id
      ) THEN
        UPDATE products_inventory SET site_product_id = nom.id WHERE id = inv_id AND site_product_id IS NULL;
      END IF;
    END LOOP;
  END IF;
END $$;

-- 2) Mapping helper temp table
CREATE TEMP TABLE IF NOT EXISTS _nominal_to_inventory (
  nominal_id integer PRIMARY KEY,
  inventory_id varchar NOT NULL
);

TRUNCATE _nominal_to_inventory;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'product_nominals'
  ) THEN
    INSERT INTO _nominal_to_inventory (nominal_id, inventory_id)
    SELECT DISTINCT ON (pn.id) pn.id, pi.id
    FROM product_nominals pn
    JOIN products_inventory pi ON pi.site_product_id = pn.id
    ORDER BY pn.id, pi.created_at ASC;
  END IF;
END $$;

-- 3) Add inventory columns if still on integer product_id
ALTER TABLE stage_items ADD COLUMN IF NOT EXISTS inventory_product_id varchar;
ALTER TABLE material_requests ADD COLUMN IF NOT EXISTS inventory_product_id varchar;
ALTER TABLE extra_materials ADD COLUMN IF NOT EXISTS inventory_product_id varchar;
ALTER TABLE construction_sites ADD COLUMN IF NOT EXISTS inventory_product_id varchar;

-- Backfill inventory cols from mapping when product_id is still integer-typed
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stage_items' AND column_name = 'product_id' AND data_type = 'integer'
  ) THEN
    UPDATE stage_items si
    SET inventory_product_id = m.inventory_id
    FROM _nominal_to_inventory m
    WHERE si.product_id = m.nominal_id;

    UPDATE material_requests mr
    SET inventory_product_id = m.inventory_id
    FROM _nominal_to_inventory m
    WHERE mr.product_id = m.nominal_id;

    UPDATE extra_materials em
    SET inventory_product_id = m.inventory_id
    FROM _nominal_to_inventory m
    WHERE em.product_id = m.nominal_id;

    UPDATE construction_sites cs
    SET inventory_product_id = m.inventory_id
    FROM _nominal_to_inventory m
    WHERE cs.product_id = m.nominal_id;
  END IF;
END $$;

-- 4) Rewrite JSONB productId ints → inventory uuid strings
DO $$
DECLARE
  r RECORD;
  new_data jsonb;
  map_json jsonb;
BEGIN
  SELECT coalesce(jsonb_object_agg(nominal_id::text, inventory_id), '{}'::jsonb)
  INTO map_json
  FROM _nominal_to_inventory;

  IF map_json = '{}'::jsonb THEN
    RETURN;
  END IF;

  FOR r IN SELECT id, data FROM stage_materials LOOP
    new_data := r.data;
    -- Walk stage keys / items[].productId
    new_data := (
      SELECT jsonb_object_agg(stage_key, stage_val)
      FROM (
        SELECT
          e.key AS stage_key,
          CASE
            WHEN jsonb_typeof(e.value) = 'object' THEN
              jsonb_set(
                e.value,
                '{items}',
                coalesce((
                  SELECT jsonb_agg(
                    CASE
                      WHEN item ? 'productId' AND map_json ? (item->>'productId')
                        THEN jsonb_set(item, '{productId}', to_jsonb(map_json->> (item->>'productId')))
                      ELSE item
                    END
                  )
                  FROM jsonb_array_elements(coalesce(e.value->'items', '[]'::jsonb)) item
                ), '[]'::jsonb),
                true
              )
            ELSE e.value
          END AS stage_val
        FROM jsonb_each(r.data) e
      ) s
    );
    IF new_data IS NOT NULL THEN
      UPDATE stage_materials SET data = new_data WHERE id = r.id;
    END IF;
  END LOOP;

  FOR r IN SELECT id, data FROM material_totals LOOP
    IF jsonb_typeof(r.data) = 'array' THEN
      new_data := (
        SELECT coalesce(jsonb_agg(
          CASE
            WHEN elem ? 'productId' AND map_json ? (elem->>'productId')
              THEN jsonb_set(elem, '{productId}', to_jsonb(map_json->> (elem->>'productId')))
            ELSE elem
          END
        ), '[]'::jsonb)
        FROM jsonb_array_elements(r.data) elem
      );
      UPDATE material_totals SET data = new_data WHERE id = r.id;
    END IF;
  END LOOP;

  FOR r IN SELECT id, rows FROM daily_material_updates LOOP
    IF jsonb_typeof(r.rows) = 'array' THEN
      new_data := (
        SELECT coalesce(jsonb_agg(
          CASE
            WHEN elem ? 'productId' AND map_json ? (elem->>'productId')
              THEN jsonb_set(elem, '{productId}', to_jsonb(map_json->> (elem->>'productId')))
            ELSE elem
          END
        ), '[]'::jsonb)
        FROM jsonb_array_elements(r.rows) elem
      );
      UPDATE daily_material_updates SET rows = new_data WHERE id = r.id;
    END IF;
  END LOOP;

  FOR r IN SELECT id, rows FROM daily_issue_updates LOOP
    IF jsonb_typeof(r.rows) = 'array' THEN
      new_data := (
        SELECT coalesce(jsonb_agg(
          CASE
            WHEN elem ? 'productId' AND map_json ? (elem->>'productId')
              THEN jsonb_set(elem, '{productId}', to_jsonb(map_json->> (elem->>'productId')))
            ELSE elem
          END
        ), '[]'::jsonb)
        FROM jsonb_array_elements(r.rows) elem
      );
      UPDATE daily_issue_updates SET rows = new_data WHERE id = r.id;
    END IF;
  END LOOP;
END $$;

-- 5) Drop old integer FKs and swap product_id to varchar inventory FK
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT t.relname AS tbl, c.conname AS cname
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    WHERE t.relname IN ('stage_items', 'material_requests', 'extra_materials', 'construction_sites')
      AND c.contype = 'f'
      AND pg_get_constraintdef(c.oid) ILIKE '%product_nominals%'
  LOOP
    EXECUTE format('ALTER TABLE %I DROP CONSTRAINT IF EXISTS %I', r.tbl, r.cname);
  END LOOP;
END $$;

ALTER TABLE stage_items DROP CONSTRAINT IF EXISTS stage_items_product_id_fkey;
ALTER TABLE material_requests DROP CONSTRAINT IF EXISTS material_requests_product_id_fkey;
ALTER TABLE extra_materials DROP CONSTRAINT IF EXISTS extra_materials_product_id_fkey;
ALTER TABLE construction_sites DROP CONSTRAINT IF EXISTS construction_sites_product_id_fkey;

-- stage_items: replace product_id
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stage_items' AND column_name = 'product_id' AND data_type = 'integer'
  ) THEN
    ALTER TABLE stage_items DROP COLUMN product_id;
    ALTER TABLE stage_items RENAME COLUMN inventory_product_id TO product_id;
  ELSIF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stage_items' AND column_name = 'inventory_product_id'
  ) AND EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stage_items' AND column_name = 'product_id' AND data_type = 'character varying'
  ) THEN
    ALTER TABLE stage_items DROP COLUMN IF EXISTS inventory_product_id;
  ELSIF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'stage_items' AND column_name = 'inventory_product_id'
  ) THEN
    ALTER TABLE stage_items DROP COLUMN IF EXISTS product_id;
    ALTER TABLE stage_items RENAME COLUMN inventory_product_id TO product_id;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'material_requests' AND column_name = 'product_id' AND data_type = 'integer'
  ) THEN
    ALTER TABLE material_requests DROP COLUMN product_id;
    ALTER TABLE material_requests RENAME COLUMN inventory_product_id TO product_id;
  ELSIF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'material_requests' AND column_name = 'inventory_product_id'
  ) AND EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'material_requests' AND column_name = 'product_id' AND data_type = 'character varying'
  ) THEN
    ALTER TABLE material_requests DROP COLUMN IF EXISTS inventory_product_id;
  ELSIF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'material_requests' AND column_name = 'inventory_product_id'
  ) THEN
    ALTER TABLE material_requests DROP COLUMN IF EXISTS product_id;
    ALTER TABLE material_requests RENAME COLUMN inventory_product_id TO product_id;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'extra_materials' AND column_name = 'product_id' AND data_type = 'integer'
  ) THEN
    ALTER TABLE extra_materials DROP COLUMN product_id;
    ALTER TABLE extra_materials RENAME COLUMN inventory_product_id TO product_id;
  ELSIF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'extra_materials' AND column_name = 'inventory_product_id'
  ) AND EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'extra_materials' AND column_name = 'product_id' AND data_type = 'character varying'
  ) THEN
    ALTER TABLE extra_materials DROP COLUMN IF EXISTS inventory_product_id;
  ELSIF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'extra_materials' AND column_name = 'inventory_product_id'
  ) THEN
    ALTER TABLE extra_materials DROP COLUMN IF EXISTS product_id;
    ALTER TABLE extra_materials RENAME COLUMN inventory_product_id TO product_id;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'construction_sites' AND column_name = 'product_id' AND data_type = 'integer'
  ) THEN
    ALTER TABLE construction_sites DROP COLUMN product_id;
    ALTER TABLE construction_sites RENAME COLUMN inventory_product_id TO product_id;
  ELSIF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'construction_sites' AND column_name = 'inventory_product_id'
  ) AND EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'construction_sites' AND column_name = 'product_id' AND data_type = 'character varying'
  ) THEN
    ALTER TABLE construction_sites DROP COLUMN IF EXISTS inventory_product_id;
  ELSIF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'construction_sites' AND column_name = 'inventory_product_id'
  ) THEN
    ALTER TABLE construction_sites DROP COLUMN IF EXISTS product_id;
    ALTER TABLE construction_sites RENAME COLUMN inventory_product_id TO product_id;
  END IF;
END $$;

-- Ensure varchar product_id columns exist (empty DB after drop of unused inventory cols)
ALTER TABLE stage_items ADD COLUMN IF NOT EXISTS product_id varchar;
ALTER TABLE material_requests ADD COLUMN IF NOT EXISTS product_id varchar;
ALTER TABLE extra_materials ADD COLUMN IF NOT EXISTS product_id varchar;
ALTER TABLE construction_sites ADD COLUMN IF NOT EXISTS product_id varchar;

-- Drop leftover inventory_product_id if rename already happened
ALTER TABLE stage_items DROP COLUMN IF EXISTS inventory_product_id;
ALTER TABLE material_requests DROP COLUMN IF EXISTS inventory_product_id;
ALTER TABLE extra_materials DROP COLUMN IF EXISTS inventory_product_id;
ALTER TABLE construction_sites DROP COLUMN IF EXISTS inventory_product_id;

-- Add FKs to products_inventory
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'stage_items_product_id_inventory_fkey') THEN
    ALTER TABLE stage_items
      ADD CONSTRAINT stage_items_product_id_inventory_fkey
      FOREIGN KEY (product_id) REFERENCES products_inventory(id) ON DELETE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'material_requests_product_id_inventory_fkey') THEN
    ALTER TABLE material_requests
      ADD CONSTRAINT material_requests_product_id_inventory_fkey
      FOREIGN KEY (product_id) REFERENCES products_inventory(id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'extra_materials_product_id_inventory_fkey') THEN
    ALTER TABLE extra_materials
      ADD CONSTRAINT extra_materials_product_id_inventory_fkey
      FOREIGN KEY (product_id) REFERENCES products_inventory(id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'construction_sites_product_id_inventory_fkey') THEN
    ALTER TABLE construction_sites
      ADD CONSTRAINT construction_sites_product_id_inventory_fkey
      FOREIGN KEY (product_id) REFERENCES products_inventory(id) ON DELETE SET NULL;
  END IF;
EXCEPTION WHEN others THEN
  RAISE NOTICE 'FK attach skipped/partial: %', SQLERRM;
END $$;

-- For empty tables, product_id may be null — stage_items/material_requests/extra require NOT NULL only when rows exist.
-- Keep nullable until app inserts; add NOT NULL only if no nulls.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM stage_items WHERE product_id IS NULL) THEN
    ALTER TABLE stage_items ALTER COLUMN product_id SET NOT NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM material_requests WHERE product_id IS NULL) THEN
    ALTER TABLE material_requests ALTER COLUMN product_id SET NOT NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM extra_materials WHERE product_id IS NULL) THEN
    ALTER TABLE extra_materials ALTER COLUMN product_id SET NOT NULL;
  END IF;
EXCEPTION WHEN others THEN
  RAISE NOTICE 'NOT NULL skip: %', SQLERRM;
END $$;

-- 6) Drop product_nominals and site_product_id bridge
ALTER TABLE products_inventory DROP CONSTRAINT IF EXISTS products_inventory_site_product_id_fkey;
DROP INDEX IF EXISTS products_inventory_site_product_id_idx;
ALTER TABLE products_inventory DROP COLUMN IF EXISTS site_product_id;

DROP TABLE IF EXISTS product_nominals CASCADE;
