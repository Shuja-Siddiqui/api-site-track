import 'dotenv/config';
import pg from 'pg';

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await c.connect();
const r = await c.query(`
  SELECT
    (SELECT count(*)::int FROM pg_tables WHERE schemaname='public' AND tablename='product_nominals') AS nominals,
    (SELECT data_type FROM information_schema.columns WHERE table_name='stage_items' AND column_name='product_id') AS stage_items_type,
    (SELECT data_type FROM information_schema.columns WHERE table_name='material_requests' AND column_name='product_id') AS requests_type,
    (SELECT data_type FROM information_schema.columns WHERE table_name='extra_materials' AND column_name='product_id') AS extras_type,
    (SELECT count(*)::int FROM information_schema.columns WHERE table_name='products_inventory' AND column_name='site_product_id') AS site_product_col,
    (SELECT count(*)::int FROM pg_constraint WHERE conname LIKE '%product_id_inventory_fkey') AS inventory_fks
`);
console.log(r.rows[0]);
await c.end();
