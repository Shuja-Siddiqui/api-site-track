/**
 * Applies migrations/20260308180000_product_company_bridges.sql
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
  '20260308180000_product_company_bridges.sql',
);

const sql = fs.readFileSync(sqlPath, 'utf8');
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
console.log('Applying product/company bridge migration…');
await client.query(sql);

const check = await client.query(`
  SELECT
    (SELECT count(*) FROM information_schema.columns
      WHERE table_name = 'products_inventory' AND column_name = 'site_product_id') AS pi_col,
    (SELECT count(*) FROM information_schema.columns
      WHERE table_name = 'construction_sites' AND column_name = 'account_receivable_id') AS cs_col
`);
console.log('Bridge columns present:', check.rows[0]);
await client.end();
console.log('Done.');
