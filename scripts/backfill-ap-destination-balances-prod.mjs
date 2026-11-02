/**
 * PROD: Populate account_payable_destination_balances from open purchase bills.
 *
 * - Uses DATABASE_URL_PROD only
 * - Writes ONLY to account_payable_destination_balances
 * - Does NOT change account_payables.balance, transactions, ARs, accounts, etc.
 * - Requires CONFIRM_PROD=YES
 *
 * Usage: $env:CONFIRM_PROD="YES"; node scripts/backfill-ap-destination-balances-prod.mjs
 */
import 'dotenv/config';
import pg from 'pg';

if (process.env.CONFIRM_PROD !== 'YES') {
  console.error('Refusing: set CONFIRM_PROD=YES to run PROD backfill');
  process.exit(1);
}

const url = process.env.DATABASE_URL_PROD;
if (!url) {
  console.error('No DATABASE_URL_PROD');
  process.exit(1);
}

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
      (SELECT COUNT(*)::int FROM accounts) AS accounts,
      (SELECT COALESCE(SUM(balance::numeric),0)::text FROM account_payables) AS ap_balance_sum,
      (SELECT COALESCE(SUM(balance::numeric),0)::text FROM account_receivables) AS ar_balance_sum
  `);
  console.log('PROD counts BEFORE:', before.rows[0]);

  const table = await client.query(
    "SELECT to_regclass('public.account_payable_destination_balances') AS t"
  );
  if (!table.rows[0]?.t) {
    throw new Error(
      'account_payable_destination_balances missing — run migration-prod first'
    );
  }

  await client.query('BEGIN');

  // Only clears the NEW bucket table (empty on first run). Never touches client ops tables.
  await client.query('DELETE FROM account_payable_destination_balances');

  const wh = await client.query(`
    INSERT INTO account_payable_destination_balances
      (account_payable_id, destination, account_receivable_id, balance)
    SELECT
      account_payable_id,
      'warehouse',
      NULL,
      ROUND(SUM(CAST(remaining_payment AS NUMERIC)), 2)
    FROM transactions
    WHERE account_payable_id IS NOT NULL
      AND type IN ('purchase', 'advance_purchase_inventory', 'dispatch_purchase')
      AND CAST(remaining_payment AS NUMERIC) > 0
      AND (stock_destination IS NULL OR stock_destination = 'warehouse')
    GROUP BY account_payable_id
    HAVING SUM(CAST(remaining_payment AS NUMERIC)) <> 0
  `);
  console.log('warehouse rows:', wh.rowCount);

  const sites = await client.query(`
    INSERT INTO account_payable_destination_balances
      (account_payable_id, destination, account_receivable_id, balance)
    SELECT
      account_payable_id,
      'site',
      account_receivable_id,
      ROUND(SUM(CAST(remaining_payment AS NUMERIC)), 2)
    FROM transactions
    WHERE account_payable_id IS NOT NULL
      AND account_receivable_id IS NOT NULL
      AND type IN ('purchase', 'advance_purchase_inventory', 'dispatch_purchase')
      AND CAST(remaining_payment AS NUMERIC) > 0
      AND stock_destination = 'client'
    GROUP BY account_payable_id, account_receivable_id
    HAVING SUM(CAST(remaining_payment AS NUMERIC)) <> 0
  `);
  console.log('site rows:', sites.rowCount);

  const compare = await client.query(`
    SELECT
      ap.id,
      ap.name,
      ap.balance::text AS master,
      COALESCE(SUM(b.balance), 0)::text AS buckets
    FROM account_payables ap
    LEFT JOIN account_payable_destination_balances b
      ON b.account_payable_id = ap.id
    GROUP BY ap.id, ap.name, ap.balance
    HAVING ROUND(ap.balance::numeric, 2) IS DISTINCT FROM ROUND(COALESCE(SUM(b.balance), 0), 2)
    ORDER BY ap.name
  `);
  console.log('master vs buckets mismatches:', compare.rows.length);
  if (compare.rows.length) {
    console.log('(info only — master balances NOT changed)', compare.rows.slice(0, 30));
  }

  await client.query('COMMIT');

  const after = await client.query(`
    SELECT
      (SELECT COUNT(*)::int FROM transactions) AS transactions,
      (SELECT COUNT(*)::int FROM account_payables) AS account_payables,
      (SELECT COUNT(*)::int FROM account_receivables) AS account_receivables,
      (SELECT COUNT(*)::int FROM accounts) AS accounts,
      (SELECT COALESCE(SUM(balance::numeric),0)::text FROM account_payables) AS ap_balance_sum,
      (SELECT COALESCE(SUM(balance::numeric),0)::text FROM account_receivables) AS ar_balance_sum,
      (SELECT COUNT(*)::int FROM account_payable_destination_balances) AS bucket_rows
  `);
  console.log('PROD counts AFTER:', after.rows[0]);

  const b = before.rows[0];
  const a = after.rows[0];
  if (
    b.transactions !== a.transactions ||
    b.account_payables !== a.account_payables ||
    b.account_receivables !== a.account_receivables ||
    b.accounts !== a.accounts ||
    b.ap_balance_sum !== a.ap_balance_sum ||
    b.ar_balance_sum !== a.ar_balance_sum
  ) {
    console.error('FAIL: core data counts/balances changed — investigate');
    process.exitCode = 1;
  } else {
    console.log('OK: client data unchanged; bucket table populated');
  }
} catch (e) {
  try {
    await client.query('ROLLBACK');
  } catch {
    /* ignore */
  }
  console.error(e);
  process.exitCode = 1;
} finally {
  await client.end();
}
