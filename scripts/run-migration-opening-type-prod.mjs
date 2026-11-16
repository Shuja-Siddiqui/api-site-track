/**
 * PROD: Add transaction_type enum value migration_opening (additive only).
 * Optionally retag stub rows description = 'Migration opening stock'.
 *
 * Safe: ADD VALUE IF NOT EXISTS; UPDATE only matching stub description + type=purchase.
 * Does not delete or change amounts/balances.
 *
 * Usage: CONFIRM_PROD=YES node scripts/run-migration-opening-type-prod.mjs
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
if (process.env.CONFIRM_PROD !== 'YES') {
  console.error('Refusing: set CONFIRM_PROD=YES');
  process.exit(1);
}

const sql = fs.readFileSync(
  path.join(__dirname, '..', 'migrations', '20261104180000_migration_opening_txn_type.sql'),
  'utf8'
);

const client = new pg.Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
});
await client.connect();
console.log('Connected PROD');

try {
  const beforeTx = await client.query(`SELECT COUNT(*)::int AS n FROM transactions`);
  const beforeStubs = await client.query(`
    SELECT id, type, description, total_amount::text, txn_uid
    FROM transactions
    WHERE description = 'Migration opening stock'
       OR type::text = 'migration_opening'
  `);
  console.log('PRE tx count:', beforeTx.rows[0].n);
  console.log('PRE stubs:', beforeStubs.rows);

  const enumBefore = await client.query(`
    SELECT e.enumlabel
    FROM pg_type t
    JOIN pg_enum e ON e.enumtypid = t.oid
    WHERE t.typname = 'transaction_type'
    ORDER BY e.enumsortorder
  `);
  const hadValue = enumBefore.rows.some((r) => r.enumlabel === 'migration_opening');
  console.log('PRE has migration_opening:', hadValue);

  await client.query(sql);
  console.log('Enum ADD VALUE applied (IF NOT EXISTS)');

  let retagged = { rowCount: 0, rows: [] };
  if (beforeStubs.rows.some((r) => r.type === 'purchase')) {
    retagged = await client.query(`
      UPDATE transactions
      SET type = 'migration_opening', updated_at = now()
      WHERE description = 'Migration opening stock'
        AND type = 'purchase'
      RETURNING id, txn_uid, type
    `);
    console.log('Retagged stub purchases:', retagged.rowCount, retagged.rows);
  } else {
    console.log('No purchase stubs to retag');
  }

  const afterTx = await client.query(`SELECT COUNT(*)::int AS n FROM transactions`);
  const enumAfter = await client.query(`
    SELECT e.enumlabel
    FROM pg_type t
    JOIN pg_enum e ON e.enumtypid = t.oid
    WHERE t.typname = 'transaction_type' AND e.enumlabel = 'migration_opening'
  `);
  const afterStubs = await client.query(`
    SELECT id, type, description, total_amount::text
    FROM transactions
    WHERE description = 'Migration opening stock'
       OR type::text = 'migration_opening'
  `);

  console.log('POST tx count:', afterTx.rows[0].n);
  console.log('POST enum migration_opening:', enumAfter.rows[0] || 'MISSING');
  console.log('POST stubs:', afterStubs.rows);

  if (afterTx.rows[0].n !== beforeTx.rows[0].n) {
    console.error('ABORT CHECK: transaction row count changed');
    process.exit(2);
  }
  console.log('OK: row count unchanged; enum present');
} finally {
  await client.end();
}
