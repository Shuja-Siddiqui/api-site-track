/**
 * Smoke: dispatch_sale profit = goods-only; simple sale = landed; TB balances.
 * Usage: CONFIRM_FLUSH=YES node scripts/test-dispatch-goods-only-profit.mjs
 */
import 'dotenv/config';
import { spawnSync } from 'child_process';

const API = (process.env.API_BASE || 'http://localhost:5000').replace(/\/$/, '');
const EMAIL = process.env.TEST_EMAIL || 'admin@procure.com';
const PASS = process.env.TEST_PASSWORD || '12345678';

let token = null;

async function api(method, path, body) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`${method} ${path} → ${res.status}: ${json.message || JSON.stringify(json)}`);
  }
  return json;
}

function today() {
  return new Date().toISOString().split('T')[0];
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function approx(a, b, tol = 0.02) {
  return Math.abs(Number(a) - Number(b)) <= tol;
}

function flush() {
  const r = spawnSync(process.execPath, ['scripts/flush-ops-data.js'], {
    cwd: process.cwd(),
    env: { ...process.env, CONFIRM_FLUSH: 'YES' },
    encoding: 'utf8',
  });
  if (r.status !== 0) throw new Error(`flush failed: ${r.stderr || r.stdout}`);
}

async function fixtures() {
  const [apsRes, arsRes, accountsRes] = await Promise.all([
    api('GET', '/api/account-payables'),
    api('GET', '/api/account-receivables'),
    api('GET', '/api/accounts'),
  ]);
  let vendor = (apsRes.data || []).find((a) => /cement/i.test(a.name || ''));
  let product = null;
  let purchaser = null;
  for (const ap of vendor ? [vendor, ...(apsRes.data || [])] : apsRes.data || []) {
    const [pr, pu] = await Promise.all([
      api('GET', `/api/account-payables/${ap.id}/products`),
      api('GET', `/api/account-payables/${ap.id}/purchasers`),
    ]);
    if ((pr.data || []).length && (pu.data || []).length) {
      vendor = ap;
      product = pr.data[0];
      purchaser = pu.data[0];
      break;
    }
  }
  const client =
    (arsRes.data || []).find((a) => /509|lake city/i.test(a.name || '')) ||
    (arsRes.data || [])[0];
  const bank =
    (accountsRes.data || []).find((a) => /main cash/i.test(a.name || '')) ||
    (accountsRes.data || [])[0];
  assert(vendor && product && purchaser && client && bank, 'fixtures');
  return { vendor, product, purchaser, client, bank };
}

async function main() {
  console.log('\n═══ Dispatch goods-only profit smoke ═══\n');
  flush();
  const login = await api('POST', '/api/auth/login', {
    identifier: EMAIL,
    password: PASS,
  });
  token = login.data.accessToken;
  const fx = await fixtures();
  await api('POST', '/api/transactions', {
    type: 'deposit',
    date: today(),
    destination_account_id: fx.bank.id,
    paid_amount: '50000.00',
    total_amount: '50000.00',
    mode_of_payment: 'cash',
    description: 'smoke capital',
  });

  const QTY = 10;
  const BUY = 100;
  const SELL = 110;
  const FREIGHT = 50; // → freight_per_unit = 5
  const goodsBuy = QTY * BUY;
  const goodsSell = QTY * SELL;

  // --- A) Simple warehouse: profit must use landed (110 - 105) * 10 = 50 ---
  await api('POST', '/api/transactions/purchase-with-products', {
    transaction: {
      type: 'advance_purchase_inventory',
      date: today(),
      account_payable_id: fx.vendor.id,
      purchaser_id: fx.purchaser.id,
      stock_destination: 'warehouse',
      paid_amount: '0.00',
      freight_amount: FREIGHT.toFixed(2),
      freight_paid: false,
      total_amount: goodsBuy.toFixed(2),
      remaining_payment: (goodsBuy + FREIGHT).toFixed(2),
      description: 'smoke warehouse purchase',
    },
    products: [
      {
        product_id: fx.product.id,
        quantity: String(QTY),
        unit: fx.product.unit || 'bag',
        per_unit_rate: String(BUY),
        total_amount: goodsBuy.toFixed(2),
        discount: '0.00',
        discount_per_unit: '0.00',
      },
    ],
  });

  const batches = await api('GET', `/api/batch-inventory?product_id=${fx.product.id}`);
  const open = (batches.data || []).filter((b) => Number(b.available_quantity) > 0);
  assert(open.length, 'warehouse batch');
  const batch = open[0];
  // List may omit freight_per_unit; sale path reads batch from DB (freight is stored).

  const simpleSale = await api('POST', '/api/transactions/sale-with-products', {
    transaction: {
      type: 'sale',
      date: today(),
      account_receivable_id: fx.client.id,
      paid_amount: '0.00',
      freight_amount: '0.00',
      freight_paid: true,
      total_amount: goodsSell.toFixed(2),
      remaining_payment: goodsSell.toFixed(2),
      description: 'smoke simple sale',
      stock_destination: 'warehouse',
    },
    products: [
      {
        product_id: fx.product.id,
        sale_price_per_unit: String(SELL),
        total_quantity: String(QTY),
        total_amount: goodsSell.toFixed(2),
        unit: fx.product.unit || 'bag',
        discount: '0.00',
        discount_per_unit: '0.00',
        batchAllocations: [{ batch_id: batch.id, quantity: QTY.toFixed(2) }],
      },
    ],
  });
  const simplePl = Number(simpleSale.data?.transaction?.profit_loss ?? simpleSale.data?.profit_loss ?? 0);
  const expectLanded = (SELL - (BUY + FREIGHT / QTY)) * QTY; // 50
  assert(approx(simplePl, expectLanded), `simple sale PL=${simplePl} expect landed ${expectLanded}`);
  console.log(`✓ Simple sale PL=${simplePl.toFixed(2)} (landed, expect ${expectLanded.toFixed(2)})`);

  // --- B) Client dispatch: profit must use goods-only (110 - 100) * 10 = 100 ---
  const dispatch = await api('POST', '/api/transactions/purchase-with-products', {
    transaction: {
      type: 'advance_purchase_inventory',
      date: today(),
      account_payable_id: fx.vendor.id,
      purchaser_id: fx.purchaser.id,
      stock_destination: 'client',
      account_receivable_id: fx.client.id,
      paid_amount: '0.00',
      freight_amount: FREIGHT.toFixed(2),
      freight_paid: false,
      total_amount: goodsBuy.toFixed(2),
      remaining_payment: (goodsBuy + FREIGHT).toFixed(2),
      description: 'smoke dispatch purchase',
    },
    products: [
      {
        product_id: fx.product.id,
        quantity: String(QTY),
        unit: fx.product.unit || 'bag',
        per_unit_rate: String(BUY),
        total_amount: goodsBuy.toFixed(2),
        discount: '0.00',
        discount_per_unit: '0.00',
      },
    ],
    sale: {
      transaction: {
        type: 'advance_sale_inventory',
        date: today(),
        account_receivable_id: fx.client.id,
        paid_amount: '0.00',
        freight_amount: FREIGHT.toFixed(2),
        freight_paid: false,
        total_amount: goodsSell.toFixed(2),
        remaining_payment: (goodsSell + FREIGHT).toFixed(2),
        description: 'smoke dispatch sale',
      },
      products: [
        {
          product_id: fx.product.id,
          sale_price_per_unit: String(SELL),
          total_quantity: String(QTY),
          total_amount: goodsSell.toFixed(2),
          unit: fx.product.unit || 'bag',
          discount: '0.00',
          discount_per_unit: '0.00',
        },
      ],
    },
  });

  const saleTxn = dispatch.data?.sale?.transaction;
  assert(saleTxn?.id, 'dispatch sale created');
  assert(saleTxn.type === 'dispatch_sale', `type=${saleTxn.type}`);
  const dispatchPl = Number(saleTxn.profit_loss || 0);
  const expectGoodsOnly = (SELL - BUY) * QTY; // 100
  assert(
    approx(dispatchPl, expectGoodsOnly),
    `dispatch PL=${dispatchPl} expect goods-only ${expectGoodsOnly} (not landed ${expectLanded})`
  );
  console.log(
    `✓ Dispatch sale PL=${dispatchPl.toFixed(2)} (goods-only, expect ${expectGoodsOnly.toFixed(2)})`
  );

  const tb = await api('GET', '/api/accounts/trial-balance');
  const diff = Number(tb.data?.difference ?? 0);
  assert(approx(diff, 0), `TB not balanced diff=${diff}`);
  const frtGross = Number(tb.data?.debit?.freightPaidGross ?? 0);
  const frtRec = Number(tb.data?.debit?.freightRecovered ?? 0);
  // warehouse vendor frt 50 + dispatch purchase frt 50 = 100 gross; recovered = dispatch sale 50
  assert(frtGross >= 100 - 0.02, `freight gross=${frtGross}`);
  assert(frtRec >= 50 - 0.02, `freight recovered=${frtRec}`);
  console.log(
    `✓ TBΔ=${diff.toFixed(2)} freight gross=${frtGross} recovered=${frtRec} net=${Number(tb.data?.debit?.freightPaid ?? 0)}`
  );
  console.log('\n── All smoke checks passed ──\n');
}

main().catch((e) => {
  console.error('\n❌', e.message || e);
  process.exit(1);
});
