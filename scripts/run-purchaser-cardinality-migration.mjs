/**
 * Apply purchaser cardinality migration on DEV (DATABASE_URL).
 * - Drop companies_purchaser_id_unique (1 purchaser → many companies)
 * - Unique product_id on purchasers_product_junction
 *
 * Usage: node scripts/run-purchaser-cardinality-migration.mjs
 * Do NOT run PROD until explicitly requested.
 */
import 'dotenv/config';
import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const url = process.env.DATABASE_URL;
if (!url) {
  console.error('No DATABASE_URL');
  process.exit(1);
}

const sqlPath = path.join(
  __dirname,
  '..',
  'migrations',
  '20261030180000_purchaser_company_product_cardinality.sql'
);
const sql = fs.readFileSync(sqlPath, 'utf8');
const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await client.connect();
try {
  await client.query(sql);

  const uniq = await client.query(
    `SELECT indexname FROM pg_indexes
     WHERE tablename = 'companies' AND indexname = 'companies_purchaser_id_unique'`
  );
  const idx = await client.query(
    `SELECT indexname FROM pg_indexes
     WHERE tablename = 'companies' AND indexname = 'companies_purchaser_id_idx'`
  );
  const prodUniq = await client.query(
    `SELECT indexname FROM pg_indexes
     WHERE tablename = 'purchasers_product_junction'
       AND indexname = 'purchasers_product_junction_product_id_unique'`
  );

  console.log('OK dropped companies_purchaser_id_unique:', uniq.rows.length === 0);
  console.log('OK companies_purchaser_id_idx:', idx.rows.length ? 'present' : 'MISSING');
  console.log(
    'OK purchasers_product_junction_product_id_unique:',
    prodUniq.rows.length ? 'present' : 'MISSING'
  );
} finally {
  await client.end();
}
