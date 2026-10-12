/**
 * Case 3 setup only: Purchase to Client + sale, freight paid by CLIENT
 * (freight_paid=true, no freight_source_account_id — never on AP / AR remaining).
 * Does NOT post dispatch return — do that in the UI yourself.
 *
 * Usage (from Api-Procure-Accounting):
 *   npm run case3:purchase
 *   node scripts/case3-client-freight-purchase.mjs
 *
 * Env (optional):
 *   API_BASE, TEST_EMAIL, TEST_PASSWORD
 *   QTY, PURCHASE_RATE, SALE_RATE, FREIGHT
 *   CASH_START   — deposit into Main Cash (or first account) before purchase (default 10000)
 */
import 'dotenv/config';

const API_BASE = (process.env.API_BASE || 'http://localhost:5000').replace(/\/$/, '');
const EMAIL = process.env.TEST_EMAIL || 'admin@procure.com';
const PASSWORD = process.env.TEST_PASSWORD || '12345678';

const QTY = Number(process.env.QTY || 3);
const PURCHASE_RATE = Number(process.env.PURCHASE_RATE || 100);
const SALE_RATE = Number(process.env.SALE_RATE || 105);
const FREIGHT = Number(process.env.FREIGHT || 3000);
const CASH_START = Number(process.env.CASH_START || 10000);

let token = null;

async function api(method, path, body) {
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
    throw new Error(`${method} ${path} → ${res.status}: ${json?.message || json?.error || text}`);
  }
  return json;
}

function today() {
  return new Date().toISOString().split('T')[0];
}

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERT: ${msg}`);
}

async function main() {
  console.log(`\n═══ Case 3: client freight purchase→client @ ${API_BASE} ═══\n`);
  console.log(
    `  qty=${QTY} buy=${PURCHASE_RATE} sell=${SALE_RATE} freight=${FREIGHT} (client) cashStart=${CASH_START}\n`
  );

  const login = await api('POST', '/api/auth/login', {
    identifier: EMAIL,
    password: PASSWORD,
  });
  token = login.data?.accessToken || login.accessToken || null;
  assert(token, 'login');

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

  // Real deposit so trial-balance Capital matches cash.
  await api('POST', '/api/transactions', {
    type: 'deposit',
    date: today(),
    destination_account_id: bank.id,
    paid_amount: CASH_START.toFixed(2),
    total_amount: CASH_START.toFixed(2),
    mode_of_payment: 'cash',
    description: `Case 3 capital deposit ${CASH_START.toFixed(2)}`,
  });

  const goodsPurchase = QTY * PURCHASE_RATE;
  const goodsSale = QTY * SALE_RATE;

  console.log('Fixtures:');
  console.log(`  Vendor:  ${vendor.name} (${vendor.id})`);
  console.log(`  Product: ${product.name || product.id}`);
  console.log(`  Purchaser: ${purchaser.name || purchaser.id}`);
  console.log(`  Client:  ${client.name} (${client.id})`);
  console.log(`  Cash:    ${bank.name} ← deposit ${CASH_START.toFixed(2)}`);
  console.log('');

  // Case 3 encode: freight_paid=true, NO freight_source_account_id
  // → client paid; sale mirrors freight as paid; never on AP / AR remaining.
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
      // intentionally omit freight_source_account_id — client paid
      total_amount: goodsPurchase.toFixed(2),
      remaining_payment: goodsPurchase.toFixed(2),
      description: 'Case 3 client freight — purchase to client',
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
        description: 'Case 3 client freight — nested sale',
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

  // Detect encode: paid + no source
  const purchaseFreightPaid = purchaseTxn.freight_paid === true;
  const purchaseFreightSource =
    purchaseTxn.freight_source_account_id || purchaseTxn.freightSourceAccountId || null;
  assert(
    purchaseFreightPaid && !purchaseFreightSource,
    'purchase must be client-paid freight (paid=true, no source account)'
  );
  assert(
    Number(saleTxn.freight_amount || 0) === FREIGHT && saleTxn.freight_paid === true,
    `sale should mirror freight ${FREIGHT} as paid (got amt=${saleTxn.freight_amount} paid=${saleTxn.freight_paid})`
  );

  const [apAfter, arAfter, cashAfter] = await Promise.all([
    api('GET', `/api/account-payables/${vendor.id}`),
    api('GET', `/api/account-receivables/${client.id}`),
    api('GET', `/api/accounts/${bank.id}`),
  ]);

  const cashBal = Number(cashAfter.data?.balance ?? cashAfter.balance ?? 0);
  const apBal = Number(apAfter.data?.balance ?? apAfter.balance ?? 0);
  const arBal = Number(arAfter.data?.balance ?? arAfter.balance ?? 0);

  console.log('Created:');
  console.log(`  Purchase: ${purchaseTxn.id}  (client-paid freight, no bank source)`);
  console.log(
    `  Sale:     ${saleTxn.id}  (freight ${Number(saleTxn.freight_amount || 0).toFixed(2)} paid=${saleTxn.freight_paid})`
  );
  console.log('');
  console.log('Balances after purchase+sale:');
  console.log(`  AP ${vendor.name}:     ${apBal.toFixed(2)}  (expect goods ${goodsPurchase.toFixed(2)} — freight not on AP)`);
  console.log(
    `  AR ${client.name}: ${arBal.toFixed(2)}  (expect goods ${goodsSale.toFixed(2)} — freight paid, not in remaining)`
  );
  console.log(
    `  ${bank.name}:       ${cashBal.toFixed(2)}  (expect ${CASH_START.toFixed(2)} — no company cash for freight)`
  );
  console.log('');
  console.log('Next (UI): Client Dispatch → Dispatch Return');
  console.log(`  Client: ${client.name}`);
  console.log('  Case 3 outbound: residual AP only (no full AP/AR clear)');
  console.log('  — AR refunds company+vendor overpay; company bank settles company slice');
  console.log('  — vendor share stays as residual AP');
  console.log('  Return freight company bank is a new cost (cash OK).');
  console.log('');
}

main().catch((e) => {
  console.error('\n❌', e.message || e);
  process.exit(1);
});
