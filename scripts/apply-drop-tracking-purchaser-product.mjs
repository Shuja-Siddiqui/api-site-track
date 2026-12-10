/**
 * Applies migrations/20260308190000_drop_tracking_purchaser_product_tables.sql
 */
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
  '20260308190000_drop_tracking_purchaser_product_tables.sql',
);

const sql = fs.readFileSync(sqlPath, 'utf8');
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
console.log('Dropping Tracking purchaser product entitlement storage…');
await client.query(sql);

const check = await client.query(`
  SELECT
    (SELECT count(*)::int FROM pg_tables
      WHERE schemaname = 'public' AND tablename = 'purchaser_product_nominals') AS ppn_table,
    (SELECT count(*)::int FROM information_schema.columns
      WHERE table_name = 'site_purchasers' AND column_name IN ('all_products','product_ids')) AS sp_product_cols
`);
console.log('Remaining unwanted objects (expect 0,0):', check.rows[0]);
await client.end();
console.log('Done.');
