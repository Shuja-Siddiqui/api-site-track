/**
 * DEV: Rebuild account_payable_destination_balances from open purchase bills.
 * Does not change account_payables.balance (master stays as-is).
 *
 * Usage: node scripts/backfill-ap-destination-balances.mjs
 */
import 'dotenv/config';
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('No DATABASE_URL');
  process.exit(1);
}

const client = new pg.Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
});
await client.connect();

try {
  await client.query('BEGIN');

  await client.query('DELETE FROM account_payable_destination_balances');

  // Warehouse open remainings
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

  // Site / client-dispatch open remainings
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
    console.log(compare.rows.slice(0, 20));
  }

  await client.query('COMMIT');
  console.log('Backfill complete (DEV)');
} catch (e) {
  await client.query('ROLLBACK');
  console.error(e);
  process.exitCode = 1;
} finally {
  await client.end();
}
