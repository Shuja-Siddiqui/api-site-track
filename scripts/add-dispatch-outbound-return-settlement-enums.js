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
    await client.query(
      `ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'dispatch_outbound_freight_settlement'`
    );
    await client.query(
      `ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'dispatch_return_freight_settlement'`
    );
    console.log(
      'OK: dispatch_outbound_freight_settlement + dispatch_return_freight_settlement added'
    );
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
