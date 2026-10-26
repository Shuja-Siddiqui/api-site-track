/**
 * Flush products_inventory, then import from Maknisa Software Data.xlsx.
 *
 * - Quantity / price always 0
 * - Company from each sheet's "Company Name" footer → live companies by name (+ aliases)
 * - Skips Sheet1 (no products)
 *
 * Usage: node scripts/import-products-from-xlsx.mjs
 */
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';
import XLSX from 'xlsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const XLSX_PATH = path.resolve(__dirname, '../../Maknisa Software Data.xlsx');

const SKIP_SHEETS = new Set(['sheet1']);

/** Excel company footer (normalized) → look up live company under this key */
const COMPANY_ALIASES = {
  'adil steel': 'adil steel',
  'hafiz danial building material': 'hafiz daniyal building material',
  'maqbool building material': 'maqbool building material',
  'syed sanitary': 'syed sanitary',
};

function normName(s) {
  return String(s || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function mapConstructionCategory(raw) {
  const n = normName(raw);
  if (!n) return null;
  if (n === 'gray' || n === 'grey') return 'grey';
  if (n === 'finishing') return 'finishing';
  if (n === 'both') return 'both';
  return 'grey';
}

/** Extract company name from a cell like "Company Name : Syed Sanitary" or "Company Name ADIL STEEL" */
function parseCompanyFooter(text) {
  const s = String(text || '').trim();
  if (!/company\s*name/i.test(s)) return null;
  let rest = s.replace(/^.*?company\s*name\s*:?\s*/i, '').trim();
  // Sometimes label and value are in different cells — caller may pass value only
  if (!rest || /^company\s*name$/i.test(rest)) return null;
  return rest;
}

function cellStr(row, idx) {
  const v = row[idx];
  if (v == null || v === '') return '';
  return String(v).trim();
}

function isProductRow(row) {
  const sno = cellStr(row, 0);
  const name = cellStr(row, 4);
  if (!name) return false;
  if (!/^\d+(\.0+)?$/.test(sno)) return false;
  return true;
}

function findCompanyOnSheet(rows) {
  for (const row of rows) {
    for (let i = 0; i < row.length; i++) {
      const text = cellStr(row, i);
      if (!/company\s*name/i.test(text)) continue;

      const fromSame = parseCompanyFooter(text);
      if (fromSame) return fromSame;

      // Value in a later column on same row
      for (let j = i + 1; j < row.length; j++) {
        const next = cellStr(row, j);
        if (next && !/^company\s*name/i.test(next)) return next;
      }
    }
  }
  return null;
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const client = await pool.connect();

try {
  if (!fs.existsSync(XLSX_PATH)) {
    throw new Error(`XLSX not found: ${XLSX_PATH}`);
  }

  const workbook = XLSX.readFile(XLSX_PATH, { cellDates: false });
  console.log(`File: ${XLSX_PATH}`);
  console.log(`Sheets: ${workbook.SheetNames.join(', ')}`);

  const companies = (
    await client.query(`SELECT id, company_name FROM companies ORDER BY company_name`)
  ).rows;
  console.log(`Live companies: ${companies.length}`);
  for (const co of companies) {
    console.log(`  - ${co.company_name} (${co.id})`);
  }

  const byNormName = new Map();
  for (const co of companies) {
    byNormName.set(normName(co.company_name), co);
  }

  function resolveCompany(excelName) {
    const n = normName(excelName);
    if (!n) return null;
    const aliased = COMPANY_ALIASES[n] || n;
    return byNormName.get(aliased) || byNormName.get(n) || null;
  }

  const pending = []; // { sheet, name, brand, unit, product_category, construction_category, company }

  for (const sheetName of workbook.SheetNames) {
    if (SKIP_SHEETS.has(normName(sheetName))) {
      console.log(`\nSkip sheet: ${sheetName}`);
      continue;
    }

    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      defval: '',
      raw: false,
    });

    const excelCompany = findCompanyOnSheet(rows);
    if (!excelCompany) {
      // No company footer — skip if also no product rows
      const anyProducts = rows.some(isProductRow);
      if (!anyProducts) {
        console.log(`\nSkip sheet (no products / no company): ${sheetName}`);
        continue;
      }
      throw new Error(`Sheet "${sheetName}" has products but no Company Name footer`);
    }

    const live = resolveCompany(excelCompany);
    if (!live) {
      throw new Error(
        `Sheet "${sheetName}": could not map company "${excelCompany}" to a live companies row`
      );
    }

    let count = 0;
    for (const row of rows) {
      if (!isProductRow(row)) continue;
      pending.push({
        sheet: sheetName,
        name: cellStr(row, 4),
        brand: cellStr(row, 3) || null,
        unit: cellStr(row, 5) || null,
        product_category: cellStr(row, 1) || null,
        construction_category: mapConstructionCategory(cellStr(row, 2)),
        company: live,
      });
      count++;
    }

    console.log(
      `\n${sheetName}: ${count} product(s) → ${live.company_name} (excel: "${excelCompany}")`
    );
  }

  if (!pending.length) {
    throw new Error('No products found in workbook');
  }

  console.log(`\nTotal to import: ${pending.length}`);

  await client.query('BEGIN');

  // Flush product-linked junctions first, then products
  const junctionTables = [
    'purchasers_product_junction',
    'account_payable_production_junction',
    'invoice_product_junction',
    'transaction_product_junction',
    'transaction_product_sale_junction',
    'batch_inventory',
  ];
  for (const t of junctionTables) {
    try {
      const r = await client.query(`DELETE FROM "${t}"`);
      if (r.rowCount) console.log(`  flushed ${t}: ${r.rowCount}`);
    } catch (err) {
      if (err.code !== '42P01') throw err; // undefined_table
    }
  }

  const del = await client.query(`DELETE FROM products_inventory`);
  console.log(`  flushed products_inventory: ${del.rowCount} row(s)`);

  const perCompany = new Map();
  for (const p of pending) {
    await client.query(
      `INSERT INTO products_inventory (
         id, name, brand, unit, quantity, current_price,
         product_category, construction_category,
         company_id, company_name, created_at, updated_at
       ) VALUES (
         gen_random_uuid(), $1, $2, $3, 0, 0,
         $4, $5::construction_category,
         $6, $7, NOW(), NOW()
       )`,
      [
        p.name,
        p.brand,
        p.unit,
        p.product_category,
        p.construction_category,
        p.company.id,
        p.company.company_name,
      ]
    );
    perCompany.set(
      p.company.company_name,
      (perCompany.get(p.company.company_name) || 0) + 1
    );
  }

  await client.query('COMMIT');

  console.log('\n── Import summary ──');
  console.log(`  inserted: ${pending.length}`);
  console.log('  per company:');
  for (const [name, n] of [...perCompany.entries()].sort()) {
    console.log(`    ${name}: ${n}`);
  }

  const totals = (
    await client.query(
      `SELECT COALESCE(company_name, '(none)') AS company_name, COUNT(*)::int AS n
       FROM products_inventory
       GROUP BY company_name
       ORDER BY company_name`
    )
  ).rows;
  console.log('\n── products_inventory by company (live) ──');
  for (const r of totals) console.log(`  ${r.company_name}: ${r.n}`);
  const grand = totals.reduce((s, r) => s + r.n, 0);
  console.log(`  TOTAL: ${grand}`);
  console.log('Done.');
} catch (err) {
  try {
    await client.query('ROLLBACK');
  } catch {
    /* ignore */
  }
  console.error('FAILED:', err.message || err);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
