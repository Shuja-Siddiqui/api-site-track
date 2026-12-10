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

const password = '12345678';

/** One login per app role: {role}@gmail.com */
const USERS = [
  { role: 'admin', name: 'Admin', is_edit: true },
  { role: 'director', name: 'Director', is_edit: true },
  { role: 'seller', name: 'Seller', is_edit: false },
  { role: 'purchaser', name: 'Purchaser', is_edit: false, purchaser_all_products: true },
  { role: 'accountant', name: 'Accountant', is_edit: false },
  { role: 'qa', name: 'QS / QA', is_edit: false },
  { role: 'supervisor', name: 'Site Supervisor', is_edit: false },
  { role: 'sr_engineer', name: 'Sr. Engineer', is_edit: false },
];

async function upsertUser(user, hash) {
  const email = `${user.role}@gmail.com`;
  const phone = `0300${String(USERS.findIndex((u) => u.role === user.role) + 1).padStart(7, '0')}`;
  const purchaserAll = Boolean(user.purchaser_all_products);
  const isEdit = Boolean(user.is_edit);

  const existing = await pool.query(
    'SELECT id, email, role, status FROM users WHERE lower(email) = lower($1)',
    [email],
  );

  if (existing.rows.length) {
    const updated = await pool.query(
      `UPDATE users SET
         name = $2,
         phone = COALESCE(NULLIF(phone, ''), $3),
         password = $4,
         role = $5::user_role,
         status = 'active',
         is_edit = $6,
         purchaser_all_products = $7,
         updated_at = NOW()
       WHERE lower(email) = lower($1)
       RETURNING id, name, email, phone, role, status`,
      [email, user.name, phone, hash, user.role, isEdit, purchaserAll],
    );
    return { action: 'updated', user: updated.rows[0] };
  }

  const inserted = await pool.query(
    `INSERT INTO users (
       name, email, phone, password, role, status,
       is_edit, purchaser_all_products, already_assigned,
       cnic, gender, created_at, updated_at
     ) VALUES (
       $1, $2, $3, $4, $5::user_role, 'active',
       $6, $7, false,
       '', '', NOW(), NOW()
     )
     RETURNING id, name, email, phone, role, status`,
    [user.name, email, phone, hash, user.role, isEdit, purchaserAll],
  );
  return { action: 'created', user: inserted.rows[0] };
}

async function main() {
  const hash = await bcrypt.hash(password, 10);
  console.log('Seeding role users (password: 12345678)\n');

  for (const user of USERS) {
    const result = await upsertUser(user, hash);
    console.log(
      `${result.action.padEnd(8)} ${result.user.role.padEnd(12)} ${result.user.email}`,
    );
  }

  console.log('\nLogin format: {role}@gmail.com / 12345678');
  await pool.end();
}

main().catch(async (err) => {
  console.error(err);
  try {
    await pool.end();
  } catch {
    /* ignore */
  }
  process.exit(1);
});
