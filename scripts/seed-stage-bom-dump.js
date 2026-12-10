/**
 * Seed catalog stages + stage_items from the portable
 * sb_procurement_stage_material_v1 dump (Ground Floor … 3rd Floor).
 *
 * - Products matched by name (Procure uses UUID ids, not ST numeric productId).
 * - Catalog stores productId + qty only (rates live on per-site stage_materials).
 * - Product current_price updated from first non-zero rate in the dump.
 * - Templates applied to every plot size so site-create / Add Stage autofill works.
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

const DUMP = {
  products: [
    { productName: 'CEMENT', unit: 'bags', defaultRate: 1000 },
    { productName: 'BRICKS', unit: 'nos', defaultRate: 10 },
    { productName: 'STEEL', unit: 'kg', defaultRate: 150 },
    { productName: 'SAND', unit: 'cft', defaultRate: 80 },
    { productName: 'BUJER', unit: 'cft', defaultRate: 200 },
    { productName: 'TEST', unit: 'kg', defaultRate: 0 },
  ],
  stages: [
    {
      name: 'Ground Floor',
      stageNumber: 1,
      items: [
        { productName: 'CEMENT', qty: 1000 },
        { productName: 'BRICKS', qty: 5000 },
        { productName: 'STEEL', qty: 6000 },
        { productName: 'SAND', qty: 810 },
      ],
    },
    {
      name: 'Basement',
      stageNumber: 2,
      items: [
        { productName: 'CEMENT', qty: 1000 },
        { productName: 'STEEL', qty: 1000 },
        { productName: 'SAND', qty: 100 },
      ],
    },
    {
      name: 'First Floor',
      stageNumber: 3,
      items: [
        { productName: 'CEMENT', qty: 10 },
        { productName: 'BRICKS', qty: 23 },
        { productName: 'SAND', qty: 34 },
        { productName: 'TEST', qty: 200 },
      ],
    },
    {
      name: '2nd Floor',
      stageNumber: 4,
      items: [{ productName: 'BRICKS', qty: 32 }],
    },
    {
      name: '3rd Floor',
      stageNumber: 5,
      items: [
        { productName: 'CEMENT', qty: 0 },
        { productName: 'BRICKS', qty: 0 },
        { productName: 'STEEL', qty: 0 },
        { productName: 'SAND', qty: 0 },
        { productName: 'BUJER', qty: 100 },
      ],
    },
  ],
};

const FALLBACK_COMPANY = {
  company_name: 'Makbool Building Material',
  company_address: '456 Commercial Avenue, Gulberg',
  city: 'Lahore',
  letterhead_key: 'maqbool',
};

function taxNumber() {
  return randomBytes(4).toString('hex').slice(0, 7).toUpperCase();
}

async function ensureCompany() {
  const existing = await pool.query(
    `SELECT id FROM companies WHERE lower(company_name) = lower($1)`,
    [FALLBACK_COMPANY.company_name],
  );
  if (existing.rows[0]?.id) return existing.rows[0].id;
  const inserted = await pool.query(
    `INSERT INTO companies (
       company_name, company_address, city, tax_number, letterhead_key, created_at, updated_at
     ) VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
     RETURNING id`,
    [
      FALLBACK_COMPANY.company_name,
      FALLBACK_COMPANY.company_address,
      FALLBACK_COMPANY.city,
      taxNumber(),
      FALLBACK_COMPANY.letterhead_key,
    ],
  );
  return inserted.rows[0].id;
}

async function ensureProducts(companyId) {
  console.log('\n--- Products (match by name) ---');
  const byName = new Map();

  for (const p of DUMP.products) {
    const found = await pool.query(
      `SELECT id, name, unit, current_price
       FROM products_inventory
       WHERE lower(name) = lower($1)
       ORDER BY created_at ASC
       LIMIT 1`,
      [p.productName],
    );

    let id = found.rows[0]?.id;
    if (id) {
      await pool.query(
        `UPDATE products_inventory SET
           unit = COALESCE(NULLIF($2, ''), unit),
           current_price = CASE
             WHEN $3::float > 0 THEN $3::float
             ELSE current_price
           END,
           updated_at = NOW()
         WHERE id = $1`,
        [id, p.unit, p.defaultRate],
      );
      console.log(`  · ${p.productName} → ${id}`);
    } else {
      const inserted = await pool.query(
        `INSERT INTO products_inventory (
           name, brand, unit, quantity, current_price, product_category,
           construction_category, company_id, company_name, created_at, updated_at
         ) VALUES (
           $1, 'Local', $2, 0, $3, $4,
           'grey'::construction_category, $5, $6, NOW(), NOW()
         ) RETURNING id`,
        [
          p.productName,
          p.unit,
          p.defaultRate,
          p.productName,
          companyId,
          FALLBACK_COMPANY.company_name,
        ],
      );
      id = inserted.rows[0].id;
      console.log(`  ✓ ${p.productName} → ${id}`);
    }
    byName.set(p.productName.toUpperCase(), id);
  }

  return byName;
}

async function ensurePlotSizes() {
  const defaults = [
    { name: '1 Marla', sortOrder: 1 },
    { name: '3 Marla', sortOrder: 2 },
    { name: '5 Marla', sortOrder: 3 },
    { name: '10 Marla', sortOrder: 4 },
    { name: '15 Marla', sortOrder: 5 },
    { name: '1 Kanal', sortOrder: 6 },
    { name: 'Other', sortOrder: 99 },
  ];
  for (const ps of defaults) {
    await pool.query(
      `INSERT INTO plot_sizes (name, sort_order, created_at, updated_at)
       VALUES ($1, $2, NOW(), NOW())
       ON CONFLICT (name) DO UPDATE SET sort_order = EXCLUDED.sort_order, updated_at = NOW()`,
      [ps.name, ps.sortOrder],
    );
  }
  const rows = await pool.query(
    `SELECT id, name FROM plot_sizes ORDER BY sort_order, id`,
  );
  return rows.rows;
}

async function seedStagesForPlot(plot, productByName) {
  let stageCount = 0;
  let itemCount = 0;

  for (const stage of DUMP.stages) {
    const existing = await pool.query(
      `SELECT id FROM stages WHERE name = $1 AND plot_size_id = $2`,
      [stage.name, plot.id],
    );
    let stageId = existing.rows[0]?.id;
    if (!stageId) {
      const inserted = await pool.query(
        `INSERT INTO stages (name, plot_size_id, created_at, updated_at)
         VALUES ($1, $2, NOW(), NOW())
         RETURNING id`,
        [stage.name, plot.id],
      );
      stageId = inserted.rows[0].id;
      stageCount += 1;
    }

    for (const line of stage.items) {
      const productId = productByName.get(line.productName.toUpperCase());
      if (!productId) {
        console.log(`  ! missing product ${line.productName}`);
        continue;
      }
      const qty = Number(line.qty);
      const safeQty = Number.isFinite(qty) ? qty : 0;
      const hasItem = await pool.query(
        `SELECT id FROM stage_items WHERE stage_id = $1 AND product_id = $2`,
        [stageId, productId],
      );
      if (hasItem.rows.length) {
        await pool.query(
          `UPDATE stage_items SET qty = $1, updated_at = NOW() WHERE id = $2`,
          [safeQty, hasItem.rows[0].id],
        );
      } else {
        await pool.query(
          `INSERT INTO stage_items (stage_id, product_id, qty, created_at, updated_at)
           VALUES ($1, $2, $3, NOW(), NOW())`,
          [stageId, productId, safeQty],
        );
        itemCount += 1;
      }
    }
  }

  return { stageCount, itemCount };
}

async function main() {
  console.log('Seeding catalog stages from portable stage dump...');
  const companyId = await ensureCompany();
  const productByName = await ensureProducts(companyId);
  const plots = await ensurePlotSizes();

  console.log('\n--- Stages + BOM (per plot size) ---');
  for (const plot of plots) {
    const { stageCount, itemCount } = await seedStagesForPlot(plot, productByName);
    console.log(
      `  ✓ ${plot.name}: +${stageCount} stages, +${itemCount} new BOM lines`,
    );
  }

  const summary = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM stages WHERE name = ANY($1::text[])) AS dump_stages,
      (SELECT COUNT(*)::int FROM stage_items si
         JOIN stages s ON s.id = si.stage_id
        WHERE s.name = ANY($1::text[])) AS dump_stage_items
  `, [DUMP.stages.map((s) => s.name)]);

  console.log('\n=== Summary ===');
  console.log(summary.rows[0]);
  console.log(
    '\nCatalog ready. New sites with a plot size will auto-copy these stages;',
  );
  console.log(
    'or add them via Material Data Upload → Add New Stage (materials autofill).',
  );
  console.log(
    'Note: per-site rates/amounts live in stage_materials JSON, not stages table.',
  );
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
