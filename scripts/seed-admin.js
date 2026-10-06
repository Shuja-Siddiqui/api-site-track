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
    rejectUnauthorized: false
  }
});

async function seedAdmin() {
  try {
    console.log('🌱 Starting admin user seeding...');

    // Check if admin already exists
    const checkResult = await pool.query(
      'SELECT id, email FROM users WHERE email = $1',
      ['abubakar@procure.com']
    );

    if (checkResult.rows.length > 0) {
      console.log('✅ Admin user already exists:', checkResult.rows[0].email);
      console.log('   User ID:', checkResult.rows[0].id);
      await pool.end();
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('12345678', 10);

    // Insert admin user
    const result = await pool.query(
      `INSERT INTO users (name, email, phone, password, role, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
       RETURNING id, name, email, phone, role, status`,
      [
        'Abubakar',
        'abubakar@procure.com',
        '03356800729',
        hashedPassword,
        'admin',
        'active'
      ]
    );

    const admin = result.rows[0];
    console.log('✅ Admin user created successfully!');
    console.log('   Name:', admin.name);
    console.log('   Email:', admin.email);
    console.log('   Phone:', admin.phone);
    console.log('   Role:', admin.role);
    console.log('   Status:', admin.status);
    console.log('   ID:', admin.id);
    console.log('\n📝 Login credentials:');
    console.log('   Email: abubakar@procure.com');
    console.log('   Phone: 03356800729');
    console.log('   Password: 12345678');

    await pool.end();
  } catch (error) {
    console.error('❌ Error seeding admin user:', error);
    await pool.end();
    process.exit(1);
  }
}

seedAdmin();

