/**
 * Apply account_receivable_company_balances to PROD (DATABASE_URL_PROD).
 * Does not change .env DATABASE_URL used by local app.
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
  '20261029180000_ar_company_balances.sql'
);
const sql = fs.readFileSync(sqlPath, 'utf8');
const client = new pg.Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
});
await client.connect();
try {
  await client.query(sql);
  const r = await client.query(
    "SELECT to_regclass('public.account_receivable_company_balances') AS t"
  );
  console.log('PROD OK table:', r.rows[0].t);
} finally {
  await client.end();
}
