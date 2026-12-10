import 'dotenv/config';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const email = 'superadmin@procure.com';
const phone = '03000000000';
const password = '12345678';

async function main() {
  const existing = await pool.query(
    'SELECT id, email, role, status FROM users WHERE email = $1',
    [email],
  );
  if (existing.rows.length) {
    // Ensure legacy elevated login is Procure admin (global).
    const updated = await pool.query(
      `UPDATE users SET role = 'admin', name = 'Admin', is_edit = true, updated_at = NOW()
       WHERE email = $1
       RETURNING id, email, role, status`,
      [email],
    );
    console.log('Admin user ready:', updated.rows[0]);
    await pool.end();
    return;
  }

  const hash = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `INSERT INTO users (
       name, email, phone, password, role, status,
       is_edit, purchaser_all_products, already_assigned,
       cnic, gender, created_at, updated_at
     ) VALUES (
       $1, $2, $3, $4, $5, $6,
       true, false, false,
       '', '', NOW(), NOW()
     )
     RETURNING id, name, email, phone, role, status, is_edit`,
    ['Admin', email, phone, hash, 'admin', 'active'],
  );

  const user = result.rows[0];
  console.log('Admin user created:');
  console.log(user);
  console.log('\nLogin:');
  console.log('  Email:', email);
  console.log('  Phone:', phone);
  console.log('  Password:', password);
  await pool.end();
}

main().catch(async (err) => {
  console.error(err);
  await pool.end();
  process.exit(1);
});
