/**
 * Add transactions.freight_remaining — unpaid freight slice still open on a bill.
 * freight_amount / freight_paid stay unchanged for trial balance.
 *
 * Usage: node scripts/add-freight-remaining-column.js
 */
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function main() {
  const client = await pool.connect();
  try {
    await client.query(`
      ALTER TABLE transactions
        ADD COLUMN IF NOT EXISTS freight_remaining NUMERIC(15, 2) NOT NULL DEFAULT 0.00
    `);
    console.log('OK: transactions.freight_remaining column');

    const res = await client.query(`
      UPDATE transactions
      SET freight_remaining = CASE
        WHEN freight_paid = true THEN 0
        WHEN COALESCE(remaining_payment::numeric, 0) <= 0 THEN 0
        WHEN COALESCE(freight_amount::numeric, 0) <= 0 THEN 0
        ELSE LEAST(freight_amount::numeric, remaining_payment::numeric)
      END
      WHERE type IN (
        'purchase', 'advance_purchase_inventory', 'dispatch_purchase',
        'sale', 'advance_sale_inventory', 'dispatch_sale'
      )
    `);
    console.log(`OK: freight_remaining backfilled on ${res.rowCount} row(s)`);
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
