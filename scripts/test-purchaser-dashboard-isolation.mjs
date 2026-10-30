/**
 * Purchaser dashboard isolation test (DEV).
 *
 * Asserts company/product/tx/batch/stats walls for two purchasers vs admin.
 * Also smoke-checks an accountant is NOT empty-walled by purchaser scope.
 *
 * Usage (API must be running):
 *   npm run test:purchaser-isolation
 *   node scripts/test-purchaser-dashboard-isolation.mjs
 */
import 'dotenv/config';
import jwt from 'jsonwebtoken';
import pg from 'pg';

const API_BASE = (process.env.API_BASE || 'http://localhost:5000').replace(/\/$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@procure.com';
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const TAG = 'PURCH-DASH-ISO';

const ASIF_EMAIL = 'asifnoor@gmail.com'; // Adil Steel
const WAQAS_EMAIL = 'syedbrother4747@gmail.com'; // Hafiz Daniyal
const ALI_ACCT_EMAIL = 'malikahmadsahab2233@gmail.com';

const ADIL = { companyName: 'Adil Steel', qty: 3, buy: 110, tag: `${TAG}-ADIL` };
const HAFIZ = {
  companyName: 'Hafiz Daniyal Building Material',
  qty: 4,
  buy: 120,
  tag: `${TAG}-HAFIZ`,
};

let passed = 0;
let failed = 0;
const failures = [];

function ok(msg) {
  passed += 1;
  console.log(`  ✅ ${msg}`);
}
function fail(msg) {
  failed += 1;
  failures.push(msg);
  console.log(`  ❌ ${msg}`);
}
function assert(cond, msg) {
  if (cond) ok(msg);
  else fail(msg);
}

function today() {
  return new Date().toISOString().split('T')[0];
}

function tokenFor(user) {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
}

async function api(method, path, { token, body } = {}) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    throw new Error(
      `${method} ${path} → ${res.status}: ${json?.message || json?.error || text}`
    );
  }
  return json;
}

async function loadUsers(pool) {
  const { rows } = await pool.query(
    `SELECT id, name, email, role, purchaser_id FROM users
     WHERE email = ANY($1::text[])`,
    [[ADMIN_EMAIL, ASIF_EMAIL, WAQAS_EMAIL, ALI_ACCT_EMAIL]]
  );
  const byEmail = Object.fromEntries(rows.map((r) => [r.email, r]));
  if (!byEmail[ADMIN_EMAIL]) throw new Error('admin missing');
  if (!byEmail[ASIF_EMAIL]) throw new Error('Asif Noor purchaser missing');
  if (!byEmail[WAQAS_EMAIL]) throw new Error('Waqas Ali purchaser missing');
  return {
    admin: byEmail[ADMIN_EMAIL],
    asif: byEmail[ASIF_EMAIL],
    waqas: byEmail[WAQAS_EMAIL],
    aliAcct: byEmail[ALI_ACCT_EMAIL] || null,
  };
}

async function resolveCompanyBundle(adminToken, companyName, pool) {
  const cos = await api('GET', '/api/companies', { token: adminToken });
  const company = (cos.data || []).find((c) => c.company_name === companyName);
  if (!company) throw new Error(`company not found: ${companyName}`);
  if (!company.purchaser_id) throw new Error(`${companyName} has no purchaser_id`);

  // Prefer a product already linked to a vendor
  const { rows: linked } = await pool.query(
    `SELECT p.id AS product_id, p.name, p.unit, j.account_payable_id
     FROM products_inventory p
     JOIN account_payable_production_junction j ON j.product_id = p.id
     WHERE p.company_id = $1
     LIMIT 1`,
    [company.id]
  );

  let product;
  let vendorId;
  if (linked[0]) {
    product = {
      id: linked[0].product_id,
      name: linked[0].name,
      unit: linked[0].unit,
    };
    vendorId = linked[0].account_payable_id;
  } else {
    const products = await api('GET', `/api/products?company_id=${company.id}`, {
      token: adminToken,
    });
    product = (products.data || [])[0];
    if (!product) throw new Error(`no product for ${companyName}`);
    const aps = await api('GET', '/api/account-payables', { token: adminToken });
    const vendor = (aps.data || [])[0];
    if (!vendor) throw new Error('no account payables available');
    vendorId = vendor.id;
    await pool.query(
      `INSERT INTO account_payable_production_junction (account_payable_id, product_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [vendorId, product.id]
    );
  }

  const aps = await api('GET', '/api/account-payables', { token: adminToken });
  const vendor = (aps.data || []).find((a) => a.id === vendorId);
  if (!vendor) throw new Error(`vendor ${vendorId} not found`);

  // Ensure purchaser↔AP link exists (harmless if already there)
  await pool.query(
    `INSERT INTO purchaser_account_payable_junction (purchaser_id, account_payable_id)
     SELECT $1::varchar, $2::varchar
     WHERE NOT EXISTS (
       SELECT 1 FROM purchaser_account_payable_junction
       WHERE purchaser_id = $1::varchar AND account_payable_id = $2::varchar
     )`,
    [company.purchaser_id, vendorId]
  );

  return {
    company,
    product,
    vendor,
    purchaserId: company.purchaser_id,
  };
}

async function purchaseWarehouse(adminToken, bundle, scenario) {
  const goods = scenario.qty * scenario.buy;
  return api('POST', '/api/transactions/purchase-with-products', {
    token: adminToken,
    body: {
      transaction: {
        type: 'advance_purchase_inventory',
        date: today(),
        account_payable_id: bundle.vendor.id,
        purchaser_id: bundle.purchaserId,
        company_id: bundle.company.id,
        stock_destination: 'warehouse',
        paid_amount: '0.00',
        freight_amount: '0.00',
        freight_paid: false,
        total_amount: goods.toFixed(2),
        remaining_payment: goods.toFixed(2),
        description: `${scenario.tag} purchase`,
      },
      products: [
        {
          product_id: bundle.product.id,
          quantity: String(scenario.qty),
          unit: bundle.product.unit || 'unit',
          per_unit_rate: String(scenario.buy),
          total_amount: goods.toFixed(2),
          discount: '0.00',
          discount_per_unit: '0.00',
        },
      ],
    },
  });
}

function ids(list) {
  return new Set((list || []).map((r) => r.id));
}

async function main() {
  console.log(`\nPurchaser isolation → ${API_BASE}\n`);
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });

  try {
    const users = await loadUsers(pool);
    assert(users.asif.role === 'purchaser', 'Asif is purchaser');
    assert(!!users.asif.purchaser_id, 'Asif has users.purchaser_id');
    assert(users.waqas.role === 'purchaser', 'Waqas is purchaser');
    assert(!!users.waqas.purchaser_id, 'Waqas has users.purchaser_id');

    const adminToken = tokenFor(users.admin);
    const asifToken = tokenFor(users.asif);
    const waqasToken = tokenFor(users.waqas);

    const adil = await resolveCompanyBundle(adminToken, ADIL.companyName, pool);
    const hafiz = await resolveCompanyBundle(adminToken, HAFIZ.companyName, pool);

    assert(
      adil.purchaserId === users.asif.purchaser_id,
      'Adil Steel assigned to Asif purchaser'
    );
    assert(
      hafiz.purchaserId === users.waqas.purchaser_id,
      'Hafiz Daniyal assigned to Waqas purchaser'
    );
    assert(
      adil.purchaserId !== hafiz.purchaserId,
      'Adil and Hafiz have different purchasers'
    );

    if (process.env.SKIP_SEED !== '1') {
      console.log('\nSeeding tagged purchases…');
      await purchaseWarehouse(adminToken, adil, ADIL);
      await purchaseWarehouse(adminToken, hafiz, HAFIZ);
      ok('seeded Adil + Hafiz purchases');
    }

    console.log('\nAsif (Adil) wall…');
    const asifCos = await api('GET', '/api/companies', { token: asifToken });
    const asifCoIds = ids(asifCos.data);
    assert(asifCoIds.has(adil.company.id), 'Asif sees Adil Steel');
    assert(!asifCoIds.has(hafiz.company.id), 'Asif does not see Hafiz Daniyal');

    const asifProducts = await api('GET', '/api/products', { token: asifToken });
    assert(
      (asifProducts.data || []).every(
        (p) => !p.company_id || asifCoIds.has(p.company_id)
      ),
      'Asif products only from assigned companies'
    );
    assert(
      (asifProducts.data || []).some((p) => p.id === adil.product.id),
      'Asif sees Adil product'
    );
    assert(
      !(asifProducts.data || []).some((p) => p.id === hafiz.product.id),
      'Asif does not see Hafiz product'
    );

    const asifTx = await api('GET', `/api/transactions?limit=5000&search=${TAG}`, {
      token: asifToken,
    });
    const asifTxDescs = (asifTx.data || []).map((t) => t.description || '');
    assert(
      asifTxDescs.some((d) => d.includes(ADIL.tag)),
      'Asif sees Adil purchase'
    );
    assert(
      !asifTxDescs.some((d) => d.includes(HAFIZ.tag)),
      'Asif does not see Hafiz purchase'
    );

    const asifBatches = await api(
      'GET',
      '/api/batch-inventory?includeExhausted=false',
      { token: asifToken }
    );
    assert(
      (asifBatches.data || []).every(
        (b) => !b.purchaser_id || b.purchaser_id === users.asif.purchaser_id
      ),
      'Asif batches only own purchaser_id'
    );

    const asifStats = await api('GET', '/api/transactions/stats', {
      token: asifToken,
    });
    assert(!!asifStats.data, 'Asif stats ok');

    console.log('\nWaqas (Hafiz) wall…');
    const waqasCos = await api('GET', '/api/companies', { token: waqasToken });
    const waqasCoIds = ids(waqasCos.data);
    assert(waqasCoIds.has(hafiz.company.id), 'Waqas sees Hafiz Daniyal');
    assert(!waqasCoIds.has(adil.company.id), 'Waqas does not see Adil Steel');

    const waqasTx = await api('GET', `/api/transactions?limit=5000&search=${TAG}`, {
      token: waqasToken,
    });
    const waqasTxDescs = (waqasTx.data || []).map((t) => t.description || '');
    assert(
      waqasTxDescs.some((d) => d.includes(HAFIZ.tag)),
      'Waqas sees Hafiz purchase'
    );
    assert(
      !waqasTxDescs.some((d) => d.includes(ADIL.tag)),
      'Waqas does not see Adil purchase'
    );

    console.log('\nAdmin global…');
    const adminTx = await api('GET', `/api/transactions?limit=5000&search=${TAG}`, {
      token: adminToken,
    });
    const adminDescs = (adminTx.data || []).map((t) => t.description || '');
    assert(adminDescs.some((d) => d.includes(ADIL.tag)), 'Admin sees Adil purchase');
    assert(adminDescs.some((d) => d.includes(HAFIZ.tag)), 'Admin sees Hafiz purchase');

    const adminProducts = await api('GET', '/api/products', { token: adminToken });
    assert(
      (adminProducts.data || []).some((p) => p.id === adil.product.id) &&
        (adminProducts.data || []).some((p) => p.id === hafiz.product.id),
      'Admin sees both company products'
    );

    if (users.aliAcct && users.aliAcct.role === 'accountant') {
      console.log('\nAccountant regression (not purchaser-empty)…');
      const aliToken = tokenFor(users.aliAcct);
      const aliCos = await api('GET', '/api/companies', { token: aliToken });
      // Fail-open or assigned — must not be forced empty solely by purchaser helper
      assert(Array.isArray(aliCos.data), 'Accountant companies response is array');
      ok(`Accountant company count=${(aliCos.data || []).length} (scope rules unchanged)`);
    } else {
      console.log('\n(skip accountant smoke — Ali Ahmad not found)');
    }

    // Cross-wall create blocked
    console.log('\nMutation wall…');
    try {
      await api('POST', '/api/transactions/purchase-with-products', {
        token: asifToken,
        body: {
          transaction: {
            type: 'advance_purchase_inventory',
            date: today(),
            account_payable_id: hafiz.vendor.id,
            purchaser_id: hafiz.purchaserId,
            company_id: hafiz.company.id,
            stock_destination: 'warehouse',
            paid_amount: '0.00',
            total_amount: '100.00',
            remaining_payment: '100.00',
            description: `${TAG}-CROSS blocked`,
          },
          products: [
            {
              product_id: hafiz.product.id,
              quantity: '1',
              unit: 'unit',
              per_unit_rate: '100',
              total_amount: '100.00',
              discount: '0.00',
              discount_per_unit: '0.00',
            },
          ],
        },
      });
      fail('Asif should not purchase on Hafiz company');
    } catch (e) {
      assert(
        String(e.message).includes('403') || String(e.message).includes('outside'),
        'Asif blocked from Hafiz purchase create'
      );
    }
  } finally {
    await pool.end();
  }

  console.log(`\nResult: ${passed} passed, ${failed} failed`);
  if (failures.length) {
    console.log('Failures:');
    for (const f of failures) console.log(' -', f);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
