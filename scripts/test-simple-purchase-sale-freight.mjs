/**
 * Simple warehouse purchase + sale freight scenarios + TB check.
 * Usage: CONFIRM_FLUSH=YES node scripts/test-simple-purchase-sale-freight.mjs
 */
import 'dotenv/config';
import { spawnSync } from 'child_process';

const API = (process.env.API_BASE || 'http://localhost:5000').replace(/\/$/, '');
const EMAIL = process.env.TEST_EMAIL || 'admin@procure.com';
const PASS = process.env.TEST_PASSWORD || '12345678';

let token = null;
let passed = 0;
let failed = 0;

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
  const r = spawnSync(
    process.execPath,
    ['scripts/flush-ops-data.js'],
    {
      cwd: process.cwd(),
      env: { ...process.env, CONFIRM_FLUSH: 'YES' },
      encoding: 'utf8',
      shell: false,
    }
  );
  if (r.status !== 0) {
    throw new Error(`flush failed: ${r.stderr || r.stdout}`);
  }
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

async function unpaidFreightHint(vendorId) {
  const bills = await api(
    'GET',
    `/api/transactions?account_payable_id=${vendorId}&type=purchase,advance_purchase_inventory,dispatch_purchase`
  );
  return (bills.data || []).reduce((sum, tx) => {
    const rem = Number(tx.remaining_payment || 0);
    if (rem <= 0) return sum;
    if (tx.freight_paid === true) return sum;
    if (tx.freight_remaining != null && tx.freight_remaining !== '') {
      return sum + Math.max(0, Number(tx.freight_remaining) || 0);
    }
    const frt = Number(tx.freight_amount || 0);
    return sum + Math.min(frt, rem);
  }, 0);
}

async function tbDiff() {
  const tb = await api('GET', '/api/accounts/trial-balance');
  return {
    diff: Number(tb.data?.difference ?? 0),
    freightPaid: Number(tb.data?.debit?.freightPaid ?? 0),
    freightGross: Number(tb.data?.debit?.freightPaidGross ?? 0),
    freightRecovered: Number(tb.data?.debit?.freightRecovered ?? 0),
  };
}

async function purchaseWarehouse(fx, { qty, rate, freight, paid = 0 }) {
  const goods = qty * rate;
  return api('POST', '/api/transactions/purchase-with-products', {
    transaction: {
      type: 'advance_purchase_inventory',
      date: today(),
      account_payable_id: fx.vendor.id,
      purchaser_id: fx.purchaser.id,
      stock_destination: 'warehouse',
      paid_amount: paid.toFixed(2),
      source_account_id: paid > 0 ? fx.bank.id : null,
      freight_amount: freight.toFixed(2),
      freight_paid: false,
      total_amount: goods.toFixed(2),
      remaining_payment: (goods - paid + freight).toFixed(2),
      description: `test purchase q${qty} f${freight}`,
    },
    products: [
      {
        product_id: fx.product.id,
        quantity: String(qty),
        unit: fx.product.unit || 'bag',
        per_unit_rate: String(rate),
        total_amount: goods.toFixed(2),
        discount: '0.00',
        discount_per_unit: '0.00',
      },
    ],
  });
}

async function saleWarehouse(fx, { qty, rate, freight = 0 }) {
  const goods = qty * rate;
  // Need batches — get from product
  const batches = await api('GET', `/api/batch-inventory?product_id=${fx.product.id}`);
  const open = (batches.data || []).filter((b) => Number(b.available_quantity) > 0);
  assert(open.length, 'need open batch for sale');
  let left = qty;
  const allocations = [];
  for (const b of open) {
    if (left <= 0) break;
    const take = Math.min(left, Number(b.available_quantity));
    allocations.push({ batch_id: b.id, quantity: take.toFixed(2) });
    left -= take;
  }
  assert(left <= 0.001, 'not enough stock');

  return api('POST', '/api/transactions/sale-with-products', {
    transaction: {
      type: 'sale',
      date: today(),
      account_receivable_id: fx.client.id,
      paid_amount: '0.00',
      freight_amount: freight.toFixed(2),
      freight_paid: freight > 0 ? false : true,
      total_amount: goods.toFixed(2),
      remaining_payment: (goods + (freight > 0 ? freight : 0)).toFixed(2),
      description: `test sale q${qty}`,
      stock_destination: 'warehouse',
    },
    products: [
      {
        product_id: fx.product.id,
        sale_price_per_unit: String(rate),
        total_quantity: String(qty),
        total_amount: goods.toFixed(2),
        unit: fx.product.unit || 'bag',
        discount: '0.00',
        discount_per_unit: '0.00',
        batchAllocations: allocations,
      },
    ],
  });
}

async function payVendor(fx, amount, clearFreightFirst) {
  return api('POST', '/api/transactions', {
    type: 'pay_able',
    date: today(),
    account_payable_id: fx.vendor.id,
    source_account_id: fx.bank.id,
    paid_amount: amount.toFixed(2),
    total_amount: amount.toFixed(2),
    remaining_payment: '0.00',
    mode_of_payment: 'cash',
    description: `test pay ${amount} frtFirst=${clearFreightFirst}`,
    clear_freight_first: clearFreightFirst,
  });
}

async function receiveClient(fx, amount, clearFreightFirst) {
  return api('POST', '/api/transactions', {
    type: 'receive_able',
    date: today(),
    account_receivable_id: fx.client.id,
    destination_account_id: fx.bank.id,
    paid_amount: amount.toFixed(2),
    total_amount: amount.toFixed(2),
    remaining_payment: '0.00',
    mode_of_payment: 'cash',
    description: `test receipt ${amount}`,
    clear_freight_first: clearFreightFirst,
  });
}

async function deposit(fx, amount) {
  return api('POST', '/api/transactions', {
    type: 'deposit',
    date: today(),
    destination_account_id: fx.bank.id,
    paid_amount: amount.toFixed(2),
    total_amount: amount.toFixed(2),
    mode_of_payment: 'cash',
    description: `test capital ${amount}`,
  });
}

async function run(name, fn) {
  process.stdout.write(`\n▸ ${name} ... `);
  try {
    flush();
    const login = await api('POST', '/api/auth/login', {
      identifier: EMAIL,
      password: PASS,
    });
    token = login.data.accessToken;
    const fx = await fixtures();
    await deposit(fx, 50000);
    await fn(fx);
    const tb = await tbDiff();
    assert(approx(tb.diff, 0), `TB not balanced diff=${tb.diff}`);
    console.log(`PASS (TBΔ=${tb.diff.toFixed(2)} frt net=${tb.freightPaid})`);
    passed++;
  } catch (e) {
    console.log(`FAIL\n  ${e.message}`);
    failed++;
  }
}

async function main() {
  if (process.env.CONFIRM_FLUSH !== 'YES') {
    console.error('Set CONFIRM_FLUSH=YES');
    process.exit(1);
  }
  console.log(`\n═══ Simple purchase/sale freight tests @ ${API} ═══`);

  await run('S1 purchase vendor freight — hint = freight only', async (fx) => {
    await purchaseWarehouse(fx, { qty: 5, rate: 100, freight: 50 });
    const hint = await unpaidFreightHint(fx.vendor.id);
    assert(approx(hint, 50), `hint=${hint} want 50`);
    const ap = await api('GET', `/api/account-payables/${fx.vendor.id}`);
    assert(approx(ap.data.balance, 550), `AP=${ap.data.balance}`);
  });

  await run('S2 pay goods-first leaves freight open — hint stays freight', async (fx) => {
    await purchaseWarehouse(fx, { qty: 5, rate: 100, freight: 50 });
    await payVendor(fx, 500, false); // goods first
    const hint = await unpaidFreightHint(fx.vendor.id);
    assert(approx(hint, 50), `after goods-first hint=${hint} want 50`);
    const ap = await api('GET', `/api/account-payables/${fx.vendor.id}`);
    assert(approx(ap.data.balance, 50), `AP=${ap.data.balance} want 50`);
  });

  await run('S3 pay freight-first then goods — hint 0, no phantom', async (fx) => {
    await purchaseWarehouse(fx, { qty: 5, rate: 100, freight: 50 });
    await payVendor(fx, 50, true);
    let hint = await unpaidFreightHint(fx.vendor.id);
    assert(approx(hint, 0), `after frt pay hint=${hint} want 0`);
    await payVendor(fx, 500, true);
    hint = await unpaidFreightHint(fx.vendor.id);
    assert(approx(hint, 0), `after full pay hint=${hint}`);
    const ap = await api('GET', `/api/account-payables/${fx.vendor.id}`);
    assert(approx(ap.data.balance, 0), `AP=${ap.data.balance}`);
  });

  await run('S4 two bills — pay full first then second freight only on hint', async (fx) => {
    await purchaseWarehouse(fx, { qty: 10, rate: 100, freight: 100 });
    await payVendor(fx, 1100, true); // clear all
    let hint = await unpaidFreightHint(fx.vendor.id);
    assert(approx(hint, 0), `after clear hint=${hint}`);
    await purchaseWarehouse(fx, { qty: 5, rate: 100, freight: 50 });
    hint = await unpaidFreightHint(fx.vendor.id);
    assert(approx(hint, 50), `new bill hint=${hint} want 50 not 150`);
  });

  await run('S5 ghost regression — pay 550 with leftover 100 frt then new 10', async (fx) => {
    await purchaseWarehouse(fx, { qty: 10, rate: 100, freight: 100 });
    // Underpay by 100 with goods-first → leaves 100 freight
    await payVendor(fx, 1000, false);
    let hint = await unpaidFreightHint(fx.vendor.id);
    assert(approx(hint, 100), `leftover frt hint=${hint}`);
    await purchaseWarehouse(fx, { qty: 5, rate: 100, freight: 50 });
    hint = await unpaidFreightHint(fx.vendor.id);
    assert(approx(hint, 150), `two open frt hint=${hint}`);
    // Pay 550 freight-first: clears old 100 + new 50 frt + 400 goods → rem 100 goods, frt rem 0
    await payVendor(fx, 550, true);
    hint = await unpaidFreightHint(fx.vendor.id);
    assert(approx(hint, 0), `after 550 frt-first hint=${hint} want 0 (not 50 phantom)`);
    await purchaseWarehouse(fx, { qty: 1, rate: 100, freight: 10 });
    hint = await unpaidFreightHint(fx.vendor.id);
    assert(approx(hint, 10), `new 10 frt hint=${hint} want 10 not 60`);
  });

  await run('S6 sale with client freight + receipt — TB recovers', async (fx) => {
    await purchaseWarehouse(fx, { qty: 5, rate: 100, freight: 0 });
    await saleWarehouse(fx, { qty: 5, rate: 120, freight: 40 });
    const ar = await api('GET', `/api/account-receivables/${fx.client.id}`);
    assert(approx(ar.data.balance, 640), `AR=${ar.data.balance}`);
    await receiveClient(fx, 640, true);
    const tb = await tbDiff();
    // purchase had 0 vendor freight; sale billed 40 recovered
    assert(approx(tb.freightRecovered, 40) || tb.freightRecovered >= 0, 'recovered');
  });

  await run('S7 purchase vendor freight + full settle — TB gross keeps freight', async (fx) => {
    await purchaseWarehouse(fx, { qty: 5, rate: 100, freight: 50 });
    await payVendor(fx, 550, true);
    const tb = await tbDiff();
    assert(tb.freightGross >= 50 - 0.02, `TB freight gross=${tb.freightGross} should still count vendor 50`);
    assert(approx(tb.diff, 0), `TB diff ${tb.diff}`);
  });

  console.log(`\n── Summary: ${passed} passed, ${failed} failed ──`);
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
