/**
 * Replicate PROD → DEV without pg_dump (Docker not required).
 * PROD is READ-ONLY (SELECT only). DEV is truncated and refilled.
 *
 * 1) Host guard (abort if DEV === PROD)
 * 2) TRUNCATE DEV public tables (existing schema; no interactive drizzle push)
 * 3) Copy all public table rows PROD → DEV (FK-safe order + replica role)
 * 4) Reset identity sequences on DEV
 * 5) Verify row counts
 *
 * Usage: CONFIRM_REPLICATE=YES node scripts/replicate-prod-to-dev.mjs
 */
import dns from 'dns';
import dotenv from 'dotenv';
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

function dbHost(url) {
  try {
    return new URL(url).host;
  } catch {
    return '';
  }
}

const devHost = dbHost(DEV);
const prodHost = dbHost(PROD);
if (!devHost || !prodHost) {
  console.error('Could not parse DATABASE_URL / DATABASE_URL_PROD hosts');
  process.exit(1);
}
if (devHost === prodHost) {
  console.error('ABORT: DEV and PROD point at the same host:', devHost);
  process.exit(1);
}
console.log('Source PROD host:', prodHost);
console.log('Target DEV host:', devHost);

/** Parents before children (users.purchaser_id → purchasers; companies.accountant_id → users) */
const TABLE_ORDER = [
  'purchasers',
  'agencies',
  'accounts',
  'users',
  'companies',
  'products_inventory',
  'account_payables',
  'account_receivables',
  'account_receivable_company_balances',
  'account_payable_destination_balances',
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

const prodC = client(PROD);
const devC = client(DEV);
await prodC.connect();
await devC.connect();

console.log('\n=== PROD counts (source, read-only) ===');
const prodCounts = await tableCounts(prodC);
console.log(prodCounts);

// Schema: DEV already has tables from prior migrations. Skip interactive drizzle-kit push
// (it can prompt for truncate on unique constraints and fails without a TTY).
console.log('\n=== Skip drizzle-kit push (use existing DEV schema) ===');

console.log('\n=== Clear DEV public data (schema kept; PROD untouched) ===');
const devTables = (
  await devC.query(`SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY 1`)
).rows.map((r) => r.tablename);
if (devTables.length) {
  await devC.query(
    `TRUNCATE TABLE ${devTables.map((t) => `"${t}"`).join(', ')} RESTART IDENTITY CASCADE`
  );
  console.log('truncated', devTables.length, 'DEV tables');
}

console.log('\n=== Copy rows PROD → DEV (FKs deferred via replica role) ===');
const allTables = [
  ...TABLE_ORDER.filter((t) => prodCounts[t] !== undefined),
  ...Object.keys(prodCounts).filter((t) => !TABLE_ORDER.includes(t)),
];

// Disable FK/trigger enforcement for bulk load (owner-capable on Supabase).
await devC.query(`SET session_replication_role = replica`);

try {
  for (const table of allTables) {
    // PROD read-only SELECT
    const { rows } = await prodC.query(`SELECT * FROM "${table}"`);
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
      await devC.query(
        `INSERT INTO "${table}" (${colList}) VALUES ${values.join(',')}`,
        params
      );
      inserted += batch.length;
    }
    console.log(`  ${table}: ${inserted}`);
  }
} finally {
  await devC.query(`SET session_replication_role = DEFAULT`);
}

console.log('\n=== Reset identity sequences on DEV ===');
await devC.query(`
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

console.log('\n=== DEV counts (after clone) ===');
const devCounts = await tableCounts(devC);
console.log(devCounts);

let mismatches = 0;
for (const t of new Set([...Object.keys(prodCounts), ...Object.keys(devCounts)])) {
  const a = prodCounts[t] ?? 0;
  const b = devCounts[t] ?? 0;
  if (a !== b) {
    console.log(`MISMATCH ${t}: PROD=${a} DEV=${b}`);
    mismatches++;
  }
}

await prodC.end();
await devC.end();

if (mismatches === 0) {
  console.log('\nOK: PROD and DEV row counts match.');
} else {
  console.log(`\nFinished with ${mismatches} mismatch(es).`);
  process.exitCode = 1;
}

console.log('\nLocal .env should stay on DEV.');
console.log('You can log in with PROD user credentials against local DEV data.');
