/**
 * Simple warehouse sale matrix (freight variants).
 * - Happy: purchase + sale only (no return) — in profit, Receivables card split
 * - Return: full sale return freight variants
 *
 * Asserts: TB Δ ≈ 0, cash, AR master, AR ledger, Freight (AR), goods PL (happy).
 *
 *   CONFIRM_FLUSH=YES npm run sale-return:matrix
 *   CONFIRM_FLUSH=YES node scripts/simple-sale-return-matrix-test.mjs
 */
import 'dotenv/config';
import { spawnSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { assertArLedger } from './lib/ledger-assert.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_BASE = (process.env.API_BASE || 'http://localhost:5000').replace(/\/$/, '');
const EMAIL = process.env.TEST_EMAIL || 'admin@procure.com';
const PASSWORD = process.env.TEST_PASSWORD || '12345678';

const QTY = 2;
const BUY = 100;
const SELL = 120;
const SALE_FR = 80; // sale freight
const RET_FR = 60; // return freight
const CASH0 = 20000;
const EPS = 0.05;

let token = null;

async function api(method, pathName, body) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${pathName}`, {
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
      `${method} ${pathName} → ${res.status}: ${json?.message || json?.error || text}`
    );
  }
  return json;
}

function today() {
  return new Date().toISOString().split('T')[0];
}
function num(v) {
  return parseFloat(String(v ?? '0')) || 0;
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}
function near(a, b, label) {
  if (Math.abs(num(a) - num(b)) > EPS) {
    throw new Error(`${label}: expected ${num(b).toFixed(2)} got ${num(a).toFixed(2)}`);
  }
}

function flush() {
  const r = spawnSync(
    process.execPath,
    [path.join(__dirname, 'flush-ops-data.js')],
    {
      cwd: path.join(__dirname, '..'),
      env: { ...process.env, CONFIRM_FLUSH: 'YES' },
      encoding: 'utf8',
    }
  );
  if (r.status !== 0) throw new Error(`flush failed: ${r.stderr || r.stdout}`);
}

async function login() {
  const loginRes = await api('POST', '/api/auth/login', {
    identifier: EMAIL,
    password: PASSWORD,
  });
  token = loginRes.data?.accessToken || loginRes.accessToken || null;
  assert(token, 'login failed');
}

async function fixtures() {
  const [apsRes, arsRes, accountsRes] = await Promise.all([
    api('GET', '/api/account-payables'),
    api('GET', '/api/account-receivables'),
    api('GET', '/api/accounts'),
  ]);
  const ars = (arsRes.data || []).filter((a) => a.status !== 'inactive');
  const accounts = accountsRes.data || [];
  assert(ars.length && accounts.length, 'need AR + accounts');

  let vendor = (apsRes.data || []).find((a) => /cement/i.test(a.name || ''));
  let product = null;
  let purchaser = null;
  const apList = vendor ? [vendor, ...(apsRes.data || [])] : apsRes.data || [];
  for (const ap of apList) {
    const [prodRes, purchRes] = await Promise.all([
      api('GET', `/api/account-payables/${ap.id}/products`),
      api('GET', `/api/account-payables/${ap.id}/purchasers`),
    ]);
    if ((prodRes.data || []).length && (purchRes.data || []).length) {
      vendor = ap;
      product = prodRes.data[0];
      purchaser = purchRes.data[0];
      break;
    }
  }
  assert(vendor && product && purchaser, 'need vendor with product + purchaser');
  const client =
    ars.find((a) => /509|lake city/i.test(a.name || '')) || ars[0];
  const bank =
    accounts.find((a) => /main cash/i.test(a.name || '')) || accounts[0];
  return { vendor, product, purchaser, client, bank };
}

/** saleFreight: 'none' | 'company' | 'client'
 *  retFreight:  'none' | 'company' | 'client' | 'split' | null (happy = no return)
 */
const SCENARIOS = [
  // Happy path — sale booked, no return (profit on books)
  { name: 'Happy sale none (no return)', saleFr: 'none', retFr: null },
  { name: 'Happy sale company (no return)', saleFr: 'company', retFr: null },
  { name: 'Happy sale client (no return)', saleFr: 'client', retFr: null },
  // Return path
  { name: 'Sale none / Return none', saleFr: 'none', retFr: 'none' },
  { name: 'Sale none / Return company', saleFr: 'none', retFr: 'company' },
  { name: 'Sale none / Return client', saleFr: 'none', retFr: 'client' },
  { name: 'Sale none / Return split 30+30', saleFr: 'none', retFr: 'split' },
  { name: 'Sale company / Return none', saleFr: 'company', retFr: 'none' },
  { name: 'Sale company / Return company', saleFr: 'company', retFr: 'company' },
  { name: 'Sale company / Return client', saleFr: 'company', retFr: 'client' },
  { name: 'Sale company / Return split 30+30', saleFr: 'company', retFr: 'split' },
  { name: 'Sale client / Return none', saleFr: 'client', retFr: 'none' },
  { name: 'Sale client / Return company', saleFr: 'client', retFr: 'company' },
  { name: 'Sale client / Return client', saleFr: 'client', retFr: 'client' },
  { name: 'Sale client / Return split 30+30', saleFr: 'client', retFr: 'split' },
];

function encodeSaleFreight(kind, bankId) {
  if (kind === 'none') {
    return { freight_amount: '0.00', freight_paid: false, freight_source_account_id: null };
  }
  if (kind === 'company') {
    return {
      freight_amount: SALE_FR.toFixed(2),
      freight_paid: true,
      freight_source_account_id: bankId,
    };
  }
  // client
  return {
    freight_amount: SALE_FR.toFixed(2),
    freight_paid: true,
    freight_source_account_id: null,
  };
}

function encodeReturnFreight(kind, bankId) {
  if (kind === 'none') {
    return {
      freight_amount: '0.00',
      freight_paid: false,
      freight_source_account_id: null,
    };
  }
  if (kind === 'company') {
    return {
      freight_amount: RET_FR.toFixed(2),
      freight_paid: true,
      freight_source_account_id: bankId,
      freight_company_share: RET_FR.toFixed(2),
    };
  }
  if (kind === 'client') {
    return {
      freight_amount: RET_FR.toFixed(2),
      freight_paid: true,
      freight_source_account_id: null,
    };
  }
  // split 30 company + 30 client
  const co = RET_FR / 2;
  return {
    freight_amount: RET_FR.toFixed(2),
    freight_paid: true,
    freight_source_account_id: bankId,
    freight_company_share: co.toFixed(2),
  };
}

async function setupPurchaseAndSale(fx, saleFr) {
  const { vendor, product, purchaser, client, bank } = fx;
  const goodsP = QTY * BUY;
  const goodsS = QTY * SELL;

  await api('POST', '/api/transactions', {
    type: 'deposit',
    date: today(),
    destination_account_id: bank.id,
    paid_amount: CASH0.toFixed(2),
    total_amount: CASH0.toFixed(2),
    mode_of_payment: 'cash',
    description: `simple-SR matrix capital ${CASH0}`,
  });

  const purchaseRes = await api('POST', '/api/transactions/purchase-with-products', {
    transaction: {
      type: 'advance_purchase_inventory',
      date: today(),
      account_payable_id: vendor.id,
      purchaser_id: purchaser.id,
      stock_destination: 'warehouse',
      paid_amount: '0.00',
      freight_amount: '0.00',
      freight_paid: false,
      total_amount: goodsP.toFixed(2),
      remaining_payment: goodsP.toFixed(2),
      description: 'simple-SR matrix warehouse purchase',
    },
    products: [
      {
        product_id: product.id,
        quantity: String(QTY),
        unit: product.unit || 'bags',
        per_unit_rate: String(BUY),
        total_amount: goodsP.toFixed(2),
        discount: '0.00',
        discount_per_unit: '0.00',
      },
    ],
  });

  const purchaseData = purchaseRes.data?.purchase || purchaseRes.data;
  const batch = purchaseData?.batches?.[0];
  assert(batch?.id, 'warehouse batch created');

  const fr = encodeSaleFreight(saleFr, bank.id);
  const saleRes = await api('POST', '/api/transactions/sale-with-products', {
    transaction: {
      type: 'advance_sale_inventory',
      date: today(),
      account_receivable_id: client.id,
      paid_amount: '0.00',
      ...fr,
      total_amount: goodsS.toFixed(2),
      remaining_payment: goodsS.toFixed(2),
      description: `simple-SR matrix sale freight=${saleFr}`,
      mode_of_payment: 'cash',
    },
    products: [
      {
        product_id: product.id,
        sale_price_per_unit: String(SELL),
        total_quantity: String(QTY),
        total_amount: goodsS.toFixed(2),
        unit: product.unit || 'bags',
        discount: '0.00',
        discount_per_unit: '0.00',
        batchAllocations: [{ batch_id: batch.id, quantity: String(QTY) }],
      },
    ],
  });

  const saleTxn = saleRes.data?.transaction || saleRes.data;
  assert(saleTxn?.id, 'sale created');
  // Company freight billed to client must keep freight_remaining open (Freight AR card).
  if (saleFr === 'company') {
    near(saleTxn.freight_remaining ?? 0, SALE_FR, 'sale freight_remaining (company→client)');
    assert(
      saleTxn.freight_paid === true && !!saleTxn.freight_source_account_id,
      'sale company freight encode (paid + source)'
    );
  } else if (saleFr === 'client') {
    near(saleTxn.freight_remaining ?? 0, 0, 'sale freight_remaining (client-paid)');
  }
  return { saleTxn, batch, goodsS };
}

async function postSaleReturn(fx, saleTxn, batch, goodsS, retFr) {
  const { client, bank } = fx;
  const fr = encodeReturnFreight(retFr, bank.id);

  return api('POST', '/api/transactions/sale-return', {
    source_account_id: bank.id,
    account_receivable_id: client.id,
    date: today(),
    total_amount: goodsS.toFixed(2),
    paid_amount: '0.00',
    mode_of_payment: 'cash',
    description: `simple-SR matrix return freight=${retFr}`,
    ...fr,
    returns: [
      {
        batch_id: batch.id,
        quantity: QTY.toFixed(2),
        price_per_unit: SELL.toFixed(2),
        total_amount: goodsS.toFixed(2),
        transaction_id: saleTxn.id,
      },
    ],
  });
}

function expectedCash(saleFr, retFr) {
  let cash = CASH0;
  if (saleFr === 'company') cash -= SALE_FR;
  if (retFr === 'company') cash -= RET_FR;
  if (retFr === 'split') cash -= RET_FR / 2;
  return cash;
}

function expectGoodsPl() {
  return (SELL - BUY) * QTY;
}

/** Happy (no return): goods + company freight still on AR. After return: company freight only. */
function expectedAr(saleFr, happy) {
  const goodsS = QTY * SELL;
  if (happy) return goodsS + (saleFr === 'company' ? SALE_FR : 0);
  return saleFr === 'company' ? SALE_FR : 0;
}

function expectedOpenArFreight(saleFr) {
  return saleFr === 'company' ? SALE_FR : 0;
}

/** Mirrors dashboard Freight (AR) open bill logic for sale rows. */
function openArFreightFromTxs(txs) {
  let open = 0;
  for (const tx of txs || []) {
    if (
      tx.type !== 'sale' &&
      tx.type !== 'advance_sale_inventory' &&
      tx.type !== 'dispatch_sale'
    ) {
      continue;
    }
    const remaining = num(tx.remaining_payment);
    if (remaining <= 0) continue;
    const freight = num(tx.freight_amount);
    if (freight <= 0) continue;
    if (tx.freight_paid === true && !tx.freight_source_account_id) continue;
    if (tx.freight_remaining != null && String(tx.freight_remaining) !== '') {
      open += Math.max(0, num(tx.freight_remaining));
    } else {
      open += Math.min(freight, remaining);
    }
  }
  return open;
}

async function runScenario(fx, scenario) {
  const { name, saleFr, retFr } = scenario;
  const happy = retFr == null;
  const goodsS = QTY * SELL;
  const { saleTxn, batch } = await setupPurchaseAndSale(fx, saleFr);

  if (happy) {
    near(saleTxn.profit_loss ?? 0, expectGoodsPl(), `${name}: goods PL (in profit)`);
  } else {
    const retRes = await postSaleReturn(fx, saleTxn, batch, goodsS, retFr);
    assert(retRes?.data?.id || retRes?.success, `${name}: sale return created`);
  }

  const [cashAfter, tbRes, arAfter, arTxRes] = await Promise.all([
    api('GET', `/api/accounts/${fx.bank.id}`),
    api('GET', '/api/accounts/trial-balance'),
    api('GET', `/api/account-receivables/${fx.client.id}`),
    api(
      'GET',
      `/api/transactions?account_receivable_id=${encodeURIComponent(fx.client.id)}&limit=500`
    ),
  ]);

  const cash = num(cashAfter.data?.balance ?? cashAfter.balance);
  const ar = num(arAfter.data?.balance ?? arAfter.balance);
  const arInitial = num(arAfter.data?.initial_balance ?? arAfter.initial_balance);
  const diff = num(tbRes.data?.difference ?? tbRes.difference);
  const expCash = expectedCash(saleFr, retFr);
  const expAr = expectedAr(saleFr, happy);
  const expFr = expectedOpenArFreight(saleFr);

  near(cash, expCash, `${name}: cash`);
  if (Math.abs(diff) > EPS) {
    throw new Error(`${name}: TB difference ${diff.toFixed(2)} (want 0)`);
  }

  const requireTypes = happy
    ? ['advance_sale_inventory']
    : ['advance_sale_inventory', 'sale_return'];
  const ledger = assertArLedger({
    label: name,
    transactions: arTxRes.data || [],
    masterBalance: ar,
    initialBalance: arInitial,
    expectedClosing: expAr,
    requireTypes,
  });

  const openFr = openArFreightFromTxs(arTxRes.data || []);
  near(openFr, expFr, `${name}: Freight (AR) open`);
  near(
    Math.max(0, ar - openFr),
    happy ? goodsS : 0,
    `${name}: Receivables ACTUAL (AR − Freight)`
  );

  return {
    name,
    cash,
    ar,
    ledgerClosing: ledger.closing,
    openFreightAr: openFr,
    tbDiff: diff,
    happy,
    ok: true,
  };
}

async function main() {
  console.log(`\n═══ Simple sale matrix (happy + return) @ ${API_BASE} ═══\n`);
  console.log(
    `  qty=${QTY} buy=${BUY} sell=${SELL} saleFr=${SALE_FR} retFr=${RET_FR} cash0=${CASH0}`
  );
  console.log(
    `  happy=${SCENARIOS.filter((s) => s.retFr == null).length} return=${SCENARIOS.filter((s) => s.retFr != null).length} total=${SCENARIOS.length}\n`
  );

  if (process.env.CONFIRM_FLUSH !== 'YES') {
    console.error('Set CONFIRM_FLUSH=YES');
    process.exit(1);
  }

  await login();
  const results = [];
  const failures = [];

  for (let i = 0; i < SCENARIOS.length; i++) {
    const s = SCENARIOS[i];
    process.stdout.write(`(${i + 1}/${SCENARIOS.length}) ${s.name} ... `);
    try {
      flush();
      await login();
      const fx = await fixtures();
      const row = await runScenario(fx, s);
      console.log(
        `PASS  cash=${row.cash.toFixed(2)} AR=${row.ar.toFixed(2)} ` +
          `FrAR=${row.openFreightAr.toFixed(2)} ledger=${row.ledgerClosing.toFixed(2)} ` +
          `TBΔ=${row.tbDiff.toFixed(2)}${row.happy ? ' [happy]' : ''}`
      );
      results.push(row);
    } catch (e) {
      console.log(`FAIL`);
      console.log(`    ${e.message || e}`);
      failures.push({ name: s.name, error: e.message || String(e) });
      results.push({ name: s.name, ok: false, error: e.message || String(e) });
    }
  }

  console.log('\n── Summary ──');
  console.log(`  passed: ${results.filter((r) => r.ok).length}/${SCENARIOS.length}`);
  if (failures.length) {
    console.log('  failures:');
    for (const f of failures) console.log(`    - ${f.name}: ${f.error}`);
    process.exit(1);
  }
  console.log('\n✅ All simple sale matrix scenarios passed (happy + return).\n');
}

main().catch((e) => {
  console.error('\n❌', e.message || e);
  process.exit(1);
});
