/**
 * Add discount_per_unit / freight_per_unit / freight_amount on batch_inventory
 * and backfill from purchase junctions + transaction freight allocation.
 *
 * Usage: node scripts/add-batch-discount-freight-columns.js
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
      ALTER TABLE batch_inventory
        ADD COLUMN IF NOT EXISTS discount_per_unit NUMERIC(15, 2) NOT NULL DEFAULT 0.00
    `);
    await client.query(`
      ALTER TABLE batch_inventory
        ADD COLUMN IF NOT EXISTS freight_per_unit NUMERIC(15, 4) NOT NULL DEFAULT 0.00
    `);
    await client.query(`
      ALTER TABLE batch_inventory
        ADD COLUMN IF NOT EXISTS freight_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00
    `);
    console.log('OK: batch_inventory columns discount_per_unit / freight_per_unit / freight_amount');

    // Discount from original purchase junction on this batch
    const discountRes = await client.query(`
      UPDATE batch_inventory b
      SET discount_per_unit = COALESCE(j.discount_per_unit, 0)
      FROM transaction_product_junction j
      WHERE j.batch_id = b.id
        AND (
          j.type IN ('purchase', 'advance_purchase_inventory', 'dispatch_purchase')
          OR j.type IS NULL
        )
        AND COALESCE(j.discount_per_unit, 0) > 0
        AND COALESCE(b.discount_per_unit, 0) = 0
    `);
    console.log(`OK: discount_per_unit backfilled on ${discountRes.rowCount} batch(es)`);

    // Freight: allocate txn.freight_amount by original_quantity share within purchase
    const freightRes = await client.query(`
      WITH purchase_qty AS (
        SELECT
          transaction_id,
          SUM(original_quantity::numeric) AS total_qty
        FROM batch_inventory
        GROUP BY transaction_id
      ),
      computed AS (
        SELECT
          b.id,
          CASE
            WHEN pq.total_qty > 0 AND COALESCE(t.freight_amount::numeric, 0) > 0
            THEN (t.freight_amount::numeric / pq.total_qty)
            ELSE 0
          END AS fpu,
          CASE
            WHEN pq.total_qty > 0 AND COALESCE(t.freight_amount::numeric, 0) > 0
            THEN (t.freight_amount::numeric * (b.original_quantity::numeric / pq.total_qty))
            ELSE 0
          END AS famt
        FROM batch_inventory b
        JOIN purchase_qty pq ON pq.transaction_id = b.transaction_id
        JOIN transactions t ON t.id = b.transaction_id
      )
      UPDATE batch_inventory b
      SET
        freight_per_unit = ROUND(c.fpu, 4),
        freight_amount = ROUND(c.famt, 2)
      FROM computed c
      WHERE b.id = c.id
        AND (
          COALESCE(b.freight_per_unit, 0) = 0
          OR COALESCE(b.freight_amount, 0) = 0
        )
        AND (c.fpu > 0 OR c.famt > 0)
    `);
    console.log(`OK: freight fields backfilled on ${freightRes.rowCount} batch(es)`);
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
