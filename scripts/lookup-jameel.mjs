import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const users = await pool.query(
  `SELECT id, name, email, role, status, purchaser_id, created_at
   FROM users WHERE email ILIKE $1 OR name ILIKE '%jameel%'`,
  ['jameel@pro.com']
);
console.log('users:', JSON.stringify(users.rows, null, 2));

const purchasers = await pool.query(
  `SELECT id, name, number, status, created_at
   FROM purchasers WHERE name ILIKE '%jameel%' OR name ILIKE '%BB%'
   ORDER BY created_at DESC LIMIT 10`
);
console.log('purchasers:', JSON.stringify(purchasers.rows, null, 2));

await pool.end();
