import 'dotenv/config';
import { Pool } from 'pg';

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

// Generate random 7-digit alphanumeric tax number
async function generateUniqueTaxNumber(pool) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let taxNumber;
  let isUnique = false;
  
  while (!isUnique) {
    taxNumber = '';
    for (let i = 0; i < 7; i++) {
      taxNumber += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    // Check if tax number already exists
    const checkResult = await pool.query(
      'SELECT id FROM companies WHERE tax_number = $1',
      [taxNumber]
    );
    
    if (checkResult.rows.length === 0) {
      isUnique = true;
    }
  }
  
  return taxNumber;
}

const companies = [
  {
    company_name: 'Adil Steel',
    company_address: '123 Main Street, Industrial Area',
    letterhead_key: 'adil-steel',
  },
  {
    company_name: 'Makbool Building Material',
    company_address: '456 Commercial Avenue, Gulberg',
    letterhead_key: 'maqbool',
  },
  {
    company_name: 'Hafiz Daniyal Building Material',
    company_address: '789 Market Road, Model Town',
    letterhead_key: 'hafiz-daniyal',
  },
  {
    company_name: 'Syed Sanitary',
    company_address: '321 Business Plaza, Ferozepur Road',
    letterhead_key: 'maknisa',
  }
];

async function seedCompanies() {
  try {
    console.log('🌱 Starting companies seeding...\n');

    for (const company of companies) {
      // Check if company already exists
      const checkResult = await pool.query(
        'SELECT id, company_name FROM companies WHERE company_name = $1',
        [company.company_name]
      );

      if (checkResult.rows.length > 0) {
        await pool.query(
          `UPDATE companies SET letterhead_key = COALESCE(letterhead_key, $1), updated_at = NOW() WHERE id = $2`,
          [company.letterhead_key || null, checkResult.rows[0].id]
        );
        console.log(`⏭️  Company "${company.company_name}" already exists (ID: ${checkResult.rows[0].id})`);
        continue;
      }

      // Generate unique tax number
      const taxNumber = await generateUniqueTaxNumber(pool);

      // Insert company
      const result = await pool.query(
        `INSERT INTO companies (company_name, company_address, city, tax_number, letterhead_key, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
         RETURNING id, company_name, company_address, city, tax_number, letterhead_key`,
        [
          company.company_name,
          company.company_address,
          'Lahore',
          taxNumber,
          company.letterhead_key || null,
        ]
      );

      const insertedCompany = result.rows[0];
      console.log(`✅ Company created successfully!`);
      console.log(`   Name: ${insertedCompany.company_name}`);
      console.log(`   Address: ${insertedCompany.company_address}`);
      console.log(`   City: ${insertedCompany.city}`);
      console.log(`   Tax Number: ${insertedCompany.tax_number}`);
      console.log(`   ID: ${insertedCompany.id}\n`);
    }

    console.log('🎉 Companies seeding completed!');
    await pool.end();
  } catch (error) {
    console.error('❌ Error seeding companies:', error);
    await pool.end();
    process.exit(1);
  }
}

seedCompanies();

