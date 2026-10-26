/**
 * Import products from supabase-backup/products_inventory_rows.csv
 * into the live DB, mapping each row to an existing company by name
 * (CSV company UUIDs do not match live IDs).
 *
 * - Quantity always 0 (no phantom stock without batches)
 * - Alias: "Maqbool Building Material" → live "Makbool Building Material"
 * - Skip existing id or name+brand+company_id duplicates
 * - Does not create companies
 *
 * Usage:
 *   node scripts/import-products-from-backup.mjs
 */
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CSV_PATH = path.resolve(
  __dirname,
  '../../supabase-backup/products_inventory_rows.csv'
);

/** Minimal RFC4180-ish CSV parse (handles quoted commas / quotes). */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let i = 0;
  let inQuotes = false;
  const s = text.replace(/^\uFEFF/, '');
  while (i < s.length) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      field += ch;
      i++;
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      i++;
      continue;
    }
    if (ch === ',') {
      row.push(field);
      field = '';
      i++;
      continue;
    }
    if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.some((c) => String(c).trim() !== '')) rows.push(row);
      row = [];
      i++;
      continue;
    }
    field += ch;
    i++;
  }
  if (field.length || row.length) {
    row.push(field);
    if (row.some((c) => String(c).trim() !== '')) rows.push(row);
  }
  if (!rows.length) return [];
  const header = rows[0].map((h) => String(h).trim());
  return rows.slice(1).map((cols) => {
    const obj = {};
    for (let j = 0; j < header.length; j++) obj[header[j]] = cols[j] ?? '';
    return obj;
  });
}

function normName(s) {
  return String(s || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

/** CSV name → look up live company under this key (after alias). */
const COMPANY_ALIASES = {
  'maqbool building material': 'makbool building material',
};

const c = new pg.Client({ connectionString: process.env.DATABASE_URL });
await c.connect();

try {
  if (!fs.existsSync(CSV_PATH)) {
    throw new Error(`CSV not found: ${CSV_PATH}`);
  }

  const rows = parseCsv(fs.readFileSync(CSV_PATH, 'utf8'));
  console.log(`CSV products: ${rows.length}`);

  const companies = (
    await c.query(`SELECT id, company_name FROM companies ORDER BY company_name`)
  ).rows;
  console.log(`Live companies: ${companies.length}`);
  for (const co of companies) {
    console.log(`  - ${co.company_name} (${co.id})`);
  }

  const byNormName = new Map();
  for (const co of companies) {
    byNormName.set(normName(co.company_name), co);
  }

  function resolveCompany(csvName) {
    const n = normName(csvName);
    if (!n) return null;
    const aliased = COMPANY_ALIASES[n] || n;
    return byNormName.get(aliased) || byNormName.get(n) || null;
  }

  const existing = (
    await c.query(
      `SELECT id, name, brand, company_id FROM products_inventory`
    )
  ).rows;
  const existingIds = new Set(existing.map((p) => p.id));
  const existingKey = new Set(
    existing.map(
      (p) =>
        `${normName(p.name)}|${normName(p.brand)}|${p.company_id || ''}`
    )
  );

  let inserted = 0;
  let skippedId = 0;
  let skippedDup = 0;
  let skippedUnmapped = 0;
  const perCompany = new Map();
  const unmappedNames = new Set();

  await c.query('BEGIN');

  for (const r of rows) {
    const id = String(r.id || '').trim();
    const name = String(r.name || '').trim();
    if (!id || !name) continue;

    if (existingIds.has(id)) {
      skippedId++;
      continue;
    }

    const csvCompanyName = String(r.company_name || '').trim();
    const live = resolveCompany(csvCompanyName);
    if (!live) {
      skippedUnmapped++;
      unmappedNames.add(csvCompanyName || '(empty)');
      continue;
    }

    const brand = String(r.brand || '').trim() || null;
    const unit = String(r.unit || '').trim() || null;
    const product_category = String(r.product_category || '').trim() || null;
    let construction_category = String(r.construction_category || '').trim() || null;
    if (
      construction_category &&
      !['grey', 'finishing', 'both'].includes(construction_category)
    ) {
      construction_category = 'grey';
    }
    const current_price = parseFloat(r.current_price) || 0;
    const company_id = live.id;
    const company_name = live.company_name;

    const key = `${normName(name)}|${normName(brand)}|${company_id}`;
    if (existingKey.has(key)) {
      skippedDup++;
      continue;
    }

    await c.query(
      `INSERT INTO products_inventory (
         id, name, brand, unit, quantity, current_price,
         product_category, construction_category,
         company_id, company_name, created_at, updated_at
       ) VALUES (
         $1, $2, $3, $4, 0, $5,
         $6, $7::construction_category,
         $8, $9, NOW(), NOW()
       )`,
      [
        id,
        name,
        brand,
        unit,
        current_price,
        product_category,
        construction_category,
        company_id,
        company_name,
      ]
    );

    existingIds.add(id);
    existingKey.add(key);
    inserted++;
    perCompany.set(company_name, (perCompany.get(company_name) || 0) + 1);
  }

  await c.query('COMMIT');

  console.log('\n── Import summary ──');
  console.log(`  inserted: ${inserted}`);
  console.log(`  skipped (same id): ${skippedId}`);
  console.log(`  skipped (name+brand+company dup): ${skippedDup}`);
  console.log(`  skipped (unmapped company): ${skippedUnmapped}`);
  if (unmappedNames.size) {
    console.log(`  unmapped names: ${[...unmappedNames].join(' | ')}`);
  }
  console.log('  inserted per company:');
  for (const [name, n] of [...perCompany.entries()].sort()) {
    console.log(`    ${name}: ${n}`);
  }

  const totals = (
    await c.query(
      `SELECT COALESCE(company_name, '(none)') AS company_name, COUNT(*)::int AS n
       FROM products_inventory
       GROUP BY company_name
       ORDER BY company_name`
    )
  ).rows;
  console.log('\n── products_inventory by company (live) ──');
  for (const r of totals) console.log(`  ${r.company_name}: ${r.n}`);

  const orphan = (
    await c.query(
      `SELECT COUNT(*)::int AS n FROM products_inventory p
       WHERE p.company_id IS NOT NULL
         AND NOT EXISTS (SELECT 1 FROM companies c WHERE c.id = p.company_id)`
    )
  ).rows[0].n;
  console.log(`\n  orphan company_id rows: ${orphan}`);
  if (orphan > 0) process.exitCode = 1;
} catch (e) {
  try {
    await c.query('ROLLBACK');
  } catch {
    /* ignore */
  }
  console.error('FAILED:', e.message || e);
  process.exitCode = 1;
} finally {
  await c.end();
}
