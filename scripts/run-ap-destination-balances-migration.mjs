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
  '20261102180000_ap_destination_balances.sql'
);
const sql = fs.readFileSync(sqlPath, 'utf8');
const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await client.connect();
try {
  await client.query(sql);
  const r = await client.query(
    "SELECT to_regclass('public.account_payable_destination_balances') AS t"
  );
  console.log('OK table:', r.rows[0].t);
} finally {
  await client.end();
}
