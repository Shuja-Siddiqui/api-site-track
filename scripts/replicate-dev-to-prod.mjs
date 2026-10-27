/**
 * Replicate DEV → PROD without pg_dump (Docker not required).
 * 1) drizzle-kit push schema to PROD
 * 2) copy all public table rows DEV → PROD (FK-safe order)
 * 3) apply txn_uid trigger SQL if present
 *
 * Usage: CONFIRM_REPLICATE=YES node scripts/replicate-dev-to-prod.mjs
 */
import dns from 'dns';
import dotenv from 'dotenv';
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

dns.setDefaultResultOrder('ipv4first');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

if (process.env.CONFIRM_REPLICATE !== 'YES') {
  console.error('Set CONFIRM_REPLICATE=YES to run.');
  process.exit(1);
}

const DEV = process.env.DATABASE_URL;
const PROD = process.env.DATABASE_URL_PROD;

if (!DEV) {
  console.error('DATABASE_URL missing in .env');
  process.exit(1);
}
if (!PROD) {
  console.error('DATABASE_URL_PROD missing in .env');
  process.exit(1);
}

/** Parents before children */
const TABLE_ORDER = [
  'users',
  'companies',
  'purchasers',
  'agencies',
  'accounts',
  'products_inventory',
  'account_payables',
  'account_receivables',
  'purchasers_product_junction',
  'purchaser_account_payable_junction',
  'account_payable_production_junction',
  'transactions',
  'transaction_product_junction',
  'transaction_product_sale_junction',
  'batch_inventory',
  'batch_sale_junction',
  'invoices',
  'invoice_product_junction',
  'refresh_tokens',
];

function client(url) {
  return new pg.Client({
    connectionString: url,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 30000,
    // Supabase PROD often resolves AAAA first; force IPv4
    lookup: (hostname, options, callback) => {
      dns.lookup(hostname, { family: 4 }, callback);
    },
  });
}

async function tableCounts(c) {
  const tables = (
    await c.query(`SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY 1`)
  ).rows.map((r) => r.tablename);
  const counts = {};
  for (const t of tables) {
    counts[t] = (await c.query(`SELECT count(*)::int AS n FROM "${t}"`)).rows[0].n;
  }
  return counts;
}

console.log('=== DEV counts ===');
const devC = client(DEV);
await devC.connect();
const devCounts = await tableCounts(devC);
console.log(devCounts);

console.log('\n=== drizzle-kit push → PROD ===');
const push = spawnSync(
  'npx',
  ['drizzle-kit', 'push', '--force'],
  {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, DATABASE_URL: PROD },
    stdio: 'inherit',
    shell: true,
  }
);
if (push.status !== 0) {
  console.error('drizzle-kit push failed', push.status);
  process.exit(1);
}

const prodC = client(PROD);
await prodC.connect();

console.log('\n=== Clear PROD public data (schema kept) ===');
const prodTables = (
  await prodC.query(`SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY 1`)
).rows.map((r) => r.tablename);
if (prodTables.length) {
  await prodC.query(
    `TRUNCATE TABLE ${prodTables.map((t) => `"${t}"`).join(', ')} RESTART IDENTITY CASCADE`
  );
  console.log('truncated', prodTables.length, 'tables');
}

console.log('\n=== Copy rows DEV → PROD ===');
const allTables = [
  ...TABLE_ORDER.filter((t) => devCounts[t] !== undefined),
  ...Object.keys(devCounts).filter((t) => !TABLE_ORDER.includes(t)),
];

for (const table of allTables) {
  const { rows } = await devC.query(`SELECT * FROM "${table}"`);
  if (!rows.length) {
    console.log(`  ${table}: 0`);
    continue;
  }
  const cols = Object.keys(rows[0]);
  const colList = cols.map((c) => `"${c}"`).join(', ');
  let inserted = 0;
  const batchSize = 100;
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize);
    const values = [];
    const params = [];
    let p = 1;
    for (const row of batch) {
      const placeholders = [];
      for (const col of cols) {
        placeholders.push(`$${p++}`);
        params.push(row[col]);
      }
      values.push(`(${placeholders.join(',')})`);
    }
    await prodC.query(
      `INSERT INTO "${table}" (${colList}) VALUES ${values.join(',')}`,
      params
    );
    inserted += batch.length;
  }
  console.log(`  ${table}: ${inserted}`);
}

console.log('\n=== Reset identity sequences on PROD ===');
await prodC.query(`
  DO $$
  DECLARE r record;
  BEGIN
    FOR r IN
      SELECT c.relname AS seq, t.relname AS tbl, a.attname AS col
      FROM pg_class c
      JOIN pg_depend d ON d.objid = c.oid AND d.deptype = 'a'
      JOIN pg_class t ON t.oid = d.refobjid
      JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = d.refobjsubid
      WHERE c.relkind = 'S' AND t.relnamespace = 'public'::regnamespace
    LOOP
      EXECUTE format(
        'SELECT setval(%L, COALESCE((SELECT MAX(%I) FROM %I), 1))',
        r.seq, r.col, r.tbl
      );
    END LOOP;
  END $$;
`);
console.log('sequences reset');

// txn_uid trigger from migration (idempotent-ish)
const triggerSqlPath = path.join(
  __dirname,
  '..',
  'migrations',
  '20261026150000_add_txn_uid_and_user_index.sql'
);
if (fs.existsSync(triggerSqlPath)) {
  console.log('\n=== Apply txn_uid migration SQL on PROD (best-effort) ===');
  const sql = fs.readFileSync(triggerSqlPath, 'utf8');
  try {
    await prodC.query(sql);
    console.log('trigger SQL applied');
  } catch (e) {
    console.warn('trigger SQL note:', e.message.split('\n')[0]);
  }
}

console.log('\n=== PROD counts ===');
const prodCounts = await tableCounts(prodC);
console.log(prodCounts);

let mismatches = 0;
for (const t of new Set([...Object.keys(devCounts), ...Object.keys(prodCounts)])) {
  const a = devCounts[t] ?? 0;
  const b = prodCounts[t] ?? 0;
  // refresh_tokens optional to skip matching sessions — still copy them
  if (a !== b) {
    console.log(`MISMATCH ${t}: DEV=${a} PROD=${b}`);
    mismatches++;
  }
}

await devC.end();
await prodC.end();

if (mismatches === 0) {
  console.log('\nOK: DEV and PROD row counts match.');
} else {
  console.log(`\nFinished with ${mismatches} mismatch(es).`);
  process.exitCode = 1;
}

console.log('\nLocal .env should stay on DEV.');
console.log('Vercel: set DATABASE_URL to PROD (password URL-encoded).');
