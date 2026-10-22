/**
 * Wipe operational / test activity while keeping login users and master data.
 *
 * Keeps: users, companies, agencies, purchasers, account_payables,
 *        account_receivables, products_inventory (rows), accounts (rows),
 *        purchasers_product_junction, purchaser_account_payable_junction,
 *        account_payable_production_junction
 *
 * Wipes: sale/purchase junctions, batches, transactions, invoices
 * Resets: product quantities, AR/AP balances → initial_balance (or 0),
 *         cash/bank account balances → 0
 * Keeps: refresh_tokens (so an open browser session is not force-logged-out)
 *
 * Usage: CONFIRM_FLUSH=YES npm run flush:ops
 */
import 'dotenv/config';
import { Pool } from 'pg';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL is not set in .env file');
  process.exit(1);
}

if (process.env.CONFIRM_FLUSH !== 'YES') {
  console.error(
    '❌ Refusing to run. Set CONFIRM_FLUSH=YES to wipe operational data.\n' +
      '   Example: CONFIRM_FLUSH=YES npm run flush:ops'
  );
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

/** Child → parent delete order (FK-safe). */
const DELETE_TABLES = [
  'batch_sale_junction',
  'transaction_product_sale_junction',
  'transaction_product_junction',
  'batch_inventory',
  'invoice_product_junction',
  'invoices',
  'transactions',
];

async function countRows(client, table) {
  const { rows } = await client.query(`SELECT COUNT(*)::int AS n FROM "${table}"`);
  return rows[0].n;
}

async function main() {
  const client = await pool.connect();
  try {
    console.log('🧹 Flushing operational data (masters + users preserved)...\n');
    await client.query('BEGIN');

    for (const table of DELETE_TABLES) {
      const before = await countRows(client, table);
      await client.query(`DELETE FROM "${table}"`);
      console.log(`  DELETE ${table}: ${before} row(s)`);
    }

    const qty = await client.query(
      `UPDATE products_inventory SET quantity = 0, updated_at = NOW() WHERE quantity IS DISTINCT FROM 0`
    );
    console.log(`  RESET products_inventory.quantity → 0: ${qty.rowCount} row(s)`);

    const ar = await client.query(
      `UPDATE account_receivables
       SET balance = COALESCE(initial_balance, 0), updated_at = NOW()
       WHERE balance IS DISTINCT FROM COALESCE(initial_balance, 0)`
    );
    console.log(`  RESET account_receivables.balance → initial: ${ar.rowCount} row(s)`);

    const ap = await client.query(
      `UPDATE account_payables
       SET balance = COALESCE(initial_balance, 0), updated_at = NOW()
       WHERE balance IS DISTINCT FROM COALESCE(initial_balance, 0)`
    );
    console.log(`  RESET account_payables.balance → initial: ${ap.rowCount} row(s)`);

    // accounts has no initial_balance column — clear to zero for clean cash books
    const accts = await client.query(
      `UPDATE accounts SET balance = 0, updated_at = NOW() WHERE balance IS DISTINCT FROM 0`
    );
    console.log(`  RESET accounts.balance → 0: ${accts.rowCount} row(s)`);

    await client.query('COMMIT');
    console.log('\n✅ Ops flush complete. Users, sessions, and master data were not deleted.');
    console.log('   Optional: npm run seed:dispatch if you need Dispatch Test fixtures again.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Flush failed, rolled back:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
