/**
 * One-off repair: after a sale return of client-dispatch stock via /sale-invoices,
 * batches can remain at_client while products_inventory.quantity (warehouse-only) stays 0.
 *
 * Moves returned at_client available qty to warehouse and refreshes product qty.
 *
 * Usage: CONFIRM_REPAIR=YES node scripts/repair-sale-return-warehouse-stock.mjs
 * Optional: PRODUCT_NAME="Dispatch Test Cement"
 */
import 'dotenv/config';
import { Pool } from 'pg';

if (process.env.CONFIRM_REPAIR !== 'YES') {
  console.error('Set CONFIRM_REPAIR=YES to run.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const productName = process.env.PRODUCT_NAME || null;

async function main() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // at_client batches that have available stock AND a sale_return against them
    const { rows: batches } = await client.query(
      `
      SELECT DISTINCT
        b.id,
        b.batch_number,
        b.product_id,
        b.available_quantity::float AS available_quantity,
        b.location,
        p.name AS product_name,
        p.quantity::float AS product_qty
      FROM batch_inventory b
      JOIN products_inventory p ON p.id = b.product_id
      JOIN transaction_product_sale_junction s
        ON s.batch_id = b.id AND s.type = 'sale_return'
      WHERE b.location = 'at_client'
        AND b.available_quantity::float > 0
        ${productName ? 'AND p.name ILIKE $1' : ''}
      ORDER BY p.name, b.batch_number
      `,
      productName ? [`%${productName}%`] : []
    );

    if (batches.length === 0) {
      console.log('No stuck at_client sale-return batches found.');
      await client.query('ROLLBACK');
      return;
    }

    console.log(`Found ${batches.length} batch(es) to move to warehouse:\n`);
    for (const b of batches) {
      console.log(
        `  ${b.batch_number} (${b.product_name}): ${b.available_quantity} at_client → warehouse (product qty was ${b.product_qty})`
      );
      await client.query(
        `
        UPDATE batch_inventory
        SET location = 'warehouse',
            location_account_receivable_id = NULL,
            status = (CASE WHEN available_quantity::float > 0 THEN 'active' ELSE 'exhausted' END)::batch_status,
            updated_at = now()
        WHERE id = $1
        `,
        [b.id]
      );
    }

    const productIds = [...new Set(batches.map((b) => b.product_id))];
    for (const productId of productIds) {
      const { rows } = await client.query(
        `
        SELECT COALESCE(SUM(available_quantity::float), 0) AS warehouse_qty
        FROM batch_inventory
        WHERE product_id = $1 AND location = 'warehouse'
        `,
        [productId]
      );
      const warehouseQty = rows[0].warehouse_qty;
      await client.query(
        `UPDATE products_inventory SET quantity = $1, updated_at = now() WHERE id = $2`,
        [warehouseQty, productId]
      );
      console.log(`  → product ${productId} quantity set to ${warehouseQty}`);
    }

    await client.query('COMMIT');
    console.log('\nRepair complete.');
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
