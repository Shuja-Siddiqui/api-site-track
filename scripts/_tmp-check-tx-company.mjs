import 'dotenv/config';
import pg from 'pg';
const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await c.connect();
const r = await c.query(
  `SELECT id, type, company_id, description
   FROM transactions
   WHERE description LIKE 'ACCT-DASH-ISO%'
   ORDER BY created_at`
);
console.log(r.rows);
await c.end();
