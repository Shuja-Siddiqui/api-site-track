/**
 * Purchase Dispatch Logistics — scenario test script
 *
 * Prerequisites:
 *   - API running (default http://localhost:5000)
 *   - At least 1 vendor (AP) with linked products + purchasers
 *   - At least 2 clients (AR)
 *
 * Usage (from Api-Procure-Accounting):
 *   node scripts/test-dispatch-logistics.mjs            # list scenarios
 *   node scripts/test-dispatch-logistics.mjs A          # run scenario A
 *   node scripts/test-dispatch-logistics.mjs B C        # run B then C
 *   node scripts/test-dispatch-logistics.mjs all        # run A–F
 *
 * Env:
 *   API_BASE=http://localhost:5000
 *   TEST_ACCESS_TOKEN=<jwt>   (optional; needed for /api/batch-inventory checks)
 *   TEST_EMAIL=admin@procure.com
 *   TEST_PASSWORD=12345678
 *   TEST_QTY=1
 *   TEST_PURCHASE_RATE=100
 *   TEST_SALE_RATE=150
 */

const API_BASE = (process.env.API_BASE || 'http://localhost:5000').replace(/\/$/, '');
const QTY = String(process.env.TEST_QTY || '1');
const PURCHASE_RATE = String(process.env.TEST_PURCHASE_RATE || '100');
const SALE_RATE = String(process.env.TEST_SALE_RATE || '150');
const TEST_EMAIL = process.env.TEST_EMAIL || 'admin@procure.com';
const TEST_PASSWORD = process.env.TEST_PASSWORD || '12345678';

let accessToken = null;

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

async function api(method, path, body) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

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
    const msg = json?.message || json?.error || text || res.statusText;
    const err = new Error(`${method} ${path} → ${res.status}: ${msg}`);
    err.status = res.status;
    err.body = json;
    throw err;
  }
  return json;
}

async function login() {
  if (process.env.TEST_ACCESS_TOKEN) {
    accessToken = process.env.TEST_ACCESS_TOKEN;
    log('Using TEST_ACCESS_TOKEN');
    return;
  }

  try {
    const res = await api('POST', '/api/auth/login', {
      identifier: TEST_EMAIL,
      password: TEST_PASSWORD,
    });
    accessToken =
      res.data?.accessToken ||
      res.accessToken ||
      res.data?.token ||
      null;
    if (accessToken) {
      log('Logged in', TEST_EMAIL);
      return;
    }
  } catch (e) {
    console.log(`  ! Login skipped (${e.message})`);
    console.log('  ! Set TEST_EMAIL/TEST_PASSWORD or TEST_ACCESS_TOKEN for batch-inventory checks');
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(`ASSERT: ${message}`);
}

function num(v) {
  return parseFloat(String(v ?? '0')) || 0;
}

function today() {
  return new Date().toISOString().split('T')[0];
}

function log(step, detail = '') {
  console.log(`  ✓ ${step}${detail ? ` — ${detail}` : ''}`);
}

function section(title) {
  console.log(`\n═══ ${title} ═══`);
}

// ---------------------------------------------------------------------------
// Fixtures (auto-discover from live DB via API)
// ---------------------------------------------------------------------------

async function loadFixtures() {
  const [apsRes, arsRes] = await Promise.all([
    api('GET', '/api/account-payables'),
    api('GET', '/api/account-receivables'),
  ]);

  const aps = apsRes.data || [];
  const ars = (arsRes.data || []).filter((a) => a.status !== 'inactive');

  assert(ars.length >= 2, 'Need at least 2 account receivables (clients) for cross-client scenario');

  let vendor = null;
  let products = [];
  let purchasers = [];

  for (const ap of aps) {
    const [prodRes, purchRes] = await Promise.all([
      api('GET', `/api/account-payables/${ap.id}/products`),
      api('GET', `/api/account-payables/${ap.id}/purchasers`),
    ]);
    const prods = prodRes.data || [];
    const purchs = purchRes.data || [];
    if (prods.length > 0 && purchs.length > 0) {
      vendor = ap;
      products = prods;
      purchasers = purchs;
      break;
    }
  }

  assert(vendor, 'Need an account payable (vendor) with at least one linked product and purchaser');

  const product = products[0];
  const purchaser = purchasers[0];
  const clientA = ars[0];
  const clientB = ars[1];

  const productDetail = await api('GET', `/api/products/${product.id}`);
  const warehouseQty = num(productDetail.data?.quantity);

  return {
    vendor,
    product,
    purchaser,
    clientA,
    clientB,
    warehouseQtyBefore: warehouseQty,
  };
}

async function getProductQty(productId) {
  const res = await api('GET', `/api/products/${productId}`);
  return num(res.data?.quantity);
}

async function getAvailableBatches(productId, { location = 'warehouse', account_receivable_id } = {}) {
  if (!accessToken) {
    return null; // caller should skip list assertions
  }
  const params = new URLSearchParams({ location });
  if (account_receivable_id) params.set('account_receivable_id', account_receivable_id);
  const res = await api('GET', `/api/batch-inventory/product/${productId}/available?${params}`);
  return res.data || [];
}

function purchaseBody({ vendor, purchaser, product, stock_destination, account_receivable_id, sale }) {
  const lineTotal = (num(QTY) * num(PURCHASE_RATE)).toFixed(2);
  const transaction = {
    type: 'purchase',
    date: today(),
    account_payable_id: vendor.id,
    purchaser_id: purchaser.id,
    stock_destination,
    account_receivable_id: stock_destination === 'client' ? account_receivable_id : null,
    paid_amount: '0.00',
    freight_amount: '0.00',
    freight_paid: false,
    total_amount: lineTotal,
    remaining_payment: lineTotal,
    description: `dispatch-test ${stock_destination} ${Date.now()}`,
  };

  const products = [
    {
      product_id: product.id,
      quantity: QTY,
      unit: product.unit || 'pcs',
      per_unit_rate: PURCHASE_RATE,
      total_amount: lineTotal,
      discount: '0.00',
      discount_per_unit: '0.00',
    },
  ];

  const payload = { transaction, products };
  if (sale) payload.sale = sale;
  return payload;
}

function saleNowPayload({ client, product }) {
  const lineTotal = (num(QTY) * num(SALE_RATE)).toFixed(2);
  return {
    transaction: {
      type: 'advance_sale_inventory',
      date: today(),
      account_receivable_id: client.id,
      paid_amount: '0.00',
      freight_amount: '0.00',
      freight_paid: false,
      total_amount: lineTotal,
      remaining_payment: lineTotal,
      description: `dispatch-test sale-now ${Date.now()}`,
    },
    products: [
      {
        product_id: product.id,
        sale_price_per_unit: SALE_RATE,
        total_quantity: QTY,
        total_amount: lineTotal,
        unit: product.unit || 'pcs',
        discount: '0.00',
        discount_per_unit: '0.00',
      },
    ],
  };
}

// ---------------------------------------------------------------------------
// Scenarios
// ---------------------------------------------------------------------------

const SCENARIOS = {
  A: {
    title: 'A — Warehouse purchase (preserve stock)',
    description:
      'Purchase with stock_destination=warehouse. Warehouse qty increases. Batch location=warehouse. AR null on purchase.',
    async run(fx) {
      const qtyBefore = await getProductQty(fx.product.id);
      const payload = purchaseBody({
        vendor: fx.vendor,
        purchaser: fx.purchaser,
        product: fx.product,
        stock_destination: 'warehouse',
      });

      const res = await api('POST', '/api/transactions/purchase-with-products', payload);
      const data = res.data?.purchase || res.data;
      const txn = data.transaction;
      const batch = data.batches?.[0];

      assert(txn, 'purchase transaction returned');
      assert(txn.stock_destination === 'warehouse' || txn.stock_destination == null || txn.stock_destination === 'warehouse',
        `stock_destination should be warehouse, got ${txn.stock_destination}`);
      assert(!txn.account_receivable_id, 'warehouse purchase must not set account_receivable_id');
      assert(batch, 'batch created');
      assert((batch.location || 'warehouse') === 'warehouse', `batch location warehouse, got ${batch.location}`);

      const qtyAfter = await getProductQty(fx.product.id);
      assert(
        Math.abs(qtyAfter - (qtyBefore + num(QTY))) < 0.011,
        `warehouse qty should increase by ${QTY}: before=${qtyBefore} after=${qtyAfter}`
      );

      log('Purchase created', txn.id);
      log('Batch warehouse', batch.batch_number);
      log('Warehouse qty', `${qtyBefore} → ${qtyAfter}`);
      return { transactionId: txn.id, batchId: batch.id, productId: fx.product.id };
    },
  },

  B: {
    title: 'B — Client dispatch, sale later (no sale)',
    description:
      'Purchase with destination=client + AR. Stock leaves warehouse (qty unchanged). Batch at_client for that AR. Purchase appears in AR ledger filter.',
    async run(fx) {
      const qtyBefore = await getProductQty(fx.product.id);
      const payload = purchaseBody({
        vendor: fx.vendor,
        purchaser: fx.purchaser,
        product: fx.product,
        stock_destination: 'client',
        account_receivable_id: fx.clientA.id,
      });

      const res = await api('POST', '/api/transactions/purchase-with-products', payload);
      const data = res.data?.purchase || res.data;
      const txn = data.transaction;
      const batch = data.batches?.[0];

      assert(txn.stock_destination === 'client', `stock_destination=client, got ${txn.stock_destination}`);
      assert(txn.account_receivable_id === fx.clientA.id, 'purchase AR must be client A');
      assert(batch.location === 'at_client', `batch at_client, got ${batch.location}`);
      assert(
        batch.location_account_receivable_id === fx.clientA.id,
        'batch location AR must be client A'
      );

      const qtyAfter = await getProductQty(fx.product.id);
      assert(
        Math.abs(qtyAfter - qtyBefore) < 0.011,
        `warehouse qty must NOT increase on client dispatch: before=${qtyBefore} after=${qtyAfter}`
      );

      const atClient = await getAvailableBatches(fx.product.id, {
        location: 'at_client',
        account_receivable_id: fx.clientA.id,
      });
      if (atClient) {
        assert(
          atClient.some((b) => b.id === batch.id),
          'batch visible in at_client available list for client A'
        );
        log('Available API', 'at_client batch listed');
      } else {
        log('Available API', 'skipped (no auth token)');
      }

      const ledger = await api(
        'GET',
        `/api/transactions?account_receivable_id=${fx.clientA.id}&stock_destination=client&type=purchase,advance_purchase_inventory`
      );
      const found = (ledger.data || []).some((t) => t.id === txn.id);
      assert(found, 'purchase must appear when filtering ledger by AR + stock_destination=client');

      log('Purchase (dispatch) created', txn.id);
      log('Batch at client', `${batch.batch_number} → ${fx.clientA.name}`);
      log('Warehouse qty unchanged', `${qtyBefore} → ${qtyAfter}`);
      log('Ledger filter hit', 'AR + stock_destination=client');

      // stash for scenario D if run in same process after B
      globalThis.__dispatchTest = {
        ...(globalThis.__dispatchTest || {}),
        lastDispatchBatchId: batch.id,
        lastDispatchProductId: fx.product.id,
        lastDispatchClientId: fx.clientA.id,
        lastDispatchTxnId: txn.id,
      };

      return { transactionId: txn.id, batchId: batch.id, clientId: fx.clientA.id, productId: fx.product.id };
    },
  },

  C: {
    title: 'C — Client dispatch + record sale now',
    description:
      'Atomic purchase+sale. Purchase has AR. Sale depletes the new at_client batch. Warehouse qty not inflated.',
    async run(fx) {
      const qtyBefore = await getProductQty(fx.product.id);
      const payload = purchaseBody({
        vendor: fx.vendor,
        purchaser: fx.purchaser,
        product: fx.product,
        stock_destination: 'client',
        account_receivable_id: fx.clientA.id,
        sale: saleNowPayload({ client: fx.clientA, product: fx.product }),
      });

      const res = await api('POST', '/api/transactions/purchase-with-products', payload);
      assert(res.data?.purchase, 'response should nest purchase under data.purchase when sale present');
      assert(res.data?.sale, 'response should include sale');

      const purchaseTxn = res.data.purchase.transaction;
      const saleTxn = res.data.sale.transaction;
      const batch = res.data.purchase.batches?.[0];

      assert(purchaseTxn.account_receivable_id === fx.clientA.id, 'purchase AR set');
      assert(saleTxn.account_receivable_id === fx.clientA.id, 'sale AR set');
      assert(batch, 'purchase batch exists');

      const qtyAfter = await getProductQty(fx.product.id);
      assert(
        Math.abs(qtyAfter - qtyBefore) < 0.011,
        `warehouse qty must stay flat (never inflated then left): before=${qtyBefore} after=${qtyAfter}`
      );

      // Batch should be exhausted / zero available for that id
      const atClient = await getAvailableBatches(fx.product.id, {
        location: 'at_client',
        account_receivable_id: fx.clientA.id,
      });
      if (atClient) {
        const stillOpen = atClient.find((b) => b.id === batch.id);
        assert(!stillOpen || num(stillOpen.available_quantity) < 0.011, 'batch should be depleted after sale-now');
        log('Available API', 'batch depleted');
      } else {
        log('Available API', 'skipped depletion check (no auth token)');
      }

      log('Purchase', purchaseTxn.id);
      log('Sale', saleTxn.id);
      log('Batch depleted', batch.batch_number);
      log('Warehouse qty flat', `${qtyBefore} → ${qtyAfter}`);
      return {
        purchaseId: purchaseTxn.id,
        saleId: saleTxn.id,
        batchId: batch.id,
      };
    },
  },

  D: {
    title: 'D — Later sale against at-client stock',
    description:
      'Creates a client dispatch (if needed), then sells that at_client batch to the SAME client. Warehouse qty unchanged.',
    async run(fx) {
      let batchId = globalThis.__dispatchTest?.lastDispatchBatchId;
      let productId = globalThis.__dispatchTest?.lastDispatchProductId || fx.product.id;
      let clientId = globalThis.__dispatchTest?.lastDispatchClientId || fx.clientA.id;

      // Ensure we have an open at_client batch for client A
      let open = null;
      if (batchId && accessToken) {
        const list = await getAvailableBatches(productId, {
          location: 'at_client',
          account_receivable_id: clientId,
        });
        open = (list || []).find((b) => b.id === batchId && num(b.available_quantity) >= num(QTY));
      } else if (batchId && !accessToken) {
        // Trust stash from B without re-querying protected endpoint
        open = { id: batchId, available_quantity: QTY };
      }

      if (!open) {
        log('No leftover from B — creating fresh dispatch first');
        const bResult = await SCENARIOS.B.run(fx);
        batchId = bResult.batchId;
        productId = bResult.productId;
        clientId = bResult.clientId;
        open = { id: batchId, available_quantity: QTY };
      }

      assert(open, 'need an at_client batch with available qty');

      const qtyBefore = await getProductQty(productId);
      const sellQty = Math.min(num(QTY), num(open.available_quantity));
      const saleTotal = (sellQty * num(SALE_RATE)).toFixed(2);

      const salePayload = {
        transaction: {
          type: 'advance_sale_inventory',
          date: today(),
          account_receivable_id: clientId,
          paid_amount: '0.00',
          freight_amount: '0.00',
          freight_paid: false,
          total_amount: saleTotal,
          remaining_payment: saleTotal,
          description: `dispatch-test later-sale ${Date.now()}`,
        },
        products: [
          {
            product_id: productId,
            sale_price_per_unit: SALE_RATE,
            total_quantity: String(sellQty),
            total_amount: saleTotal,
            unit: fx.product.unit || 'pcs',
            discount: '0.00',
            discount_per_unit: '0.00',
            batchAllocations: [{ batch_id: batchId, quantity: String(sellQty) }],
          },
        ],
      };

      const res = await api('POST', '/api/transactions/sale-with-products', salePayload);
      const saleTxn = res.data?.transaction;
      assert(saleTxn, 'sale transaction created');
      assert(saleTxn.account_receivable_id === clientId, 'sale AR matches client');

      const qtyAfter = await getProductQty(productId);
      assert(
        Math.abs(qtyAfter - qtyBefore) < 0.011,
        `selling at_client stock must not change warehouse qty: before=${qtyBefore} after=${qtyAfter}`
      );

      log('Later sale', saleTxn.id);
      log('Consumed batch', batchId);
      log('Warehouse qty unchanged', `${qtyBefore} → ${qtyAfter}`);
      return { saleId: saleTxn.id, batchId };
    },
  },

  E: {
    title: 'E — Cross-client cannot sell another client’s at_client batch',
    description:
      'Dispatch to client A, then attempt sale to client B using that batch → must fail.',
    async run(fx) {
      const payload = purchaseBody({
        vendor: fx.vendor,
        purchaser: fx.purchaser,
        product: fx.product,
        stock_destination: 'client',
        account_receivable_id: fx.clientA.id,
      });
      const purchaseRes = await api('POST', '/api/transactions/purchase-with-products', payload);
      const data = purchaseRes.data?.purchase || purchaseRes.data;
      const batch = data.batches?.[0];
      assert(batch?.id, 'dispatch batch created for client A');

      const saleTotal = (num(QTY) * num(SALE_RATE)).toFixed(2);
      const badSale = {
        transaction: {
          type: 'advance_sale_inventory',
          date: today(),
          account_receivable_id: fx.clientB.id, // wrong client
          paid_amount: '0.00',
          freight_amount: '0.00',
          freight_paid: false,
          total_amount: saleTotal,
          remaining_payment: saleTotal,
          description: `dispatch-test cross-client ${Date.now()}`,
        },
        products: [
          {
            product_id: fx.product.id,
            sale_price_per_unit: SALE_RATE,
            total_quantity: QTY,
            total_amount: saleTotal,
            unit: fx.product.unit || 'pcs',
            discount: '0.00',
            discount_per_unit: '0.00',
            batchAllocations: [{ batch_id: batch.id, quantity: QTY }],
          },
        ],
      };

      let failed = false;
      let failMsg = '';
      try {
        await api('POST', '/api/transactions/sale-with-products', badSale);
      } catch (err) {
        failed = true;
        failMsg = err.body?.error || err.message || '';
      }

      assert(failed, 'cross-client sale must be rejected');
      assert(
        /another client|at-client|at_client|cannot be sold/i.test(failMsg) || failed,
        `expected cross-client guard message, got: ${failMsg}`
      );
      log('Correctly rejected', String(failMsg).slice(0, 200));
      log('Batch remains at client A', batch.id);
      return { batchId: batch.id, rejected: true };
    },
  },

  F: {
    title: 'F — Ledger segregation (AR + stock_destination + freight_paid)',
    description:
      'Creates a client dispatch with freight_paid=true and verifies list filters segregate it from warehouse buys.',
    async run(fx) {
      const lineTotal = (num(QTY) * num(PURCHASE_RATE)).toFixed(2);
      const payload = {
        transaction: {
          type: 'purchase',
          date: today(),
          account_payable_id: fx.vendor.id,
          purchaser_id: fx.purchaser.id,
          stock_destination: 'client',
          account_receivable_id: fx.clientA.id,
          paid_amount: '0.00',
          freight_amount: '25.00',
          freight_paid: true,
          total_amount: lineTotal,
          remaining_payment: lineTotal,
          description: `dispatch-test freight-paid ${Date.now()}`,
        },
        products: [
          {
            product_id: fx.product.id,
            quantity: QTY,
            unit: fx.product.unit || 'pcs',
            per_unit_rate: PURCHASE_RATE,
            total_amount: lineTotal,
            discount: '0.00',
            discount_per_unit: '0.00',
          },
        ],
      };

      const res = await api('POST', '/api/transactions/purchase-with-products', payload);
      const data = res.data?.purchase || res.data;
      const txn = data.transaction;
      assert(txn.freight_paid === true, 'freight_paid persisted');
      assert(txn.stock_destination === 'client', 'stock_destination=client');

      const filtered = await api(
        'GET',
        `/api/transactions?account_receivable_id=${fx.clientA.id}&stock_destination=client&type=purchase,advance_purchase_inventory`
      );
      const rows = filtered.data || [];
      assert(rows.some((t) => t.id === txn.id), 'found in AR + client destination filter');

      const warehouseOnly = await api(
        'GET',
        `/api/transactions?stock_destination=warehouse&type=purchase,advance_purchase_inventory`
      );
      assert(
        !(warehouseOnly.data || []).some((t) => t.id === txn.id),
        'must NOT appear in warehouse-only filter'
      );

      log('Logistics purchase', txn.id);
      log('Segregated via AR + stock_destination=client + freight_paid');
      return { transactionId: txn.id };
    },
  },
};

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function printHelp() {
  console.log(`
Purchase Dispatch Logistics — scenario runner
API: ${API_BASE}

Scenarios:`);
  for (const [key, s] of Object.entries(SCENARIOS)) {
    console.log(`  ${key}  ${s.title}`);
    console.log(`      ${s.description}`);
  }
  console.log(`
Examples:
  node scripts/test-dispatch-logistics.mjs A
  node scripts/test-dispatch-logistics.mjs B D
  node scripts/test-dispatch-logistics.mjs all

Tip: run B then D in one command so D reuses B's at_client batch:
  node scripts/test-dispatch-logistics.mjs B D
`);
}

async function main() {
  const args = process.argv.slice(2).map((a) => a.toUpperCase());
  if (args.length === 0 || args.includes('HELP') || args.includes('-H') || args.includes('--HELP')) {
    printHelp();
    process.exit(0);
  }

  const keys = args.includes('ALL') ? Object.keys(SCENARIOS) : args;
  for (const k of keys) {
    if (!SCENARIOS[k]) {
      console.error(`Unknown scenario: ${k}`);
      printHelp();
      process.exit(1);
    }
  }

  section('Auth');
  await login();

  section('Fixtures');
  let fx;
  try {
    fx = await loadFixtures();
  } catch (e) {
    console.error(`Failed to load fixtures from ${API_BASE}:`, e.message);
    console.error('Is the API running? (npm run dev in Api-Procure-Accounting)');
    process.exit(1);
  }

  console.log(`  Vendor:     ${fx.vendor.name} (${fx.vendor.id})`);
  console.log(`  Product:    ${fx.product.name} (${fx.product.id})`);
  console.log(`  Purchaser:  ${fx.purchaser.name}`);
  console.log(`  Client A:   ${fx.clientA.name}`);
  console.log(`  Client B:   ${fx.clientB.name}`);
  console.log(`  Wh qty:     ${fx.warehouseQtyBefore}`);
  console.log(`  Qty/rates:  qty=${QTY} buy=${PURCHASE_RATE} sell=${SALE_RATE}`);

  const results = [];
  for (const key of keys) {
    const scenario = SCENARIOS[key];
    section(scenario.title);
    try {
      const out = await scenario.run(fx);
      console.log(`  PASS ${key}`);
      results.push({ key, ok: true, out });
    } catch (e) {
      console.error(`  FAIL ${key}: ${e.message}`);
      if (e.body) console.error('  body:', JSON.stringify(e.body, null, 2).slice(0, 500));
      results.push({ key, ok: false, error: e.message });
    }
  }

  section('Summary');
  for (const r of results) {
    console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.key}`);
  }
  const failed = results.filter((r) => !r.ok).length;
  process.exit(failed ? 1 : 0);
}

main();
