import 'dotenv/config';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL is not set in .env file');
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

/** Default password matches seed:admin / dispatch tests */
const DEFAULT_PASSWORD = process.env.SEED_PASSWORD || '12345678';

const USERS = [
  {
    name: 'Accountant User',
    email: 'accountant@procure.com',
    phone: '03001110001',
    role: 'accountant',
  },
  {
    name: 'Purchaser User',
    email: 'purchaser@procure.com',
    phone: '03001110002',
    role: 'purchaser',
  },
  {
    name: 'Seller User',
    email: 'seller@procure.com',
    phone: '03001110003',
    role: 'seller',
  },
];

async function seedRoles() {
  try {
    console.log('🌱 Starting role users seeding (accountant / purchaser / seller)...\n');

    const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);
    const credentials = [];

    for (const user of USERS) {
      const checkResult = await pool.query(
        'SELECT id, email, role FROM users WHERE email = $1',
        [user.email]
      );

      if (checkResult.rows.length > 0) {
        console.log(`⏭️  ${user.role} already exists: ${checkResult.rows[0].email} (${checkResult.rows[0].id})`);
        credentials.push({ ...user, created: false });
        continue;
      }

      const result = await pool.query(
        `INSERT INTO users (name, email, phone, password, role, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
         RETURNING id, name, email, phone, role, status`,
        [user.name, user.email, user.phone, hashedPassword, user.role, 'active']
      );

      const row = result.rows[0];
      console.log(`✅ ${user.role} created`);
      console.log(`   Name:  ${row.name}`);
      console.log(`   Email: ${row.email}`);
      console.log(`   Phone: ${row.phone}`);
      console.log(`   Role:  ${row.role}`);
      console.log(`   ID:    ${row.id}\n`);
      credentials.push({ ...user, created: true });
    }

    console.log('📝 Login credentials (password for all):');
    console.log(`   Password: ${DEFAULT_PASSWORD}\n`);
    for (const c of credentials) {
      console.log(`   ${c.role.padEnd(12)} ${c.email}`);
    }

    console.log('\n🎉 Role users seeding completed!');
    await pool.end();
  } catch (error) {
    console.error('❌ Error seeding role users:', error);
    await pool.end();
    process.exit(1);
  }
}

seedRoles();
