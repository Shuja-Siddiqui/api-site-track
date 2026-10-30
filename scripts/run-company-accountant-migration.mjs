/**
 * Apply companies.accountant_id on DEV (DATABASE_URL).
 * Usage: node scripts/run-company-accountant-migration.mjs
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
  '20261030120000_add_company_accountant_id.sql'
);
const sql = fs.readFileSync(sqlPath, 'utf8');
const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await client.connect();
try {
  await client.query(sql);
  const r = await client.query(
    `SELECT column_name FROM information_schema.columns
     WHERE table_name = 'companies' AND column_name = 'accountant_id'`
  );
  console.log('OK accountant_id:', r.rows.length ? 'present' : 'MISSING');
} finally {
  await client.end();
}
