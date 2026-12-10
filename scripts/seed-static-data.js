/**
 * Seed static / reference data needed for Site Tracking + Procure:
 * plot sizes, construction stage templates, companies, sample products,
 * cash accounts, purchaser master + link to purchaser@gmail.com.
 *
 * Idempotent — safe to re-run.
 */
import 'dotenv/config';
import { Pool } from 'pg';
import { randomBytes } from 'crypto';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const PLOT_SIZES = [
  { name: '1 Marla', sortOrder: 1, scale: 1 },
  { name: '3 Marla', sortOrder: 2, scale: 3 },
  { name: '5 Marla', sortOrder: 3, scale: 5 },
  { name: '10 Marla', sortOrder: 4, scale: 10 },
  { name: '15 Marla', sortOrder: 5, scale: 15 },
  { name: '1 Kanal', sortOrder: 6, scale: 20 },
  { name: 'Other', sortOrder: 99, scale: 5 },
];

/**
 * Catalog stage templates from portable sb_procurement_stage_material_v1 dump.
 * Per-site rates live in stage_materials JSON; catalog stores qty only.
 */
const STAGE_NAMES = [
  'Ground Floor',
  'Basement',
  'First Floor',
  '2nd Floor',
  '3rd Floor',
];

const COMPANIES = [
  {
    company_name: 'Adil Steel',
    company_address: '123 Main Street, Industrial Area',
    city: 'Lahore',
    letterhead_key: 'adil-steel',
  },
  {
    company_name: 'Makbool Building Material',
    company_address: '456 Commercial Avenue, Gulberg',
    city: 'Lahore',
    letterhead_key: 'maqbool',
  },
  {
    company_name: 'Hafiz Daniyal Building Material',
    company_address: '789 Market Road, Model Town',
    city: 'Lahore',
    letterhead_key: 'hafiz-daniyal',
  },
  {
    company_name: 'Syed Sanitary',
    company_address: '321 Business Plaza, Ferozepur Road',
    city: 'Lahore',
    letterhead_key: 'maknisa',
  },
  {
    company_name: 'Maple Leaf Cement',
    company_address: 'Iskanderabad, Mianwali',
    city: 'Mianwali',
    letterhead_key: 'maple-leaf',
  },
  {
    company_name: 'Lucky Cement',
    company_address: 'Pezo, Karachi',
    city: 'Karachi',
    letterhead_key: 'lucky-cement',
  },
  {
    company_name: 'DG Khan Cement',
    company_address: 'Dera Ghazi Khan',
    city: 'Dera Ghazi Khan',
    letterhead_key: 'dg-khan',
  },
];

/** Generic materials (site ask layer). SKUs link via nominal. */
const NOMINALS = [
  { name: 'Cement', unit: 'bags' },
  { name: 'Bricks', unit: 'nos' },
  { name: 'Steel', unit: 'kg' },
  { name: 'Sand', unit: 'cft' },
  { name: 'Crush / Bujer', unit: 'cft' },
  { name: 'Test Material', unit: 'kg' },
];

/**
 * Catalog SKUs — portable dump names (CEMENT, BRICKS, …) plus company brands
 * under the same generic (e.g. expand Cement → Maple Leaf / Lucky / DG Khan).
 */
const PRODUCTS = [
  {
    company: 'Makbool Building Material',
    name: 'CEMENT',
    brand: 'Local',
    unit: 'bags',
    product_category: 'Cement',
    construction_category: 'grey',
    current_price: 1000,
    nominal: 'Cement',
  },
  {
    company: 'Maple Leaf Cement',
    name: 'Cement',
    brand: 'Maple Leaf',
    unit: 'bags',
    product_category: 'Cement',
    construction_category: 'grey',
    current_price: 1480,
    nominal: 'Cement',
  },
  {
    company: 'Lucky Cement',
    name: 'Cement',
    brand: 'Lucky',
    unit: 'bags',
    product_category: 'Cement',
    construction_category: 'grey',
    current_price: 1460,
    nominal: 'Cement',
  },
  {
    company: 'DG Khan Cement',
    name: 'Cement',
    brand: 'DG Khan',
    unit: 'bags',
    product_category: 'Cement',
    construction_category: 'grey',
    current_price: 1450,
    nominal: 'Cement',
  },
  {
    company: 'Makbool Building Material',
    name: 'BRICKS',
    brand: 'Local',
    unit: 'nos',
    product_category: 'Masonry',
    construction_category: 'grey',
    current_price: 10,
    nominal: 'Bricks',
  },
  {
    company: 'Makbool Building Material',
    name: 'STEEL',
    brand: 'Local',
    unit: 'kg',
    product_category: 'Steel',
    construction_category: 'grey',
    current_price: 150,
    nominal: 'Steel',
  },
  {
    company: 'Adil Steel',
    name: 'Steel Bar 1/2"',
    brand: 'Adil',
    unit: 'kg',
    product_category: 'Steel',
    construction_category: 'grey',
    current_price: 280,
    nominal: 'Steel',
  },
  {
    company: 'Makbool Building Material',
    name: 'SAND',
    brand: 'Local',
    unit: 'cft',
    product_category: 'Aggregates',
    construction_category: 'grey',
    current_price: 80,
    nominal: 'Sand',
  },
  {
    company: 'Makbool Building Material',
    name: 'BUJER',
    brand: 'Local',
    unit: 'cft',
    product_category: 'Aggregates',
    construction_category: 'grey',
    current_price: 200,
    nominal: 'Crush / Bujer',
  },
  {
    company: 'Makbool Building Material',
    name: 'TEST',
    brand: 'Local',
    unit: 'kg',
    product_category: 'Other',
    construction_category: 'grey',
    current_price: 0,
    nominal: 'Test Material',
  },
];

/**
 * BOM qty from portable dump (not scaled — same template for every plot size).
 * Keys = product name @ preferred company (also matched by name alone in dump seed).
 */
const STAGE_BOM = {
  'Ground Floor': [
    { product: 'CEMENT', company: 'Makbool Building Material', qty: 1000 },
    { product: 'BRICKS', company: 'Makbool Building Material', qty: 5000 },
    { product: 'STEEL', company: 'Makbool Building Material', qty: 6000 },
    { product: 'SAND', company: 'Makbool Building Material', qty: 810 },
  ],
  Basement: [
    { product: 'CEMENT', company: 'Makbool Building Material', qty: 1000 },
    { product: 'STEEL', company: 'Makbool Building Material', qty: 1000 },
    { product: 'SAND', company: 'Makbool Building Material', qty: 100 },
  ],
  'First Floor': [
    { product: 'CEMENT', company: 'Makbool Building Material', qty: 10 },
    { product: 'BRICKS', company: 'Makbool Building Material', qty: 23 },
    { product: 'SAND', company: 'Makbool Building Material', qty: 34 },
    { product: 'TEST', company: 'Makbool Building Material', qty: 200 },
  ],
  '2nd Floor': [
    { product: 'BRICKS', company: 'Makbool Building Material', qty: 32 },
  ],
  '3rd Floor': [
    { product: 'CEMENT', company: 'Makbool Building Material', qty: 0 },
    { product: 'BRICKS', company: 'Makbool Building Material', qty: 0 },
    { product: 'STEEL', company: 'Makbool Building Material', qty: 0 },
    { product: 'SAND', company: 'Makbool Building Material', qty: 0 },
    { product: 'BUJER', company: 'Makbool Building Material', qty: 100 },
  ],
};

const ACCOUNTS = [
  {
    name: 'Main Cash',
    account_number: 'CASH-001',
    handler: 'Admin',
    account_type: 'cash',
    balance: 0,
    city: 'Lahore',
  },
  {
    name: 'Petty Cash',
    account_number: 'PETTY-001',
    handler: 'Admin',
    account_type: 'petty',
    balance: 0,
    city: 'Lahore',
  },
  {
    name: 'HBL Bank',
    account_number: 'HBL-001',
    handler: 'Admin',
    account_type: 'bank',
    balance: 0,
    city: 'Lahore',
  },
];

function taxNumber() {
  return randomBytes(4).toString('hex').slice(0, 7).toUpperCase();
}

async function seedPlotSizes() {
  console.log('\n--- Plot sizes ---');
  for (const ps of PLOT_SIZES) {
    await pool.query(
      `INSERT INTO plot_sizes (name, sort_order, created_at, updated_at)
       VALUES ($1, $2, NOW(), NOW())
       ON CONFLICT (name) DO UPDATE SET sort_order = EXCLUDED.sort_order, updated_at = NOW()`,
      [ps.name, ps.sortOrder],
    );
    console.log(`  ✓ ${ps.name}`);
  }
}

async function seedStagesAndBom(productMap) {
  console.log('\n--- Stages + sample BOM ---');
  const plots = await pool.query(
    'SELECT id, name FROM plot_sizes ORDER BY sort_order, id',
  );

  for (const plot of plots.rows) {
    // Dump qtys are absolute templates — do not scale by plot size.
    let stageCount = 0;
    let itemCount = 0;

    for (const stageName of STAGE_NAMES) {
      const existing = await pool.query(
        `SELECT id FROM stages WHERE name = $1 AND plot_size_id = $2`,
        [stageName, plot.id],
      );
      let stageId = existing.rows[0]?.id;
      if (!stageId) {
        const inserted = await pool.query(
          `INSERT INTO stages (name, plot_size_id, created_at, updated_at)
           VALUES ($1, $2, NOW(), NOW())
           RETURNING id`,
          [stageName, plot.id],
        );
        stageId = inserted.rows[0].id;
        stageCount += 1;
      }

      const bom = STAGE_BOM[stageName] || [];
      for (const line of bom) {
        const key = `${line.company}::${line.product}`;
        const productId = productMap.get(key);
        if (!productId) continue;
        const qty = Number(line.qty) || 0;
        const hasItem = await pool.query(
          `SELECT id FROM stage_items WHERE stage_id = $1 AND product_id = $2`,
          [stageId, productId],
        );
        if (hasItem.rows.length) {
          await pool.query(
            `UPDATE stage_items SET qty = $1, updated_at = NOW() WHERE id = $2`,
            [qty, hasItem.rows[0].id],
          );
        } else {
          await pool.query(
            `INSERT INTO stage_items (stage_id, product_id, qty, created_at, updated_at)
             VALUES ($1, $2, $3, NOW(), NOW())`,
            [stageId, productId, qty],
          );
          itemCount += 1;
        }
      }
    }
    console.log(`  ✓ ${plot.name}: +${stageCount} stages, +${itemCount} BOM lines`);
  }
}

async function seedCompanies() {
  console.log('\n--- Companies ---');
  const map = new Map();
  for (const c of COMPANIES) {
    const existing = await pool.query(
      `SELECT id FROM companies WHERE company_name = $1`,
      [c.company_name],
    );
    if (existing.rows.length) {
      await pool.query(
        `UPDATE companies SET
           company_address = COALESCE(company_address, $2),
           city = COALESCE(city, $3),
           letterhead_key = COALESCE(letterhead_key, $4),
           updated_at = NOW()
         WHERE id = $1`,
        [existing.rows[0].id, c.company_address, c.city, c.letterhead_key],
      );
      map.set(c.company_name, existing.rows[0].id);
      console.log(`  · ${c.company_name} (exists)`);
    } else {
      const inserted = await pool.query(
        `INSERT INTO companies (
           company_name, company_address, city, tax_number, letterhead_key, created_at, updated_at
         ) VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
         RETURNING id`,
        [c.company_name, c.company_address, c.city, taxNumber(), c.letterhead_key],
      );
      map.set(c.company_name, inserted.rows[0].id);
      console.log(`  ✓ ${c.company_name}`);
    }
  }
  return map;
}

async function seedNominals() {
  console.log('\n--- Product nominals (generics) ---');
  const map = new Map();
  for (const n of NOMINALS) {
    const existing = await pool.query(
      `SELECT id FROM product_nominals
       WHERE lower(btrim(name)) = lower(btrim($1))
         AND lower(btrim(coalesce(unit, ''))) = lower(btrim(coalesce($2, '')))`,
      [n.name, n.unit],
    );
    let id = existing.rows[0]?.id;
    if (id) {
      await pool.query(
        `UPDATE product_nominals SET name = $2, unit = $3, updated_at = NOW() WHERE id = $1`,
        [id, n.name, n.unit],
      );
      console.log(`  · ${n.name}`);
    } else {
      const inserted = await pool.query(
        `INSERT INTO product_nominals (name, unit, created_at, updated_at)
         VALUES ($1, $2, NOW(), NOW())
         RETURNING id`,
        [n.name, n.unit],
      );
      id = inserted.rows[0].id;
      console.log(`  ✓ ${n.name}`);
    }
    map.set(n.name, id);
  }
  return map;
}

async function seedProducts(companyMap, nominalMap) {
  console.log('\n--- Sample products (SKU under nominal) ---');
  const productMap = new Map();
  for (const p of PRODUCTS) {
    const companyId = companyMap.get(p.company);
    if (!companyId) {
      console.log(`  ! skip ${p.name} — company missing: ${p.company}`);
      continue;
    }
    const nominalId = nominalMap.get(p.nominal);
    if (!nominalId) {
      console.log(`  ! skip ${p.name} — nominal missing: ${p.nominal}`);
      continue;
    }
    const existing = await pool.query(
      `SELECT id FROM products_inventory
       WHERE company_id = $1 AND lower(name) = lower($2)`,
      [companyId, p.name],
    );
    let id = existing.rows[0]?.id;
    if (id) {
      await pool.query(
        `UPDATE products_inventory SET
           brand = $2, unit = $3, product_category = $4,
           construction_category = $5::construction_category,
           current_price = $6, company_name = $7, nominal_id = $8, updated_at = NOW()
         WHERE id = $1`,
        [
          id,
          p.brand,
          p.unit,
          p.product_category,
          p.construction_category,
          p.current_price,
          p.company,
          nominalId,
        ],
      );
      console.log(`  · ${p.nominal} ← ${p.company} / ${p.brand || p.name}`);
    } else {
      const inserted = await pool.query(
        `INSERT INTO products_inventory (
           name, brand, unit, quantity, current_price, product_category,
           construction_category, company_id, company_name, nominal_id, created_at, updated_at
         ) VALUES (
           $1, $2, $3, 0, $4, $5,
           $6::construction_category, $7, $8, $9, NOW(), NOW()
         ) RETURNING id`,
        [
          p.name,
          p.brand,
          p.unit,
          p.current_price,
          p.product_category,
          p.construction_category,
          companyId,
          p.company,
          nominalId,
        ],
      );
      id = inserted.rows[0].id;
      console.log(`  ✓ ${p.nominal} ← ${p.company} / ${p.brand || p.name}`);
    }
    productMap.set(`${p.company}::${p.name}`, id);
  }
  return productMap;
}

async function seedAccounts() {
  console.log('\n--- Accounts ---');
  for (const a of ACCOUNTS) {
    const existing = await pool.query(
      `SELECT id FROM accounts WHERE account_number = $1 OR lower(name) = lower($2)`,
      [a.account_number, a.name],
    );
    if (existing.rows.length) {
      console.log(`  · ${a.name}`);
      continue;
    }
    await pool.query(
      `INSERT INTO accounts (
         name, account_number, handler, account_type, balance, status, city, created_at, updated_at
       ) VALUES (
         $1, $2, $3, $4::account_type, $5, 'active', $6, NOW(), NOW()
       )`,
      [a.name, a.account_number, a.handler, a.account_type, a.balance, a.city],
    );
    console.log(`  ✓ ${a.name}`);
  }
}

async function seedPurchaserMaster(companyMap, productMap) {
  console.log('\n--- Purchaser master + user link ---');
  let purchaserId;
  const existing = await pool.query(
    `SELECT id FROM purchasers WHERE lower(name) = lower($1)`,
    ['Default Purchaser'],
  );
  if (existing.rows.length) {
    purchaserId = existing.rows[0].id;
    console.log('  · Default Purchaser exists');
  } else {
    const inserted = await pool.query(
      `INSERT INTO purchasers (name, number, city, status, created_at, updated_at)
       VALUES ('Default Purchaser', '03000000002', 'Lahore', 'active', NOW(), NOW())
       RETURNING id`,
    );
    purchaserId = inserted.rows[0].id;
    console.log('  ✓ Default Purchaser');
  }

  // Attach to companies (Procure wall)
  for (const [, companyId] of companyMap) {
    await pool.query(
      `UPDATE companies SET purchaser_id = COALESCE(purchaser_id, $1), updated_at = NOW()
       WHERE id = $2`,
      [purchaserId, companyId],
    );
  }
  console.log('  ✓ companies.purchaser_id linked');

  // Link login user purchaser@gmail.com if present
  const user = await pool.query(
    `SELECT id, purchaser_id FROM users WHERE lower(email) = lower($1)`,
    ['purchaser@gmail.com'],
  );
  if (user.rows.length) {
    await pool.query(
      `UPDATE users SET
         purchaser_id = $1,
         purchaser_all_products = true,
         role = 'purchaser',
         updated_at = NOW()
       WHERE id = $2`,
      [purchaserId, user.rows[0].id],
    );
    console.log('  ✓ purchaser@gmail.com → Default Purchaser');
  } else {
    console.log('  · purchaser@gmail.com not found (skip user link)');
  }

  // All-products flag covers junction; still add cement+steel junctions for clarity
  const sampleKeys = [
    'Makbool Building Material::CEMENT',
    'Maple Leaf Cement::Cement',
    'Lucky Cement::Cement',
    'DG Khan Cement::Cement',
    'Makbool Building Material::STEEL',
    'Adil Steel::Steel Bar 1/2"',
  ];
  for (const key of sampleKeys) {
    const productId = productMap.get(key);
    if (!productId) continue;
    const j = await pool.query(
      `SELECT id FROM purchasers_product_junction
       WHERE purchaser_id = $1 AND product_id = $2`,
      [purchaserId, productId],
    );
    if (!j.rows.length) {
      await pool.query(
        `INSERT INTO purchasers_product_junction (purchaser_id, product_id, created_at, updated_at)
         VALUES ($1, $2, NOW(), NOW())`,
        [purchaserId, productId],
      );
    }
  }
}

async function seedAgency() {
  console.log('\n--- Agency ---');
  try {
    const existing = await pool.query(
      `SELECT id FROM agencies WHERE lower(agency_name) = lower($1)`,
      ['Default Agency'],
    );
    if (existing.rows.length) {
      console.log('  · Default Agency');
      return;
    }
    await pool.query(
      `INSERT INTO agencies (agency_name, address, city, phone, status, created_at, updated_at)
       VALUES ('Default Agency', 'Lahore', 'Lahore', '03000000099', 'active', NOW(), NOW())`,
    );
    console.log('  ✓ Default Agency');
  } catch (e) {
    console.log(`  · agencies skipped: ${e.message}`);
  }
}

async function main() {
  console.log('Seeding static / reference data...');
  await seedPlotSizes();
  const companyMap = await seedCompanies();
  const nominalMap = await seedNominals();
  const productMap = await seedProducts(companyMap, nominalMap);
  await seedStagesAndBom(productMap);
  await seedAccounts();
  await seedPurchaserMaster(companyMap, productMap);
  await seedAgency();

  const summary = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM plot_sizes) AS plot_sizes,
      (SELECT COUNT(*)::int FROM stages) AS stages,
      (SELECT COUNT(*)::int FROM stage_items) AS stage_items,
      (SELECT COUNT(*)::int FROM companies) AS companies,
      (SELECT COUNT(*)::int FROM product_nominals) AS nominals,
      (SELECT COUNT(*)::int FROM products_inventory) AS products,
      (SELECT COUNT(*)::int FROM products_inventory WHERE nominal_id IS NOT NULL) AS products_linked,
      (SELECT COUNT(*)::int FROM accounts) AS accounts,
      (SELECT COUNT(*)::int FROM purchasers) AS purchasers
  `);
  console.log('\n=== Summary ===');
  console.log(summary.rows[0]);
  console.log('\nDone. New sites with a plot size will auto-copy these stage templates.');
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
