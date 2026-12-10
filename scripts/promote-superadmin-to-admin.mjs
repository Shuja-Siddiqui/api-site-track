import 'dotenv/config';
import pg from 'pg';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const r = await pool.query(
  `UPDATE users
   SET role = 'admin', name = 'Admin', is_edit = true, updated_at = NOW()
   WHERE email = $1
   RETURNING id, email, role, name`,
  ['superadmin@procure.com'],
);
console.log(r.rows);
await pool.end();
