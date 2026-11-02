/**
 * PROD: Create account_payable_destination_balances (additive only).
 * Uses DATABASE_URL_PROD — does not touch local DATABASE_URL.
 *
 * Safe: CREATE TABLE IF NOT EXISTS + indexes. No UPDATE/DELETE on existing tables.
 *
 * Usage: node scripts/run-ap-destination-balances-migration-prod.mjs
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
  '20261102180000_ap_destination_balances.sql'
);
const sql = fs.readFileSync(sqlPath, 'utf8');
const client = new pg.Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
console.log('Connected to PROD');
try {
  const before = await client.query(`
    SELECT
      (SELECT COUNT(*)::int FROM transactions) AS transactions,
      (SELECT COUNT(*)::int FROM account_payables) AS account_payables,
      (SELECT COUNT(*)::int FROM account_receivables) AS account_receivables,
      (SELECT COUNT(*)::int FROM accounts) AS accounts
  `);
  console.log('PROD counts BEFORE:', before.rows[0]);

  await client.query(sql);

  const reg = await client.query(
    "SELECT to_regclass('public.account_payable_destination_balances') AS t"
  );
  console.log('PROD VERIFY table:', reg.rows[0].t);

  const after = await client.query(`
    SELECT
      (SELECT COUNT(*)::int FROM transactions) AS transactions,
      (SELECT COUNT(*)::int FROM account_payables) AS account_payables,
      (SELECT COUNT(*)::int FROM account_receivables) AS account_receivables,
      (SELECT COUNT(*)::int FROM accounts) AS accounts
  `);
  console.log('PROD counts AFTER:', after.rows[0]);

  const b = before.rows[0];
  const a = after.rows[0];
  if (
    b.transactions !== a.transactions ||
    b.account_payables !== a.account_payables ||
    b.account_receivables !== a.account_receivables ||
    b.accounts !== a.accounts
  ) {
    console.error('ABORT signal: core table counts changed unexpectedly');
    process.exitCode = 1;
  } else {
    console.log('OK: core table counts unchanged');
  }
} finally {
  await client.end();
}
