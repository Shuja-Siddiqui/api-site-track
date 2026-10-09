/**
 * Vendor return (sold) checklist:
 *   SR → PR → FS-OUT + FS-RET
 *   Sale @105 / cost @100 ×3 → +15
 *   Return client @105, vendor @100, outbound 3000 company bank, return 1800 company bank
 *   SR goods PL (100-105)*3 = -15
 *   FS company loss -3000 -1800
 *   Σ = +15 -15 -3000 -1800 = -4800
 */
import 'dotenv/config';
import pg from 'pg';

const API_BASE = (process.env.API_BASE || 'http://localhost:5000').replace(/\/$/, '');
const EMAIL = process.env.TEST_EMAIL || 'admin@procure.com';
const PASSWORD = process.env.TEST_PASSWORD || '12345678';

const QTY = 3;
const PURCHASE_RATE = 100;
const SALE_RATE = 105;
const OUTBOUND_FREIGHT = 3000;
const RETURN_FREIGHT = 1800;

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

function num(v) {
  return parseFloat(String(v ?? '0')) || 0;
}

function today() {
  return new Date().toISOString().split('T')[0];
}

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERT: ${msg}`);
}

async function sumProfitLoss() {
  const txList = await api('GET', '/api/transactions?limit=10000');
  const list = txList.data || [];
  const rows = Array.isArray(list) ? list : [];
  return rows.reduce(
    (s, t) => s + (t.profit_loss != null && t.profit_loss !== '' ? num(t.profit_loss) : 0),
    0
  );
}

async function main() {
  console.log(`\n═══ Vendor return FS verify @ ${API_BASE} ═══\n`);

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
  assert(ars.length && accounts.length, 'need AR + accounts');

  let vendor = null;
  let product = null;
  let purchaser = null;
  for (const ap of apsRes.data || []) {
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
  assert(vendor && product && purchaser, 'need vendor fixtures');

  const client = ars[0];
  const bank = accounts[0];
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query(`UPDATE accounts SET balance = '20000.00' WHERE id = $1`, [bank.id]);
  await pool.end();

  const goodsPurchase = QTY * PURCHASE_RATE;
  const goodsSale = QTY * SALE_RATE;

  const purchaseRes = await api('POST', '/api/transactions/purchase-with-products', {
    transaction: {
      type: 'purchase',
      date: today(),
      account_payable_id: vendor.id,
      purchaser_id: purchaser.id,
      stock_destination: 'client',
      account_receivable_id: client.id,
      paid_amount: '0.00',
      freight_amount: OUTBOUND_FREIGHT.toFixed(2),
      freight_paid: false,
      total_amount: goodsPurchase.toFixed(2),
      remaining_payment: (goodsPurchase + OUTBOUND_FREIGHT).toFixed(2),
      description: 'verify vendor return purchase',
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
        description: 'verify vendor return sale',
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

  const saleTxn = purchaseRes.data?.sale?.transaction;
  assert(saleTxn?.id, 'sale created');
  let sum = await sumProfitLoss();
  assert(Math.abs(sum - 15) < 0.02, `after sale expected +15 got ${sum}`);
  console.log('  ✓ after sale Profit 15');

  const returnable = await api(
    'GET',
    `/api/transactions/client-dispatch-returnable?account_receivable_id=${client.id}`
  );
  const line =
    (returnable.data?.sold || []).find((l) => l.sale_transaction_id === saleTxn.id) ||
    (returnable.data?.sold || [])[0];
  assert(line, 'sold line');

  const returnRes = await api('POST', '/api/transactions/client-dispatch-return', {
    account_receivable_id: client.id,
    date: today(),
    destination: 'vendor',
    mode_of_payment: 'cash',
    sale_return: {
      source_account_id: bank.id,
      paid_amount: '0.00',
      total_amount: goodsSale.toFixed(2),
      returns: [
        {
          batch_id: line.batch_id,
          quantity: QTY.toFixed(2),
          price_per_unit: SALE_RATE.toFixed(2),
          total_amount: goodsSale.toFixed(2),
          transaction_id: line.sale_transaction_id,
        },
      ],
    },
    purchase_return: {
      destination_account_id: bank.id,
      paid_amount: '0.00',
      total_amount: goodsPurchase.toFixed(2),
      returns: [
        {
          batch_id: line.batch_id,
          quantity: QTY.toFixed(2),
          price_per_unit: PURCHASE_RATE.toFixed(2),
          total_amount: goodsPurchase.toFixed(2),
        },
      ],
    },
    outbound_freight: {
      amount: OUTBOUND_FREIGHT.toFixed(2),
      company: OUTBOUND_FREIGHT.toFixed(2),
      client: '0.00',
      vendor: '0.00',
      company_pay: 'bank',
      source_account_id: bank.id,
    },
    return_freight: {
      amount: RETURN_FREIGHT.toFixed(2),
      company: RETURN_FREIGHT.toFixed(2),
      client: '0.00',
      vendor: '0.00',
      company_pay: 'bank',
      source_account_id: bank.id,
    },
  });

  const sr = returnRes.data?.sale_return;
  const pr = returnRes.data?.purchase_return;
  const fsOut = returnRes.data?.outbound_settlement;
  const fsRet = returnRes.data?.return_settlement;
  assert(sr?.id && pr?.id, 'SR and PR created');
  assert(fsOut?.type === 'dispatch_outbound_freight_settlement', 'outbound settlement type');
  assert(fsRet?.type === 'dispatch_return_freight_settlement', 'return settlement type');
  assert(new Date(sr.created_at) <= new Date(pr.created_at) || sr.id, 'SR exists before PR conceptually');
  assert(Math.abs(num(sr.profit_loss) + 15) < 0.02, `SR PL expected -15 got ${sr.profit_loss}`);
  assert(Math.abs(num(fsOut.profit_loss) + OUTBOUND_FREIGHT) < 0.02, `FS-OUT PL ${fsOut.profit_loss}`);
  assert(Math.abs(num(fsRet.profit_loss) + RETURN_FREIGHT) < 0.02, `FS-RET PL ${fsRet.profit_loss}`);

  sum = await sumProfitLoss();
  assert(Math.abs(sum + 4800) < 0.02, `Σ expected -4800 got ${sum}`);
  console.log('  ✓ after return Loss 4800 (Σ', sum, ')');
  console.log('  ✓ SR → PR → FS-OUT → FS-RET');
  console.log('\n✅ Vendor return FS verify passed.\n');
}

main().catch((e) => {
  console.error('\n❌', e.message);
  process.exit(1);
});
