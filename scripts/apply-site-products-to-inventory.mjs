import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sqlPath = path.join(
  __dirname,
  '..',
  'migrations',
  '20260308200000_site_products_to_inventory.sql',
);

const sql = fs.readFileSync(sqlPath, 'utf8');
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
console.log('Converting site-ops products to products_inventory…');
await client.query(sql);

const check = await client.query(`
  SELECT
    (SELECT count(*)::int FROM pg_tables WHERE schemaname='public' AND tablename='product_nominals') AS nominals_table,
    (SELECT data_type FROM information_schema.columns WHERE table_name='stage_items' AND column_name='product_id') AS stage_items_product_type,
    (SELECT data_type FROM information_schema.columns WHERE table_name='material_requests' AND column_name='product_id') AS requests_product_type,
    (SELECT count(*)::int FROM information_schema.columns WHERE table_name='products_inventory' AND column_name='site_product_id') AS site_product_col
`);
console.log(check.rows[0]);
await client.end();
console.log('Done.');
