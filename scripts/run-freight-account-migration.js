/**
 * Apply freight_source_account_id migration.
 * Usage: node scripts/run-freight-account-migration.js
 */
import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set');
    process.exit(1);
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

  try {
    const client = await pool.connect();
    const migrationSQL = fs.readFileSync(
      path.join(__dirname, '../migrations/20261006180000_add_freight_source_account_to_transactions.sql'),
      'utf8'
    );
    await client.query(migrationSQL);
    console.log('Freight source account migration completed successfully.');
    client.release();
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runMigration();
