import 'dotenv/config';
import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sqlPath = path.join(
  __dirname,
  '../migrations/20261026150000_add_txn_uid_and_user_index.sql',
);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const before = await pool.query(`
  SELECT tgname FROM pg_trigger
  WHERE tgrelid = 'transactions'::regclass AND NOT tgisinternal
`);
console.log('triggers before:', before.rows.map((r) => r.tgname));

const sql = fs.readFileSync(sqlPath, 'utf8');
await pool.query(sql);

const after = await pool.query(`
  SELECT tgname FROM pg_trigger
  WHERE tgrelid = 'transactions'::regclass AND NOT tgisinternal
`);
console.log('triggers after:', after.rows.map((r) => r.tgname));
await pool.end();
console.log('txn_uid trigger applied');
