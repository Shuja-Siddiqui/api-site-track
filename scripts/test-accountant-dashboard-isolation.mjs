/**
 * Accountant dashboard isolation test (DEV).
 *
 * Seeds 2 warehouse purchases + 2 sales on distinct accountant companies, then
 * asserts API walls for Muhammad Noman, Ali Ahmad, and Admin.
 *
 * Does NOT change admin formulas; only verifies accountant scoping vs admin global.
 *
 * Usage (from Api-Procure-Accounting, API must be running):
 *   npm run test:accountant-isolation
 *   node scripts/test-accountant-dashboard-isolation.mjs
 *
 * Env (optional):
 *   API_BASE              default http://localhost:5000
 *   ADMIN_EMAIL           default admin@procure.com
 *   ADMIN_PASSWORD        default 12345678
 *   SKIP_SEED=1           only assert (reuse existing tagged txs)
 *   CONFIRM_FLUSH=YES     wipe ops first (same as npm run flush:ops)
 */
import 'dotenv/config';
import { spawnSync } from 'child_process';
import jwt from 'jsonwebtoken';
import pg from 'pg';

const API_BASE = (process.env.API_BASE || 'http://localhost:5000').replace(/\/$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@procure.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '12345678';
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const TAG = 'ACCT-DASH-ISO';

const NOMAN_EMAIL = 'numanmalik564@gmail.com';
const ALI_EMAIL = 'malikahmadsahab2233@gmail.com';

const ADIL = {
  companyName: 'Adil Steel',
  qty: 10,
  buy: 100,
  sell: 150,
  tag: `${TAG}-ADIL`,
};
const HAFIZ = {
  companyName: 'Hafiz Daniyal Building Material',
  qty: 5,
  buy: 200,
  sell: 280,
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

function maybeFlush() {
  if (process.env.CONFIRM_FLUSH !== 'YES') return;
  console.log('\n🧹 CONFIRM_FLUSH=YES → running flush:ops…');
  const r = spawnSync(process.execPath, ['scripts/flush-ops-data.js'], {
    cwd: process.cwd(),
    env: { ...process.env, CONFIRM_FLUSH: 'YES' },
    encoding: 'utf8',
  });
  if (r.status !== 0) {
    throw new Error(`flush failed: ${r.stderr || r.stdout}`);
  }
  console.log('  flush ok');
}

async function loadUsers(pool) {
  const { rows } = await pool.query(
    `SELECT id, name, email, role FROM users
     WHERE email = ANY($1::text[])`,
    [[ADMIN_EMAIL, NOMAN_EMAIL, ALI_EMAIL]]
  );
  const byEmail = Object.fromEntries(rows.map((r) => [r.email, r]));
  if (!byEmail[ADMIN_EMAIL]) throw new Error('admin user missing');
  if (!byEmail[NOMAN_EMAIL]) throw new Error('Muhammad Noman missing');
  if (!byEmail[ALI_EMAIL]) throw new Error('Ali Ahmad missing');
  return {
    admin: byEmail[ADMIN_EMAIL],
    noman: byEmail[NOMAN_EMAIL],
    ali: byEmail[ALI_EMAIL],
  };
}

async function resolveCompanyBundle(adminToken, companyName) {
  const cos = await api('GET', '/api/companies', { token: adminToken });
  const company = (cos.data || []).find((c) => c.company_name === companyName);
  if (!company) throw new Error(`company not found: ${companyName}`);
  if (!company.purchaser_id) {
    throw new Error(`${companyName} has no purchaser_id`);
  }

  const products = await api('GET', `/api/products?company_id=${company.id}`, {
    token: adminToken,
  });
  const product = (products.data || [])[0];
  if (!product) throw new Error(`no product for ${companyName}`);

  const aps = await api('GET', '/api/account-payables', { token: adminToken });
  let vendor = null;
  for (const ap of aps.data || []) {
    const linked = await api('GET', `/api/account-payables/${ap.id}/products`, {
      token: adminToken,
    });
    if ((linked.data || []).some((p) => p.id === product.id)) {
      vendor = ap;
      break;
    }
  }
  if (!vendor) throw new Error(`no vendor linked to product ${product.name}`);

  const purchRes = await api('GET', `/api/account-payables/${vendor.id}/purchasers`, {
    token: adminToken,
  });
  const purchaser =
    (purchRes.data || []).find((p) => p.id === company.purchaser_id) ||
    (purchRes.data || [])[0];
  if (!purchaser) throw new Error(`no purchaser for vendor ${vendor.name}`);

  return { company, product, vendor, purchaser };
}

async function ensureClientAndCash(adminToken) {
  const [ars, accounts] = await Promise.all([
    api('GET', '/api/account-receivables', { token: adminToken }),
    api('GET', '/api/accounts', { token: adminToken }),
  ]);
  const client = (ars.data || []).find((a) => a.name === '174k') || (ars.data || [])[0];
  const cash =
    (accounts.data || []).find((a) => /main cash/i.test(a.name || '')) ||
    (accounts.data || [])[0];
  if (!client || !cash) throw new Error('need AR client + cash account');
  return { client, cash };
}

async function deposit(adminToken, cashId, amount) {
  return api('POST', '/api/transactions', {
    token: adminToken,
    body: {
      type: 'deposit',
      date: today(),
      destination_account_id: cashId,
      paid_amount: amount.toFixed(2),
      total_amount: amount.toFixed(2),
      mode_of_payment: 'cash',
      description: `${TAG} capital deposit`,
    },
  });
}

async function purchaseWarehouse(adminToken, bundle, scenario, clientId) {
  const goods = scenario.qty * scenario.buy;
  return api('POST', '/api/transactions/purchase-with-products', {
    token: adminToken,
    body: {
      transaction: {
        type: 'advance_purchase_inventory',
        date: today(),
        account_payable_id: bundle.vendor.id,
        purchaser_id: bundle.purchaser.id,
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

async function saleWarehouse(adminToken, bundle, scenario, clientId) {
  const goods = scenario.qty * scenario.sell;
  const batchesRes = await api(
    'GET',
    `/api/batch-inventory/product/${bundle.product.id}`,
    { token: adminToken }
  );
  const open = (batchesRes.data || []).filter((b) => Number(b.available_quantity) > 0);
  if (!open.length) throw new Error(`no stock for sale ${scenario.tag}`);

  let left = scenario.qty;
  const allocations = [];
  for (const b of open) {
    if (left <= 0) break;
    const take = Math.min(left, Number(b.available_quantity));
    allocations.push({ batch_id: b.id, quantity: take.toFixed(2) });
    left -= take;
  }
  if (left > 0.001) throw new Error(`insufficient stock for ${scenario.tag}`);

  return api('POST', '/api/transactions/sale-with-products', {
    token: adminToken,
    body: {
      transaction: {
        type: 'sale',
        date: today(),
        account_receivable_id: clientId,
        company_id: bundle.company.id,
        paid_amount: '0.00',
        freight_amount: '0.00',
        freight_paid: true,
        total_amount: goods.toFixed(2),
        remaining_payment: goods.toFixed(2),
        description: `${scenario.tag} sale`,
        stock_destination: 'warehouse',
      },
      products: [
        {
          product_id: bundle.product.id,
          sale_price_per_unit: String(scenario.sell),
          total_quantity: String(scenario.qty),
          total_amount: goods.toFixed(2),
          unit: bundle.product.unit || 'unit',
          discount: '0.00',
          discount_per_unit: '0.00',
          batchAllocations: allocations,
        },
      ],
    },
  });
}

function txCompanies(txs) {
  return new Set(
    (txs || [])
      .map((t) => t.company_id)
      .filter(Boolean)
  );
}

function descriptions(txs) {
  return (txs || []).map((t) => t.description || '');
}

async function seedAsAdmin(adminToken) {
  console.log('\n📦 Seeding 2 purchases + 2 sales (admin)…');
  const { client, cash } = await ensureClientAndCash(adminToken);
  await deposit(adminToken, cash.id, 50000);

  const adilBundle = await resolveCompanyBundle(adminToken, ADIL.companyName);
  const hafizBundle = await resolveCompanyBundle(adminToken, HAFIZ.companyName);

  console.log(
    `  Adil:  product=${adilBundle.product.name} vendor=${adilBundle.vendor.name}`
  );
  console.log(
    `  Hafiz: product=${hafizBundle.product.name} vendor=${hafizBundle.vendor.name}`
  );

  const p1 = await purchaseWarehouse(adminToken, adilBundle, ADIL, client.id);
  const purchaseAdil =
    p1.data?.purchase?.transaction || p1.data?.transaction || p1.data;
  const s1 = await saleWarehouse(adminToken, adilBundle, ADIL, client.id);
  const saleAdil = s1.data?.transaction || s1.data;

  const p2 = await purchaseWarehouse(adminToken, hafizBundle, HAFIZ, client.id);
  const purchaseHafiz =
    p2.data?.purchase?.transaction || p2.data?.transaction || p2.data;
  const s2 = await saleWarehouse(adminToken, hafizBundle, HAFIZ, client.id);
  const saleHafiz = s2.data?.transaction || s2.data;

  console.log(`  Created Adil  purchase=${purchaseAdil?.id} sale=${saleAdil?.id}`);
  console.log(`  Created Hafiz purchase=${purchaseHafiz?.id} sale=${saleHafiz?.id}`);

  return {
    client,
    adilCompanyId: adilBundle.company.id,
    hafizCompanyId: hafizBundle.company.id,
    adilPurchaseId: purchaseAdil?.id,
    adilSaleId: saleAdil?.id,
    hafizPurchaseId: purchaseHafiz?.id,
    hafizSaleId: saleHafiz?.id,
  };
}

async function assertActor(label, token, expect) {
  console.log(`\n── ${label} ──`);

  const txs = await api('GET', '/api/transactions?limit=5000', { token });
  const list = txs.data || [];
  const cos = txCompanies(list);
  const descs = descriptions(list);

  if (expect.companyIdsExact) {
    const stamped = [...cos];
    const unexpected = stamped.filter((id) => !expect.companyIdsExact.includes(id));
    const missing = expect.companyIdsExact.filter((id) => !cos.has(id));
    assert(
      unexpected.length === 0 && missing.length === 0,
      `transactions company wall (got=${stamped.join('|') || 'none'}; unexpected=${unexpected.join(',') || 'none'}; missing=${missing.join(',') || 'none'})`
    );
  }
  if (expect.mustSeeTags) {
    for (const tag of expect.mustSeeTags) {
      assert(
        descs.some((d) => d.includes(tag)),
        `sees tagged txs ${tag}`
      );
    }
  }
  if (expect.mustNotSeeTags) {
    for (const tag of expect.mustNotSeeTags) {
      assert(
        !descs.some((d) => d.includes(tag)),
        `does NOT see tagged txs ${tag}`
      );
    }
  }

  const stats = await api('GET', '/api/transactions/stats', { token });
  const totalTx = Number(stats.data?.totalTransactions ?? 0);
  if (expect.minTxCount != null) {
    assert(totalTx >= expect.minTxCount, `stats totalTransactions >= ${expect.minTxCount} (got ${totalTx})`);
  }
  if (expect.maxTxCount != null) {
    assert(totalTx <= expect.maxTxCount, `stats totalTransactions <= ${expect.maxTxCount} (got ${totalTx})`);
  }

  if (expect.checkDashboard) {
    const dash = await api('GET', '/api/dashboard/company-party-balances', { token });
    const names = (dash.data?.byCompany || []).map((c) => c.company_name);
    if (expect.dashboardCompaniesExact) {
      const got = names.slice().sort().join('|');
      const want = expect.dashboardCompaniesExact.slice().sort().join('|');
      assert(got === want, `dashboard companies exact [${want}] (got [${got}])`);
    }
    if (expect.dashboardMustInclude) {
      for (const n of expect.dashboardMustInclude) {
        assert(names.includes(n), `dashboard includes ${n}`);
      }
    }
    if (expect.dashboardMustExclude) {
      for (const n of expect.dashboardMustExclude) {
        assert(!names.includes(n), `dashboard excludes ${n}`);
      }
    }
  }

  const products = await api('GET', '/api/products', { token });
  const productCos = new Set(
    (products.data || []).map((p) => p.company_id).filter(Boolean)
  );
  if (expect.productCompanyIdsExact) {
    const extra = [...productCos].filter(
      (id) => !expect.productCompanyIdsExact.includes(id)
    );
    assert(
      extra.length === 0,
      `products only assigned companies (extra=${extra.join(',') || 'none'})`
    );
    for (const id of expect.productCompanyIdsExact) {
      assert(productCos.has(id), `products include company ${id.slice(0, 8)}…`);
    }
  }

  const companies = await api('GET', '/api/companies', { token });
  const companyNames = (companies.data || []).map((c) => c.company_name);
  if (expect.companyNamesExact) {
    const got = companyNames.slice().sort().join('|');
    const want = expect.companyNamesExact.slice().sort().join('|');
    assert(got === want, `companies list exact [${want}] (got [${got}])`);
  }

  // AR masters are global for accountants
  if (expect.arGlobal) {
    const ars = await api('GET', '/api/account-receivables', { token });
    assert(
      (ars.data || []).length >= 2,
      `AR list global (count=${(ars.data || []).length})`
    );
  }

  // Ledger slice: AR txs should only include allowed company_ids when scoped
  if (expect.ledgerClientId && expect.ledgerCompanyIdsExact) {
    const ledger = await api(
      'GET',
      `/api/transactions?account_receivable_id=${expect.ledgerClientId}&limit=5000`,
      { token }
    );
    const ledgerCos = txCompanies(ledger.data || []);
    const bad = [...ledgerCos].filter(
      (id) => !expect.ledgerCompanyIdsExact.includes(id)
    );
    assert(
      bad.length === 0,
      `AR ledger company wall (bad=${bad.join(',') || 'none'})`
    );
  }

  // Admin trial balance still reachable
  if (expect.trialBalanceOk) {
    const tb = await api('GET', '/api/accounts/trial-balance', { token });
    assert(tb.success === true && tb.data, 'admin trial-balance ok');
  }
}

async function main() {
  console.log(`\n═══ Accountant dashboard isolation @ ${API_BASE} ═══`);
  maybeFlush();

  const pool = new pg.Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });
  await pool.connect();

  try {
    const users = await loadUsers(pool);
    const adminLogin = await api('POST', '/api/auth/login', {
      body: { identifier: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    });
    const adminToken =
      adminLogin.data?.accessToken || adminLogin.accessToken || null;
    if (!adminToken) throw new Error('admin login failed');

    const nomanToken = tokenFor(users.noman);
    const aliToken = tokenFor(users.ali);

    let seed = null;
    if (process.env.SKIP_SEED === '1') {
      console.log('\n⏭️  SKIP_SEED=1 — not creating purchases/sales');
      const cos = await api('GET', '/api/companies', { token: adminToken });
      const adil = (cos.data || []).find((c) => c.company_name === ADIL.companyName);
      const hafiz = (cos.data || []).find((c) => c.company_name === HAFIZ.companyName);
      const { client } = await ensureClientAndCash(adminToken);
      seed = {
        client,
        adilCompanyId: adil?.id,
        hafizCompanyId: hafiz?.id,
      };
    } else {
      seed = await seedAsAdmin(adminToken);
    }

    // Muhammad Noman → Adil + Maqbool (seed only hits Adil among his companies)
    await assertActor('Muhammad Noman (accountant)', nomanToken, {
      mustSeeTags: [ADIL.tag],
      mustNotSeeTags: [HAFIZ.tag],
      companyIdsExact: [seed.adilCompanyId].filter(Boolean),
      checkDashboard: true,
      dashboardMustInclude: [ADIL.companyName],
      dashboardMustExclude: [HAFIZ.companyName],
      productCompanyIdsExact: undefined, // Noman also has Maqbool products
      companyNamesExact: [ADIL.companyName, 'Maqbool Building Material'],
      arGlobal: true,
      ledgerClientId: seed.client.id,
      ledgerCompanyIdsExact: [
        seed.adilCompanyId,
        // Maqbool may appear if other txs exist; for tagged seed only Adil
      ].filter(Boolean),
      minTxCount: 2,
      maxTxCount: 50,
    });

    // Tighten Noman product check: may include Adil + Maqbool only
    {
      const products = await api('GET', '/api/products', { token: nomanToken });
      const cos = new Set((products.data || []).map((p) => p.company_id).filter(Boolean));
      assert(
        !cos.has(seed.hafizCompanyId),
        'Noman products exclude Hafiz Daniyal'
      );
      assert(cos.has(seed.adilCompanyId), 'Noman products include Adil Steel');
    }

    // Ali Ahmad → Hafiz only
    await assertActor('Ali Ahmad (accountant)', aliToken, {
      mustSeeTags: [HAFIZ.tag],
      mustNotSeeTags: [ADIL.tag],
      companyIdsExact: [seed.hafizCompanyId].filter(Boolean),
      checkDashboard: true,
      dashboardCompaniesExact: [HAFIZ.companyName],
      companyNamesExact: [HAFIZ.companyName],
      arGlobal: true,
      ledgerClientId: seed.client.id,
      ledgerCompanyIdsExact: [seed.hafizCompanyId].filter(Boolean),
      minTxCount: 2,
      maxTxCount: 20,
    });

    {
      const products = await api('GET', '/api/products', { token: aliToken });
      const cos = new Set((products.data || []).map((p) => p.company_id).filter(Boolean));
      assert(cos.has(seed.hafizCompanyId), 'Ali products include Hafiz');
      assert(!cos.has(seed.adilCompanyId), 'Ali products exclude Adil');
    }

    // Admin → everything, old paths
    await assertActor('Admin', adminToken, {
      mustSeeTags: [ADIL.tag, HAFIZ.tag],
      mustNotSeeTags: [],
      checkDashboard: false, // admin UI does not use party endpoint
      arGlobal: true,
      trialBalanceOk: true,
      minTxCount: 4,
    });

    // Admin still gets unscoped AP/AR masters (global counts)
    {
      const [aps, ars, allTx] = await Promise.all([
        api('GET', '/api/account-payables', { token: adminToken }),
        api('GET', '/api/account-receivables', { token: adminToken }),
        api('GET', '/api/transactions?limit=5000', { token: adminToken }),
      ]);
      assert((aps.data || []).length >= 2, `admin sees all AP masters (${(aps.data || []).length})`);
      assert((ars.data || []).length >= 2, `admin sees all AR masters (${(ars.data || []).length})`);
      const cos = txCompanies(allTx.data || []);
      assert(cos.has(seed.adilCompanyId) && cos.has(seed.hafizCompanyId), 'admin txs include both companies');
    }

    // Cross-check: Noman dashboard AP/AR party endpoint excludes Hafiz amounts path
    {
      const nDash = await api('GET', '/api/dashboard/company-party-balances', {
        token: nomanToken,
      });
      const aDash = await api('GET', '/api/dashboard/company-party-balances', {
        token: aliToken,
      });
      assert(nDash.scoped === true, 'Noman dashboard scoped=true');
      assert(aDash.scoped === true, 'Ali dashboard scoped=true');
      const nAp = Number(nDash.data?.apPositive || 0);
      const aAp = Number(aDash.data?.apPositive || 0);
      // Adil purchase open 1000; Hafiz purchase open 1000 — each should see own AP open
      assert(nAp >= 1000, `Noman AP positive includes Adil purchase (got ${nAp})`);
      assert(aAp >= 1000, `Ali AP positive includes Hafiz purchase (got ${aAp})`);
    }

    console.log('\n═══ RESULT ═══');
    console.log(`  passed=${passed}  failed=${failed}`);
    if (failures.length) {
      console.log('  Failures:');
      for (const f of failures) console.log(`   - ${f}`);
    }
    if (failed > 0) process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main().catch((e) => {
  console.error('\n💥', e.message || e);
  process.exit(1);
});
