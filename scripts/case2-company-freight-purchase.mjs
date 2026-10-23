/**
 * Case 2: Purchase to Client + sale, freight paid by COMPANY from bank/cash.
 * Asserts AP/AR/cash, TB Δ ≈ 0, and AP/AR ledger walks (closing == master).
 * Does NOT post dispatch return — do that in the UI (or a future case2:matrix).
 *
 * Usage (API must be running):
 *   CONFIRM_FLUSH=YES npm run case2:purchase
 *   CONFIRM_FLUSH=YES node scripts/case2-company-freight-purchase.mjs
 *
 * Env (optional):
 *   API_BASE, TEST_EMAIL, TEST_PASSWORD
 *   QTY, PURCHASE_RATE, SALE_RATE, FREIGHT, CASH_START
 */
import 'dotenv/config';
import { spawnSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { assertApLedger, assertArLedger } from './lib/ledger-assert.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_BASE = (process.env.API_BASE || 'http://localhost:5000').replace(/\/$/, '');
const EMAIL = process.env.TEST_EMAIL || 'admin@procure.com';
const PASSWORD = process.env.TEST_PASSWORD || '12345678';

const QTY = Number(process.env.QTY || 3);
const PURCHASE_RATE = Number(process.env.PURCHASE_RATE || 100);
const SALE_RATE = Number(process.env.SALE_RATE || 105);
const FREIGHT = Number(process.env.FREIGHT || 3000);
const CASH_START = Number(process.env.CASH_START || 10000);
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
  const ok = Math.abs(num(a) - num(b)) <= EPS;
  if (!ok) {
    throw new Error(`${label}: expected ${num(b).toFixed(2)} got ${num(a).toFixed(2)}`);
  }
}

function flush() {
  let last;
  for (let attempt = 1; attempt <= 4; attempt++) {
    const r = spawnSync(
      process.execPath,
      [path.join(__dirname, 'flush-ops-data.js')],
      {
        cwd: path.join(__dirname, '..'),
        env: { ...process.env, CONFIRM_FLUSH: 'YES' },
        encoding: 'utf8',
      }
    );
    if (r.status === 0) return;
    last = r.stderr || r.stdout;
    const msg = String(last || '');
    if (!/deadlock|timeout|canceling statement/i.test(msg) || attempt === 4) {
      throw new Error(`flush failed: ${last}`);
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300 * attempt);
  }
  throw new Error(`flush failed: ${last}`);
}

async function main() {
  console.log(`\n═══ Case 2: company freight purchase→client @ ${API_BASE} ═══\n`);
  console.log(
    `  qty=${QTY} buy=${PURCHASE_RATE} sell=${SALE_RATE} freight=${FREIGHT} (company) cashStart=${CASH_START}\n`
  );

  if (process.env.CONFIRM_FLUSH !== 'YES') {
    console.error('Set CONFIRM_FLUSH=YES (script flushes before setup).');
    process.exit(1);
  }

  flush();

  const login = await api('POST', '/api/auth/login', {
    identifier: EMAIL,
    password: PASSWORD,
  });
  token = login.data?.accessToken || login.accessToken || null;
  assert(token, 'login failed');

  const [apsRes, arsRes, accountsRes] = await Promise.all([
    api('GET', '/api/account-payables'),
    api('GET', '/api/account-receivables'),
    api('GET', '/api/accounts'),
  ]);

  const ars = (arsRes.data || []).filter((a) => a.status !== 'inactive');
  const accounts = accountsRes.data || [];
  assert(ars.length && accounts.length, 'need AR + cash/bank accounts');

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

  await api('POST', '/api/transactions', {
    type: 'deposit',
    date: today(),
    destination_account_id: bank.id,
    paid_amount: CASH_START.toFixed(2),
    total_amount: CASH_START.toFixed(2),
    mode_of_payment: 'cash',
    description: `Case 2 capital deposit ${CASH_START.toFixed(2)}`,
  });

  const goodsPurchase = QTY * PURCHASE_RATE;
  const goodsSale = QTY * SALE_RATE;
  const expectAp = goodsPurchase;
  const expectAr = goodsSale + FREIGHT;
  const expectCash = CASH_START - FREIGHT;
  const expectGoodsPl = (SALE_RATE - PURCHASE_RATE) * QTY;

  console.log('Fixtures:');
  console.log(`  Vendor:  ${vendor.name} (${vendor.id})`);
  console.log(`  Product: ${product.name || product.id}`);
  console.log(`  Purchaser: ${purchaser.name || purchaser.id}`);
  console.log(`  Client:  ${client.name} (${client.id})`);
  console.log(`  Cash:    ${bank.name} ← deposit ${CASH_START.toFixed(2)}`);
  console.log('');

  const purchaseRes = await api('POST', '/api/transactions/purchase-with-products', {
    transaction: {
      type: 'advance_purchase_inventory',
      date: today(),
      account_payable_id: vendor.id,
      purchaser_id: purchaser.id,
      stock_destination: 'client',
      account_receivable_id: client.id,
      paid_amount: '0.00',
      freight_amount: FREIGHT.toFixed(2),
      freight_paid: true,
      freight_source_account_id: bank.id,
      total_amount: goodsPurchase.toFixed(2),
      remaining_payment: goodsPurchase.toFixed(2),
      description: 'Case 2 company freight — purchase to client',
    },
    products: [
      {
        product_id: product.id,
        quantity: String(QTY),
        unit: product.unit || 'bags',
        per_unit_rate: String(PURCHASE_RATE),
        total_amount: goodsPurchase.toFixed(2),
        discount: '0.00',
        discount_per_unit: '0.00',
      },
    ],
    sale: {
      transaction: {
        type: 'advance_sale_inventory',
        date: today(),
        account_receivable_id: client.id,
        paid_amount: '0.00',
        freight_amount: '0.00',
        freight_paid: false,
        total_amount: goodsSale.toFixed(2),
        remaining_payment: goodsSale.toFixed(2),
        description: 'Case 2 company freight — nested sale',
      },
      products: [
        {
          product_id: product.id,
          sale_price_per_unit: String(SALE_RATE),
          total_quantity: String(QTY),
          total_amount: goodsSale.toFixed(2),
          unit: product.unit || 'bags',
          discount: '0.00',
          discount_per_unit: '0.00',
        },
      ],
    },
  });

  const purchaseTxn = purchaseRes.data?.purchase?.transaction || purchaseRes.data?.transaction;
  const saleTxn = purchaseRes.data?.sale?.transaction;
  assert(purchaseTxn?.id, 'purchase created');
  assert(saleTxn?.id, 'sale created');
  assert(
    saleTxn.type === 'dispatch_sale',
    `sale type must be dispatch_sale (got ${saleTxn.type})`
  );
  assert(
    Number(saleTxn.freight_amount || 0) === FREIGHT && saleTxn.freight_paid !== true,
    'sale must bill unpaid freight to client (Case 2 recovery)'
  );
  near(saleTxn.profit_loss ?? 0, expectGoodsPl, 'dispatch goods-only PL');

  const [apAfter, arAfter, cashAfter, tbRes, apTxRes, arTxRes] = await Promise.all([
    api('GET', `/api/account-payables/${vendor.id}`),
    api('GET', `/api/account-receivables/${client.id}`),
    api('GET', `/api/accounts/${bank.id}`),
    api('GET', '/api/accounts/trial-balance'),
    api(
      'GET',
      `/api/transactions?account_payable_id=${encodeURIComponent(vendor.id)}&limit=500`
    ),
    api(
      'GET',
      `/api/transactions?account_receivable_id=${encodeURIComponent(client.id)}&limit=500`
    ),
  ]);

  const ap = num(apAfter.data?.balance ?? apAfter.balance);
  const ar = num(arAfter.data?.balance ?? arAfter.balance);
  const cash = num(cashAfter.data?.balance ?? cashAfter.balance);
  const apInitial = num(apAfter.data?.initial_balance ?? apAfter.initial_balance);
  const arInitial = num(arAfter.data?.initial_balance ?? arAfter.initial_balance);
  const tbDiff = num(tbRes.data?.difference ?? tbRes.difference);

  near(ap, expectAp, 'AP (goods only)');
  near(ar, expectAr, 'AR (goods + freight)');
  near(cash, expectCash, 'cash (after company freight)');
  if (Math.abs(tbDiff) > EPS) {
    throw new Error(`TB difference ${tbDiff.toFixed(2)} (want 0)`);
  }

  const apLedger = assertApLedger({
    label: 'Case2',
    transactions: apTxRes.data || [],
    masterBalance: ap,
    initialBalance: apInitial,
    expectedClosing: expectAp,
    requireTypes: ['dispatch_purchase'],
  });

  const arLedger = assertArLedger({
    label: 'Case2',
    transactions: arTxRes.data || [],
    masterBalance: ar,
    initialBalance: arInitial,
    expectedClosing: expectAr,
    requireTypes: ['dispatch_sale'],
  });

  console.log('Created:');
  console.log(`  Purchase: ${purchaseTxn.id}`);
  console.log(`  Sale:     ${saleTxn.id}`);
  console.log('');
  console.log('Asserts:');
  console.log(
    `  AP=${ap.toFixed(2)} APled=${apLedger.closing.toFixed(2)}  ` +
      `AR=${ar.toFixed(2)} ARled=${arLedger.closing.toFixed(2)}  ` +
      `cash=${cash.toFixed(2)} TBΔ=${tbDiff.toFixed(2)}`
  );
  console.log('');
  console.log('✅ Case 2 purchase+sale passed (TB + AP/AR ledgers).');
  console.log('');
  console.log('Next (UI): Client Dispatch → Dispatch Return');
  console.log(`  Client: ${client.name}`);
  console.log(
    `  Suggested outbound split e.g. total ${FREIGHT} co/cl/ve — company bank should NOT cash again`
  );
  console.log('  Return freight company bank is a new cost (cash OK).');
  console.log('');
}

main().catch((e) => {
  console.error('\n❌', e.message || e);
  process.exit(1);
});
