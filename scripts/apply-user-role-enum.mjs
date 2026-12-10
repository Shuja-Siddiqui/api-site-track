import 'dotenv/config';
import pg from 'pg';

const VALUES = ['super_admin', 'director', 'qa', 'supervisor', 'sr_engineer'];

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await client.connect();

for (const value of VALUES) {
  try {
    await client.query(`ALTER TYPE "user_role" ADD VALUE IF NOT EXISTS '${value}'`);
    console.log('Added or exists:', value);
  } catch (err) {
    console.error('Failed for', value, err.message);
    throw err;
  }
}

const r = await client.query(`
  SELECT e.enumlabel
  FROM pg_type t
  JOIN pg_enum e ON t.oid = e.enumtypid
  WHERE t.typname = 'user_role'
  ORDER BY e.enumsortorder
`);
console.log('user_role values:', r.rows.map((x) => x.enumlabel));
await client.end();
