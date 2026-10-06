/**
 * Seed minimal data for Purchase Dispatch Logistics testing.
 *
 * Creates (idempotent by name):
 *   - 1 company (optional brand for products)
 *   - 1 vendor (account payable) with linked product + purchaser
 *   - 2 clients (account receivables)
 *
 * Usage (from Api-Procure-Accounting):
 *   npm run seed:dispatch
 *   node scripts/seed-dispatch-test-data.js
 *
 * Then run:
 *   npm run test:dispatch -- all
 */

import 'dotenv/config';
import { Pool } from 'pg';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL is not set in .env file');
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const NAMES = {
  company: 'Dispatch Test Company',
  vendor: 'Dispatch Test Vendor',
  product: 'Dispatch Test Cement',
  purchaser: 'Dispatch Test Purchaser',
  clientA: 'Dispatch Test Client A',
  clientB: 'Dispatch Test Client B',
};

async function nextApId(client) {
  const { rows } = await client.query(
    `SELECT ap_id FROM account_payables ORDER BY created_at DESC, id DESC LIMIT 1`
  );
  let next = 1;
  if (rows[0]?.ap_id) {
    const match = String(rows[0].ap_id).match(/^AP_(\d+)$/);
    if (match) next = parseInt(match[1], 10) + 1;
  }
  return `AP_${String(next).padStart(5, '0')}`;
}

async function nextArId(client) {
  const { rows } = await client.query(
    `SELECT ar_id FROM account_receivables ORDER BY created_at DESC, id DESC LIMIT 1`
  );
  let next = 1;
  if (rows[0]?.ar_id) {
    const numeric = String(rows[0].ar_id).replace(/\D/g, '');
    if (numeric) next = parseInt(numeric, 10) + 1;
  }
  return String(next).padStart(7, '0');
}

async function ensureCompany(client) {
  const existing = await client.query(
    `SELECT id, company_name FROM companies WHERE company_name = $1 LIMIT 1`,
    [NAMES.company]
  );
  if (existing.rows[0]) {
    console.log(`⏭️  Company exists: ${existing.rows[0].company_name}`);
    return existing.rows[0];
  }

  const tax = `DT${Date.now().toString(36).slice(-5).toUpperCase()}`;
  const { rows } = await client.query(
    `INSERT INTO companies (company_name, company_address, city, tax_number, created_at, updated_at)
     VALUES ($1, $2, $3, $4, NOW(), NOW())
     RETURNING id, company_name`,
    [NAMES.company, 'Test Industrial Area', 'Lahore', tax]
  );
  console.log(`✅ Company created: ${rows[0].company_name}`);
  return rows[0];
}

async function ensureVendor(client) {
  const existing = await client.query(
    `SELECT id, ap_id, name FROM account_payables WHERE name = $1 LIMIT 1`,
    [NAMES.vendor]
  );
  if (existing.rows[0]) {
    console.log(`⏭️  Vendor exists: ${existing.rows[0].name} (${existing.rows[0].ap_id})`);
    return existing.rows[0];
  }

  const apId = await nextApId(client);
  const { rows } = await client.query(
    `INSERT INTO account_payables
       (ap_id, name, number, address, city, status, balance, initial_balance, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, 'active', '0.00', '0.00', NOW(), NOW())
     RETURNING id, ap_id, name`,
    [apId, NAMES.vendor, '03001234567', 'Vendor Warehouse Road', 'Lahore']
  );
  console.log(`✅ Vendor created: ${rows[0].name} (${rows[0].ap_id})`);
  return rows[0];
}

async function ensureProduct(client, company) {
  const existing = await client.query(
    `SELECT id, name, quantity FROM products_inventory WHERE name = $1 LIMIT 1`,
    [NAMES.product]
  );
  if (existing.rows[0]) {
    console.log(`⏭️  Product exists: ${existing.rows[0].name} (qty ${existing.rows[0].quantity})`);
    return existing.rows[0];
  }

  const { rows } = await client.query(
    `INSERT INTO products_inventory
       (name, brand, unit, quantity, current_price, product_category, construction_category,
        company_id, company_name, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
     RETURNING id, name, quantity`,
    [
      NAMES.product,
      'DispatchBrand',
      'bag',
      0,
      100,
      'cement',
      'grey',
      company.id,
      company.company_name,
    ]
  );
  console.log(`✅ Product created: ${rows[0].name}`);
  return rows[0];
}

async function ensureVendorProductLink(client, vendorId, productId) {
  const existing = await client.query(
    `SELECT id FROM account_payable_production_junction
     WHERE account_payable_id = $1 AND product_id = $2 LIMIT 1`,
    [vendorId, productId]
  );
  if (existing.rows[0]) {
    console.log('⏭️  Vendor ↔ product link exists');
    return;
  }
  await client.query(
    `INSERT INTO account_payable_production_junction
       (account_payable_id, product_id, created_at, updated_at)
     VALUES ($1, $2, NOW(), NOW())`,
    [vendorId, productId]
  );
  console.log('✅ Vendor ↔ product linked');
}

async function ensurePurchaser(client) {
  const existing = await client.query(
    `SELECT id, name FROM purchasers WHERE name = $1 LIMIT 1`,
    [NAMES.purchaser]
  );
  if (existing.rows[0]) {
    console.log(`⏭️  Purchaser exists: ${existing.rows[0].name}`);
    return existing.rows[0];
  }

  const { rows } = await client.query(
    `INSERT INTO purchasers (name, number, city, status, created_at, updated_at)
     VALUES ($1, $2, $3, 'active', NOW(), NOW())
     RETURNING id, name`,
    [NAMES.purchaser, '03007654321', 'Lahore']
  );
  console.log(`✅ Purchaser created: ${rows[0].name}`);
  return rows[0];
}

async function ensurePurchaserVendorLink(client, purchaserId, vendorId) {
  const existing = await client.query(
    `SELECT id FROM purchaser_account_payable_junction
     WHERE purchaser_id = $1 AND account_payable_id = $2 LIMIT 1`,
    [purchaserId, vendorId]
  );
  if (existing.rows[0]) {
    console.log('⏭️  Purchaser ↔ vendor link exists');
    return;
  }
  await client.query(
    `INSERT INTO purchaser_account_payable_junction
       (purchaser_id, account_payable_id, created_at, updated_at)
     VALUES ($1, $2, NOW(), NOW())`,
    [purchaserId, vendorId]
  );
  console.log('✅ Purchaser ↔ vendor linked');
}

async function ensurePurchaserProductLink(client, purchaserId, productId) {
  const existing = await client.query(
    `SELECT id FROM purchasers_product_junction
     WHERE purchaser_id = $1 AND product_id = $2 LIMIT 1`,
    [purchaserId, productId]
  );
  if (existing.rows[0]) {
    console.log('⏭️  Purchaser ↔ product link exists');
    return;
  }
  await client.query(
    `INSERT INTO purchasers_product_junction
       (purchaser_id, product_id, created_at, updated_at)
     VALUES ($1, $2, NOW(), NOW())`,
    [purchaserId, productId]
  );
  console.log('✅ Purchaser ↔ product linked');
}

async function ensureClient(client, name, city) {
  const existing = await client.query(
    `SELECT id, ar_id, name FROM account_receivables WHERE name = $1 LIMIT 1`,
    [name]
  );
  if (existing.rows[0]) {
    console.log(`⏭️  Client exists: ${existing.rows[0].name} (${existing.rows[0].ar_id})`);
    return existing.rows[0];
  }

  const arId = await nextArId(client);
  const { rows } = await client.query(
    `INSERT INTO account_receivables
       (ar_id, name, number, city, address, status, balance, initial_balance,
        construction_category, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, 'active', '0.00', '0.00', 'both', NOW(), NOW())
     RETURNING id, ar_id, name`,
    [arId, name, '03009876543', city, `${city} Site Address`]
  );
  console.log(`✅ Client created: ${rows[0].name} (${rows[0].ar_id})`);
  return rows[0];
}

async function main() {
  const client = await pool.connect();
  try {
    console.log('🌱 Seeding dispatch logistics test data...\n');
    await client.query('BEGIN');

    const company = await ensureCompany(client);
    const vendor = await ensureVendor(client);
    const product = await ensureProduct(client, company);
    await ensureVendorProductLink(client, vendor.id, product.id);

    const purchaser = await ensurePurchaser(client);
    await ensurePurchaserVendorLink(client, purchaser.id, vendor.id);
    await ensurePurchaserProductLink(client, purchaser.id, product.id);

    const clientA = await ensureClient(client, NAMES.clientA, 'Lahore');
    const clientB = await ensureClient(client, NAMES.clientB, 'Karachi');

    await client.query('COMMIT');

    console.log('\n🎉 Dispatch test seed ready.\n');
    console.log('Use these in Daily Book / scenario tests:');
    console.log(`  Vendor:    ${vendor.name}  (${vendor.ap_id || vendor.id})`);
    console.log(`  Product:   ${product.name}`);
    console.log(`  Purchaser: ${purchaser.name}`);
    console.log(`  Client A:  ${clientA.name}  (${clientA.ar_id})`);
    console.log(`  Client B:  ${clientB.name}  (${clientB.ar_id})`);
    console.log('\nNext:');
    console.log('  npm run test:dispatch -- all');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Seed failed:', error.message || error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
