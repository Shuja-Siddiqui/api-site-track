/**
 * Simple warehouse purchase matrix (freight variants).
 * - Happy: purchase only (no return) — goods (+ vendor freight) on Payables card
 * - Return: full purchase return freight variants
 *
 * Asserts: TB Δ ≈ 0, cash, AP master, AP ledger, Freight (AP), ACTUAL split.
 *
 * Purchase freight: none | vendor | company | client
 * Return freight:   none | company | vendor | split | null (happy)
 *
 *   CONFIRM_FLUSH=YES npm run purchase-return:matrix
 *   CONFIRM_FLUSH=YES node scripts/simple-purchase-return-matrix-test.mjs
 */
import 'dotenv/config';
import { spawnSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { assertApLedger } from './lib/ledger-assert.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_BASE = (process.env.API_BASE || 'http://localhost:5000').replace(/\/$/, '');
const EMAIL = process.env.TEST_EMAIL || 'admin@procure.com';
const PASSWORD = process.env.TEST_PASSWORD || '12345678';

const QTY = 2;
const BUY = 100;
const PUR_FR = 80; // purchase freight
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
  const [apsRes, accountsRes] = await Promise.all([
    api('GET', '/api/account-payables'),
    api('GET', '/api/accounts'),
  ]);
  const accounts = accountsRes.data || [];
  assert(accounts.length, 'need accounts');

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
  const bank =
    accounts.find((a) => /main cash/i.test(a.name || '')) || accounts[0];
  return { vendor, product, purchaser, bank };
}

/** purchaseFr: 'none' | 'vendor' | 'company' | 'client'
 *  retFr:      'none' | 'company' | 'vendor' | 'split' | null (happy)
 */
const SCENARIOS = [];
for (const purchaseFr of ['none', 'vendor', 'company', 'client']) {
  SCENARIOS.push({
    name: `Happy purchase ${purchaseFr} (no return)`,
    purchaseFr,
    retFr: null,
  });
}
for (const purchaseFr of ['none', 'vendor', 'company', 'client']) {
  for (const retFr of ['none', 'company', 'vendor', 'split']) {
    SCENARIOS.push({
      name: `Purchase ${purchaseFr} / Return ${retFr === 'split' ? 'split 30+30' : retFr}`,
      purchaseFr,
      retFr,
    });
  }
}

function encodePurchaseFreight(kind, bankId) {
  if (kind === 'none') {
    return { freight_amount: '0.00', freight_paid: false, freight_source_account_id: null };
  }
  if (kind === 'vendor') {
    return {
      freight_amount: PUR_FR.toFixed(2),
      freight_paid: false,
      freight_source_account_id: null,
    };
  }
  if (kind === 'company') {
    return {
      freight_amount: PUR_FR.toFixed(2),
      freight_paid: true,
      freight_source_account_id: bankId,
    };
  }
  // client
  return {
    freight_amount: PUR_FR.toFixed(2),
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
  if (kind === 'vendor') {
    return {
      freight_amount: RET_FR.toFixed(2),
      freight_paid: true,
      freight_source_account_id: null,
    };
  }
  // split 30 company + 30 vendor
  const co = RET_FR / 2;
  return {
    freight_amount: RET_FR.toFixed(2),
    freight_paid: true,
    freight_source_account_id: bankId,
    freight_company_share: co.toFixed(2),
  };
}

function remainingForPurchase(goodsP, purchaseFr) {
  // Vendor unpaid freight sits on remaining; company/client paid do not.
  if (purchaseFr === 'vendor') return (goodsP + PUR_FR).toFixed(2);
  return goodsP.toFixed(2);
}

async function setupPurchase(fx, purchaseFr) {
  const { vendor, product, purchaser, bank } = fx;
  const goodsP = QTY * BUY;

  await api('POST', '/api/transactions', {
    type: 'deposit',
    date: today(),
    destination_account_id: bank.id,
    paid_amount: CASH0.toFixed(2),
    total_amount: CASH0.toFixed(2),
    mode_of_payment: 'cash',
    description: `simple-PR matrix capital ${CASH0}`,
  });

  const fr = encodePurchaseFreight(purchaseFr, bank.id);
  const purchaseRes = await api('POST', '/api/transactions/purchase-with-products', {
    transaction: {
      type: 'advance_purchase_inventory',
      date: today(),
      account_payable_id: vendor.id,
      purchaser_id: purchaser.id,
      stock_destination: 'warehouse',
      paid_amount: '0.00',
      ...fr,
      total_amount: goodsP.toFixed(2),
      remaining_payment: remainingForPurchase(goodsP, purchaseFr),
      description: `simple-PR matrix purchase freight=${purchaseFr}`,
      mode_of_payment: 'cash',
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
  const purchaseTxn = purchaseData?.transaction;
  assert(batch?.id, 'warehouse batch created');
  assert(purchaseTxn?.id, 'purchase created');

  // Vendor unpaid freight must keep freight_remaining open (Freight AP card).
  // Company/client paid carrier → freight_remaining 0 (not on AP).
  if (purchaseFr === 'vendor') {
    near(
      purchaseTxn.freight_remaining ?? 0,
      PUR_FR,
      'purchase freight_remaining (vendor unpaid)'
    );
    assert(purchaseTxn.freight_paid !== true, 'vendor freight must be freight_paid=false');
  } else if (purchaseFr === 'company') {
    near(purchaseTxn.freight_remaining ?? 0, 0, 'purchase freight_remaining (company paid)');
    assert(
      purchaseTxn.freight_paid === true && !!purchaseTxn.freight_source_account_id,
      'company freight encode (paid + source)'
    );
  } else if (purchaseFr === 'client') {
    near(purchaseTxn.freight_remaining ?? 0, 0, 'purchase freight_remaining (client paid)');
    assert(
      purchaseTxn.freight_paid === true && !purchaseTxn.freight_source_account_id,
      'client freight encode (paid, no source)'
    );
  } else {
    near(purchaseTxn.freight_remaining ?? 0, 0, 'purchase freight_remaining (none)');
  }

  return { purchaseTxn, batch, goodsP };
}

async function postPurchaseReturn(fx, batch, goodsP, retFr) {
  const { bank } = fx;
  const fr = encodeReturnFreight(retFr, bank.id);

  return api('POST', '/api/transactions/purchase-return', {
    destination_account_id: bank.id,
    date: today(),
    total_amount: goodsP.toFixed(2),
    paid_amount: '0.00',
    mode_of_payment: 'cash',
    description: `simple-PR matrix return freight=${retFr}`,
    ...fr,
    returns: [
      {
        batch_id: batch.id,
        quantity: QTY.toFixed(2),
        price_per_unit: BUY.toFixed(2),
        total_amount: goodsP.toFixed(2),
      },
    ],
  });
}

function expectedCash(purchaseFr, retFr) {
  let cash = CASH0;
  if (purchaseFr === 'company') cash -= PUR_FR;
  if (retFr === 'company') cash -= RET_FR;
  if (retFr === 'split') cash -= RET_FR / 2;
  return cash;
}

/** Happy: goods (+ vendor freight). After return: unpaid vendor freight only. */
function expectedAp(purchaseFr, happy) {
  const goodsP = QTY * BUY;
  if (happy) return goodsP + (purchaseFr === 'vendor' ? PUR_FR : 0);
  return purchaseFr === 'vendor' ? PUR_FR : 0;
}

function expectedOpenApFreight(purchaseFr) {
  return purchaseFr === 'vendor' ? PUR_FR : 0;
}

/** Mirrors dashboard Freight (AP) open bill logic for purchase rows. */
function openApFreightFromTxs(txs) {
  let open = 0;
  for (const tx of txs || []) {
    if (
      tx.type !== 'purchase' &&
      tx.type !== 'advance_purchase_inventory' &&
      tx.type !== 'dispatch_purchase' &&
      tx.type !== 'payable_advance'
    ) {
      continue;
    }
    const remaining = num(tx.remaining_payment);
    if (remaining <= 0) continue;
    if (tx.freight_paid === true) continue;
    const freight = num(tx.freight_amount);
    if (freight <= 0) continue;
    if (tx.freight_remaining != null && String(tx.freight_remaining) !== '') {
      open += Math.max(0, num(tx.freight_remaining));
    } else {
      open += Math.min(freight, remaining);
    }
  }
  return open;
}

async function runScenario(fx, scenario) {
  const { name, purchaseFr, retFr } = scenario;
  const happy = retFr == null;
  const goodsP = QTY * BUY;
  const { batch } = await setupPurchase(fx, purchaseFr);

  if (!happy) {
    const retRes = await postPurchaseReturn(fx, batch, goodsP, retFr);
    assert(retRes?.data?.id || retRes?.success, `${name}: purchase return created`);
  }

  const [cashAfter, tbRes, apAfter, apTxRes] = await Promise.all([
    api('GET', `/api/accounts/${fx.bank.id}`),
    api('GET', '/api/accounts/trial-balance'),
    api('GET', `/api/account-payables/${fx.vendor.id}`),
    api(
      'GET',
      `/api/transactions?account_payable_id=${encodeURIComponent(fx.vendor.id)}&limit=500`
    ),
  ]);

  const cash = num(cashAfter.data?.balance ?? cashAfter.balance);
  const ap = num(apAfter.data?.balance ?? apAfter.balance);
  const apInitial = num(apAfter.data?.initial_balance ?? apAfter.initial_balance);
  const diff = num(tbRes.data?.difference ?? tbRes.difference);
  const expCash = expectedCash(purchaseFr, retFr);
  const expAp = expectedAp(purchaseFr, happy);
  const expFr = expectedOpenApFreight(purchaseFr);

  near(cash, expCash, `${name}: cash`);
  if (Math.abs(diff) > EPS) {
    throw new Error(`${name}: TB difference ${diff.toFixed(2)} (want 0)`);
  }

  const requireTypes = happy
    ? ['advance_purchase_inventory']
    : ['advance_purchase_inventory', 'purchase_return'];
  const ledger = assertApLedger({
    label: name,
    transactions: apTxRes.data || [],
    masterBalance: ap,
    initialBalance: apInitial,
    expectedClosing: expAp,
    requireTypes,
  });

  const openFr = openApFreightFromTxs(apTxRes.data || []);
  near(openFr, expFr, `${name}: Freight (AP) open`);
  // Happy: ACTUAL = goods. After full return: only freight left → ACTUAL 0.
  near(
    Math.max(0, ap - openFr),
    happy ? goodsP : 0,
    `${name}: Payables ACTUAL (AP − Freight)`
  );

  return {
    name,
    cash,
    ap,
    ledgerClosing: ledger.closing,
    openFreightAp: openFr,
    tbDiff: diff,
    happy,
    ok: true,
  };
}

async function main() {
  console.log(`\n═══ Simple purchase matrix (happy + return) @ ${API_BASE} ═══\n`);
  console.log(
    `  qty=${QTY} buy=${BUY} purchaseFr=${PUR_FR} retFr=${RET_FR} cash0=${CASH0}`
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
        `PASS  cash=${row.cash.toFixed(2)} AP=${row.ap.toFixed(2)} ` +
          `FrAP=${row.openFreightAp.toFixed(2)} ledger=${row.ledgerClosing.toFixed(2)} ` +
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
  console.log('\n✅ All simple purchase matrix scenarios passed (happy + return).\n');
}

main().catch((e) => {
  console.error('\n❌', e.message || e);
  process.exit(1);
});
