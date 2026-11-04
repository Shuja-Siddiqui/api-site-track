/**
 * DEV: Add migration_opening enum value + retag existing stub purchases.
 * Usage: node scripts/run-migration-opening-type.mjs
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
  '20261104180000_migration_opening_txn_type.sql'
);
const sql = fs.readFileSync(sqlPath, 'utf8');

const client = new pg.Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
});
await client.connect();
console.log('Connected DEV');

try {
  await client.query(sql);
  console.log('Enum value ensured');

  const upd = await client.query(`
    UPDATE transactions
    SET type = 'migration_opening', updated_at = now()
    WHERE description = 'Migration opening stock'
      AND type = 'purchase'
    RETURNING id, txn_uid
  `);
  console.log('Retagged stubs:', upd.rowCount, upd.rows);

  const verify = await client.query(`
    SELECT type, COUNT(*)::int AS n
    FROM transactions
    WHERE description = 'Migration opening stock'
       OR type = 'migration_opening'
    GROUP BY type
  `);
  console.log('Verify:', verify.rows);
} finally {
  await client.end();
}
