/**
 * Add Client Dispatch goods transaction types and migrate existing
 * stock_destination=client rows off shared warehouse purchase/sale types.
 *
 * Usage: node scripts/add-dispatch-goods-types-enum.js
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
    await client.query(`ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'dispatch_purchase'`);
    await client.query(`ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'dispatch_sale'`);
    await client.query(
      `ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'dispatch_purchase_return'`
    );
    await client.query(
      `ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'dispatch_sale_return'`
    );
    console.log(
      'OK: dispatch_purchase / dispatch_sale / dispatch_purchase_return / dispatch_sale_return added'
    );

    // New enum values cannot be used in the same transaction as ADD VALUE on some PG versions.
    // Commit enum adds first, then migrate rows.
  } finally {
    client.release();
  }

  const migrate = await pool.connect();
  try {
    const result = await migrate.query(`
      UPDATE transactions
      SET type = CASE type::text
        WHEN 'purchase' THEN 'dispatch_purchase'::transaction_type
        WHEN 'advance_purchase_inventory' THEN 'dispatch_purchase'::transaction_type
        WHEN 'sale' THEN 'dispatch_sale'::transaction_type
        WHEN 'advance_sale_inventory' THEN 'dispatch_sale'::transaction_type
        WHEN 'purchase_return' THEN 'dispatch_purchase_return'::transaction_type
        WHEN 'sale_return' THEN 'dispatch_sale_return'::transaction_type
        ELSE type
      END
      WHERE stock_destination = 'client'
        AND type::text IN (
          'purchase',
          'advance_purchase_inventory',
          'sale',
          'advance_sale_inventory',
          'purchase_return',
          'sale_return'
        )
    `);
    console.log(`OK: migrated ${result.rowCount} client-destination row(s) to dispatch_* types`);
  } finally {
    migrate.release();
    await pool.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
