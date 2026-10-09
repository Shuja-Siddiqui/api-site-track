import 'dotenv/config';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
try {
  await pool.query(
    `ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'dispatch_freight_settlement'`
  );
  console.log('OK: dispatch_freight_settlement added to transaction_type');
} catch (e) {
  console.error(e.message);
  process.exit(1);
} finally {
  await pool.end();
}
