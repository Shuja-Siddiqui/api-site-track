/**
 * Script to fix vendor numbers that are too long before migration
 * Run this before running db:push
 */

import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Client } = pg;

async function fixVendorNumbers() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();
    console.log('Connected to database');

    // Check for long numbers
    const checkResult = await client.query(`
      SELECT id, name, number, LENGTH(number) as number_length 
      FROM vendors 
      WHERE LENGTH(number) > 30
      ORDER BY LENGTH(number) DESC;
    `);

    if (checkResult.rows.length === 0) {
      console.log('✅ No vendors with numbers longer than 30 characters. You can proceed with migration.');
      return;
    }

    console.log(`\n⚠️  Found ${checkResult.rows.length} vendor(s) with numbers longer than 30 characters:\n`);
    checkResult.rows.forEach((row, index) => {
      console.log(`${index + 1}. ${row.name}: "${row.number}" (${row.number_length} chars)`);
    });

    console.log('\nOptions:');
    console.log('1. Truncate to 30 characters (keep first 30 chars)');
    console.log('2. Set to NULL');
    console.log('3. Skip (you can fix manually later)');

    // For automated fix, we'll truncate (you can change this)
    console.log('\n🔧 Truncating long numbers to 30 characters...');

    const updateResult = await client.query(`
      UPDATE vendors 
      SET number = LEFT(number, 30) 
      WHERE LENGTH(number) > 30
      RETURNING id, name, number;
    `);

    console.log(`✅ Updated ${updateResult.rows.length} vendor(s)`);
    updateResult.rows.forEach((row) => {
      console.log(`   - ${row.name}: "${row.number}"`);
    });

    console.log('\n✅ Vendor numbers fixed! You can now run: npm run db:push');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

fixVendorNumbers();

