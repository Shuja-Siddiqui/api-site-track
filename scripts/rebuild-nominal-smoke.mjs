/**
 * Greenfield rebuild for product_nominals + linked inventory SKUs.
 *
 * 1) Flush procure ops (txns/batches)
 * 2) Wipe site-ops activity + inventory + nominals (+ site-linked AR clients)
 * 3) Reseed static masters (nominals → branded SKUs)
 * 4) Create two sites via API (AR clients auto-created)
 * 5) Print inventory snapshot grouped by generic (expand Cement → companies)
 *
 * Usage: CONFIRM_REBUILD=YES npm run smoke:nominal-rebuild
 */
import 'dotenv/config';
import { Pool } from 'pg';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const DATABASE_URL = process.env.DATABASE_URL;
const API = process.env.API_BASE || 'http://127.0.0.1:5000';
const EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@gmail.com';
const PASSWORD = process.env.SEED_PASSWORD || '12345678';

if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

if (process.env.CONFIRM_REBUILD !== 'YES') {
  console.error(
    'Refusing to run. Set CONFIRM_REBUILD=YES to wipe + rebuild.\n' +
      '  Example: CONFIRM_REBUILD=YES npm run smoke:nominal-rebuild',
  );
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

function runNpm(script, env = {}) {
  console.log(`\n> npm run ${script}`);
  const result = spawnSync(
    process.platform === 'win32' ? 'npm.cmd' : 'npm',
    ['run', script],
    {
      cwd: root,
      env: { ...process.env, ...env },
      stdio: 'inherit',
      shell: true,
    },
  );
  if (result.status !== 0) {
    throw new Error(`npm run ${script} failed with exit ${result.status}`);
  }
}

async function tableExists(client, table) {
  const { rows } = await client.query(
    `SELECT 1 FROM information_schema.tables
     WHERE table_schema = 'public' AND table_name = $1`,
    [table],
  );
  return rows.length > 0;
}

async function wipeSiteAndInventory(client) {
  console.log('\n--- Wipe site-ops + inventory + nominals ---');
  await client.query('BEGIN');

  const siteTables = [
    'request_stages',
    'request_images',
    'material_requests',
    'extra_materials',
    'stage_materials',
    'material_totals',
    'daily_material_updates',
    'daily_issue_updates',
    'daily_site_progress_updates',
    'daily_update_photos',
    'site_supervisors',
    'site_purchasers',
    'site_senior_engineers',
    'stage_items',
    'construction_sites',
  ];

  const present = [];
  for (const t of siteTables) {
    if (await tableExists(client, t)) present.push(t);
  }
  if (present.length) {
    // Collect site-linked AR ids before sites go away
    let arIds = [];
    if (present.includes('construction_sites')) {
      const arCol = await client.query(
        `SELECT 1 FROM information_schema.columns
         WHERE table_name = 'construction_sites'
           AND column_name = 'account_receivable_id'`,
      );
      if (arCol.rows.length) {
        const ar = await client.query(
          `SELECT DISTINCT account_receivable_id AS id
           FROM construction_sites
           WHERE account_receivable_id IS NOT NULL`,
        );
        arIds = ar.rows.map((r) => r.id).filter(Boolean);
      }
    }

    await client.query(
      `TRUNCATE TABLE ${present.map((t) => `"${t}"`).join(', ')} RESTART IDENTITY CASCADE`,
    );
    console.log(`  TRUNCATE site-ops: ${present.join(', ')}`);

    if (arIds.length) {
      if (await tableExists(client, 'account_receivable_company_balances')) {
        const bal = await client.query(
          `DELETE FROM account_receivable_company_balances
           WHERE account_receivable_id = ANY($1::varchar[])`,
          [arIds],
        );
        console.log(`  DELETE AR company balances: ${bal.rowCount}`);
      }
      const arDel = await client.query(
        `DELETE FROM account_receivables WHERE id = ANY($1::varchar[])`,
        [arIds],
      );
      console.log(`  DELETE site AR clients: ${arDel.rowCount}`);
    }
  }

  // Product junction tables that block inventory delete
  for (const t of [
    'purchasers_product_junction',
    'account_payable_production_junction',
    'invoice_product_junction',
    'transaction_product_junction',
    'transaction_product_sale_junction',
    'batch_sale_junction',
    'batch_inventory',
  ]) {
    if (await tableExists(client, t)) {
      const r = await client.query(`DELETE FROM "${t}"`);
      console.log(`  DELETE ${t}: ${r.rowCount}`);
    }
  }

  if (await tableExists(client, 'products_inventory')) {
    const pi = await client.query(`DELETE FROM products_inventory`);
    console.log(`  DELETE products_inventory: ${pi.rowCount}`);
  }
  if (await tableExists(client, 'product_nominals')) {
    const pn = await client.query(`DELETE FROM product_nominals`);
    console.log(`  DELETE product_nominals: ${pn.rowCount}`);
  }

  await client.query('COMMIT');
}

async function api(method, path, { token, body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, json };
}

async function createSite(token, label, supervisorId, companyBalances = []) {
  const stamp = Date.now();
  const payload = {
    name: `${label} ${stamp}`,
    address: `${label} Address, Block A`,
    client_name: `${label} Client ${stamp}`,
    city: 'Lahore',
    province: 'Punjab',
    plot_size: '5 Marla',
    covered_area: '2000',
    location_url: '',
    marketing_person_name: 'Smoke Marketer',
    marketing_person_phone: '03001234567',
    start_date: '2026-04-01',
    end_date: '2027-04-01',
    status: 'data uploading',
    supervisors: supervisorId
      ? [{ status: 'active', ids: supervisorId }]
      : [{ status: 'active', ids: '' }],
    seniorEngineers: [{ status: 'active', ids: '' }],
    company_balances: companyBalances,
  };
  const create = await api('POST', '/api/v1/site/', { token, body: payload });
  if (create.status !== 201) {
    throw new Error(
      `Create site failed (${create.status}): ${JSON.stringify(create.json)}`,
    );
  }
  const site = create.json?.data?.site || create.json?.data;
  return {
    siteId: site?.id,
    name: site?.name || payload.name,
    clientName: site?.clientName || site?.client_name || payload.client_name,
    arId: site?.accountReceivableId || site?.account_receivable_id || null,
  };
}

async function printInventorySnapshot(client) {
  console.log('\n=== Inventory snapshot (by generic) ===');
  const { rows } = await client.query(`
    SELECT
      pn.id AS nominal_id,
      pn.name AS nominal_name,
      pn.unit AS nominal_unit,
      pi.id AS product_id,
      pi.name AS product_name,
      pi.brand,
      pi.company_name,
      pi.quantity,
      pi.unit,
      pi.current_price
    FROM product_nominals pn
    LEFT JOIN products_inventory pi ON pi.nominal_id = pn.id
    ORDER BY pn.name, pi.company_name NULLS LAST, pi.brand NULLS LAST, pi.name
  `);

  let current = null;
  let skuCount = 0;
  for (const row of rows) {
    if (current !== row.nominal_name) {
      if (current !== null) {
        /* gap between groups */
      }
      current = row.nominal_name;
      skuCount = rows.filter((r) => r.nominal_name === current && r.product_id).length;
      console.log(
        `\n▶ ${row.nominal_name}${row.nominal_unit ? ` (${row.nominal_unit})` : ''} — ${skuCount} SKU(s)`,
      );
    }
    if (!row.product_id) {
      console.log('    (no SKUs yet)');
      continue;
    }
    console.log(
      `    · ${row.company_name || '—'} / ${row.brand || row.product_name}` +
        ` — qty ${row.quantity} ${row.unit || ''} @ ${row.current_price}`,
    );
  }

  const cement = rows.filter(
    (r) => r.nominal_name?.toLowerCase() === 'cement' && r.product_id,
  );
  console.log('\n--- Expand Cement (company brands) ---');
  if (!cement.length) {
    console.log('  (none)');
  } else {
    for (const c of cement) {
      console.log(`  ${c.company_name} → ${c.brand || c.product_name}`);
    }
  }
}

async function main() {
  const client = await pool.connect();
  try {
    console.log('Rebuild nominals + inventory (greenfield)…');

    runNpm('flush:ops', { CONFIRM_FLUSH: 'YES' });
    await wipeSiteAndInventory(client);
    runNpm('seed:static');

    console.log('\n--- Login + create sites ---');
    const login = await api('POST', '/api/auth/login', {
      body: { identifier: EMAIL, password: PASSWORD },
    });
    if (login.status !== 200) {
      throw new Error(`Login failed: ${JSON.stringify(login.json)}`);
    }
    const token =
      login.json?.data?.accessToken ||
      login.json?.data?.token ||
      login.json?.accessToken;
    if (!token) throw new Error('No access token');

    const sup = await client.query(
      `SELECT id FROM users WHERE role = 'supervisor' AND status = 'active' LIMIT 1`,
    );
    const supervisorId = sup.rows[0]?.id || null;

    const cos = await client.query(
      `SELECT id FROM companies WHERE company_name = 'Makbool Building Material' LIMIT 1`,
    );
    const companyId = cos.rows[0]?.id;
    const openings = companyId
      ? [{ company_id: companyId, initial_balance: '10000.00' }]
      : [];

    const siteA = await createSite(
      token,
      'Nominal Smoke A',
      supervisorId,
      openings,
    );
    await new Promise((r) => setTimeout(r, 20));
    const siteB = await createSite(
      token,
      'Nominal Smoke B',
      supervisorId,
      openings.map((o) => ({ ...o, initial_balance: '15000.00' })),
    );

    console.log('\n=== Sites + AR clients + openings ===');
    for (const s of [siteA, siteB]) {
      const dbSite = await client.query(
        `SELECT id, name, client_name, account_receivable_id
         FROM construction_sites WHERE id = $1`,
        [s.siteId],
      );
      const row = dbSite.rows[0];
      let arName = null;
      let arBal = null;
      let coRows = [];
      if (row?.account_receivable_id) {
        const ar = await client.query(
          `SELECT name, balance, initial_balance FROM account_receivables WHERE id = $1`,
          [row.account_receivable_id],
        );
        arName = ar.rows[0]?.name || null;
        arBal = ar.rows[0]?.initial_balance ?? ar.rows[0]?.balance;
        const cosBal = await client.query(
          `SELECT c.company_name, b.initial_balance, b.balance
           FROM account_receivable_company_balances b
           JOIN companies c ON c.id = b.company_id
           WHERE b.account_receivable_id = $1`,
          [row.account_receivable_id],
        );
        coRows = cosBal.rows;
      }
      console.log(
        `  site #${row?.id} "${row?.name}" → client "${row?.client_name}" → AR ${row?.account_receivable_id || '(missing)'} (${arName || 'n/a'}) opening=${arBal ?? 'n/a'}`,
      );
      for (const c of coRows) {
        console.log(
          `     · ${c.company_name}: initial ${c.initial_balance} / bal ${c.balance}`,
        );
      }
    }

    await printInventorySnapshot(client);
    console.log('\n✅ Nominal rebuild smoke complete.');
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch {
      /* ignore */
    }
    console.error('\n❌ Rebuild failed:', err.message || err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
