/**
 * Apply companies.accountant_id to PROD (DATABASE_URL_PROD).
 * Does not change .env DATABASE_URL used by local app.
 *
 * Usage: node scripts/run-company-accountant-migration-prod.mjs
 */
import 'dotenv/config';
import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const url = process.env.DATABASE_URL_PROD;
if (!url) {
  console.error('No DATABASE_URL_PROD');
  process.exit(1);
}

const sqlPath = path.join(
  __dirname,
  '..',
  'migrations',
  '20261030120000_add_company_accountant_id.sql'
);
const sql = fs.readFileSync(sqlPath, 'utf8');
const client = new pg.Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
console.log('Connected to PROD');
try {
  await client.query(sql);
  const r = await client.query(
    `SELECT column_name FROM information_schema.columns
     WHERE table_name = 'companies' AND column_name = 'accountant_id'`
  );
  console.log(
    'PROD VERIFY accountant_id:',
    r.rows.length ? 'present' : 'MISSING'
  );
} finally {
  await client.end();
}
