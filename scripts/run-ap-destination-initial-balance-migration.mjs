/**
 * DEV: Add initial_balance to account_payable_destination_balances.
 * Uses DATABASE_URL only — do not point at PROD.
 *
 * Usage: node scripts/run-ap-destination-initial-balance-migration.mjs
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

const sql = fs.readFileSync(
  path.join(__dirname, '..', 'migrations', '20261103180000_ap_destination_initial_balance.sql'),
  'utf8'
);
const client = new pg.Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
});
await client.connect();
console.log('Connected to DEV');
try {
  await client.query(sql);
  const r = await client.query(`
    SELECT column_name, data_type, column_default
    FROM information_schema.columns
    WHERE table_name = 'account_payable_destination_balances'
      AND column_name = 'initial_balance'
  `);
  console.log('DEV VERIFY initial_balance:', r.rows[0] || 'MISSING');
} finally {
  await client.end();
}
