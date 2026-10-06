import 'dotenv/config';
import pg from 'pg';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function check(label, sql) {
  const { rows } = await pool.query(sql);
  console.log(label, '=>', rows.map((r) => Object.values(r).join(':')).join(', ') || '(none)');
}

try {
  await check(
    'companies cols',
    `SELECT column_name FROM information_schema.columns
     WHERE table_name='companies' AND column_name IN ('purchaser_id','letterhead_key')
     ORDER BY column_name`
  );
  await check(
    'agencies table',
    `SELECT table_name FROM information_schema.tables WHERE table_name='agencies'`
  );
  await check(
    'ar agency_id',
    `SELECT column_name FROM information_schema.columns
     WHERE table_name='account_receivables' AND column_name='agency_id'`
  );
  await check(
    'ap email',
    `SELECT column_name FROM information_schema.columns
     WHERE table_name='account_payables' AND column_name='email'`
  );
} finally {
  await pool.end();
}
