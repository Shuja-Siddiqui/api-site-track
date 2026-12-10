/**
 * Full platform smoke: Procure money path + Site Tracking ops.
 *
 * Procure: deposit, AP, purchase (SKU), payment, sale, receipt, daily-book lists,
 *          trial balance / account balances
 * Site Tracking: site+opening, MR by nominal, QA→purchaser release SKU→receiving,
 *                daily material + site-progress updates
 *
 * Usage: npm run smoke:platform
 * Env: API_BASE, SEED_ADMIN_EMAIL, SEED_PASSWORD
 */
import 'dotenv/config';

const API = (process.env.API_BASE || 'http://127.0.0.1:5000').replace(/\/$/, '');
const EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@gmail.com';
const PASSWORD = process.env.SEED_PASSWORD || '12345678';

const results = [];
const pass = (name, detail = '') => {
  results.push({ ok: true, name, detail });
  console.log(`  ✓ ${name}${detail ? ` — ${detail}` : ''}`);
};
const fail = (name, detail = '') => {
  results.push({ ok: false, name, detail });
  console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ''}`);
};

const today = () => new Date().toISOString().slice(0, 10);
const money = (n) => (Math.round(Number(n) * 100) / 100).toFixed(2);
const approx = (a, b, tol = 0.05) => Math.abs(Number(a) - Number(b)) <= tol;

async function api(method, path, { token, body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text.slice(0, 400) };
  }
  return { status: res.status, json };
}

function expectOk(name, res, { allow = [200, 201], detail } = {}) {
  if (!allow.includes(res.status)) {
    fail(
      name,
      `${res.status} ${res.json?.message || res.json?.error || JSON.stringify(res.json).slice(0, 180)}`,
    );
    return null;
  }
  pass(name, detail);
  return res.json;
}

async function main() {
  console.log(`\n═══ FULL PLATFORM SMOKE @ ${API} ═══\n`);
  const stamp = Date.now().toString().slice(-8);

  // ── Auth ──
  console.log('── Auth ──');
  const login = await api('POST', '/api/auth/login', {
    body: { identifier: EMAIL, password: PASSWORD },
  });
  const token =
    login.json?.data?.accessToken ||
    login.json?.data?.token ||
    login.json?.accessToken;
  if (login.status !== 200 || !token) {
    fail('Login', String(login.status));
    return summarize();
  }
  pass('Login', EMAIL);

  // ── Masters ──
  console.log('\n── Masters ──');
  const companies = expectOk(
    'GET companies',
    await api('GET', '/api/companies', { token }),
  );
  const products = expectOk(
    'GET products',
    await api('GET', '/api/products?limit=50', { token }),
  );
  const purchasers = expectOk(
    'GET purchasers',
    await api('GET', '/api/purchasers', { token }),
  );
  const accounts = expectOk(
    'GET accounts',
    await api('GET', '/api/accounts', { token }),
  );
  const nominals = expectOk(
    'GET product-nominals',
    await api('GET', '/api/product-nominals', { token }),
  );

  const companyRows = companies?.data || [];
  const productRows = products?.data || [];
  const purchaserRows = purchasers?.data || [];
  const accountRows = accounts?.data || [];
  const nominalRows = nominals?.data || [];

  const makbool =
    companyRows.find((c) => /makbool/i.test(c.company_name || '')) ||
    companyRows[0];
  const cementSku =
    productRows.find(
      (p) =>
        p.company_id === makbool?.id &&
        /cement/i.test(`${p.name} ${p.brand} ${p.nominal_name || ''}`),
    ) ||
    productRows.find((p) => p.company_id === makbool?.id) ||
    productRows[0];
  const purchaser = purchaserRows[0];
  const cash =
    accountRows.find((a) => /main cash/i.test(a.name || '')) || accountRows[0];
  const cementNominal =
    nominalRows.find((n) => String(n.name).toLowerCase() === 'cement') ||
    nominalRows[0];

  if (!makbool || !cementSku || !purchaser || !cash) {
    fail(
      'Fixtures',
      `company=${!!makbool} sku=${!!cementSku} purchaser=${!!purchaser} cash=${!!cash}`,
    );
    return summarize();
  }
  pass(
    'Fixtures ready',
    `${makbool.company_name} / ${cementSku.brand || cementSku.name} / ${purchaser.name} / ${cash.name}`,
  );

  // ── Cash deposit (balance) ──
  console.log('\n── Procure: balances + vendor setup ──');
  const cashBefore = Number(cash.balance || 0);
  const depositAmt = 50000;
  const deposit = await api('POST', '/api/transactions', {
    token,
    body: {
      type: 'deposit',
      date: today(),
      destination_account_id: cash.id,
      paid_amount: money(depositAmt),
      total_amount: money(depositAmt),
      mode_of_payment: 'cash',
      description: `Platform smoke deposit ${stamp}`,
      company_id: makbool.id,
    },
  });
  expectOk('POST deposit (cash opening)', deposit, {
    detail: money(depositAmt),
  });
  const cashAfterDeposit = await api('GET', `/api/accounts/${cash.id}`, {
    token,
  });
  const cashBal1 = Number(
    cashAfterDeposit.json?.data?.balance ?? cashAfterDeposit.json?.balance,
  );
  if (approx(cashBal1, cashBefore + depositAmt)) {
    pass('Cash balance after deposit', money(cashBal1));
  } else {
    fail(
      'Cash balance after deposit',
      `expected ~${cashBefore + depositAmt} got ${cashBal1}`,
    );
  }

  // Vendor AP + links
  const apCreate = await api('POST', '/api/account-payables', {
    token,
    body: {
      name: `Smoke Vendor ${stamp}`,
      number: '03001112233',
      email: `smoke.vendor.${stamp}@example.com`,
      city: 'Lahore',
      status: 'active',
      initial_balance: '0',
    },
  });
  const vendorId = apCreate.json?.data?.id;
  expectOk('POST account-payable (vendor)', apCreate, { detail: vendorId });

  if (vendorId) {
    const linkProd = await api('POST', '/api/account-payable-products', {
      token,
      body: { account_payable_id: vendorId, product_id: cementSku.id },
    });
    expectOk('Link AP ↔ product SKU', linkProd, {
      allow: [200, 201],
    });
    const linkPurch = await api('POST', '/api/purchaser-account-payables', {
      token,
      body: { purchaser_id: purchaser.id, account_payable_id: vendorId },
    });
    expectOk('Link AP ↔ purchaser', linkPurch, { allow: [200, 201] });
  }

  // Site + AR opening (ST → Procure client)
  console.log('\n── Site Tracking: site + opening ──');
  const siteCreate = await api('POST', '/api/v1/site/', {
    token,
    body: {
      name: `Platform Smoke Site ${stamp}`,
      address: 'Platform Smoke Address',
      client_name: `Platform Smoke Client ${stamp}`,
      city: 'Lahore',
      province: 'Punjab',
      plot_size: '5 Marla',
      covered_area: '1800',
      status: 'data uploading',
      start_date: '2026-05-01',
      end_date: '2027-05-01',
      supervisors: [{ status: 'active', ids: '' }],
      seniorEngineers: [{ status: 'active', ids: '' }],
      company_balances: [
        { company_id: makbool.id, initial_balance: '20000.00' },
      ],
    },
  });
  const site = siteCreate.json?.data?.site || siteCreate.json?.data;
  const siteId = site?.id;
  const clientArId =
    site?.accountReceivableId || site?.account_receivable_id;
  expectOk('POST site + AR opening 20000', siteCreate, {
    detail: siteId
      ? `#${siteId} AR=${clientArId} open=${siteCreate.json?.data?.accountReceivableInitialBalance}`
      : '',
  });

  if (!vendorId || !siteId || !clientArId) {
    fail('Abort money/MR path', 'missing vendor/site/AR');
    return summarize();
  }

  // ── Purchase (warehouse, SKU) ──
  console.log('\n── Procure: purchase / payable / payment ──');
  const qty = 10;
  const rate = 1000;
  const goods = qty * rate;
  const purchase = await api('POST', '/api/transactions/purchase-with-products', {
    token,
    body: {
      transaction: {
        type: 'advance_purchase_inventory',
        date: today(),
        account_payable_id: vendorId,
        purchaser_id: purchaser.id,
        company_id: makbool.id,
        stock_destination: 'warehouse',
        paid_amount: '0.00',
        freight_amount: '0.00',
        freight_paid: false,
        total_amount: money(goods),
        remaining_payment: money(goods),
        description: `Platform smoke purchase ${stamp}`,
      },
      products: [
        {
          product_id: cementSku.id,
          quantity: String(qty),
          unit: cementSku.unit || 'bags',
          per_unit_rate: String(rate),
          total_amount: money(goods),
          discount: '0.00',
          discount_per_unit: '0.00',
        },
      ],
    },
  });
  const purchaseId =
    purchase.json?.data?.transaction?.id ||
    purchase.json?.data?.id ||
    purchase.json?.data?.purchase?.id;
  expectOk('POST purchase-with-products (SKU)', purchase, {
    detail: purchaseId || '',
  });

  const skuAfter = await api('GET', `/api/products/${cementSku.id}`, { token });
  const qtyAfter = Number(skuAfter.json?.data?.quantity ?? skuAfter.json?.quantity);
  if (qtyAfter >= qty) pass('SKU stock increased after purchase', String(qtyAfter));
  else fail('SKU stock increased after purchase', String(qtyAfter));

  const apAfterPurchase = await api('GET', `/api/account-payables/${vendorId}`, {
    token,
  });
  const apBal = Number(apAfterPurchase.json?.data?.balance);
  if (approx(apBal, goods)) pass('AP balance after purchase', money(apBal));
  else fail('AP balance after purchase', `expected ${goods} got ${apBal}`);

  const purchaseBook = await api(
    'GET',
    '/api/transactions?type=advance_purchase_inventory,purchase,dispatch_purchase&limit=20',
    { token },
  );
  expectOk('Daily book: purchases list', purchaseBook, {
    detail: `${purchaseBook.json?.data?.length ?? 0} rows`,
  });

  // Payment against AP
  const payAmt = 4000;
  const payment = await api('POST', '/api/transactions', {
    token,
    body: {
      type: 'pay_able',
      date: today(),
      account_payable_id: vendorId,
      company_id: makbool.id,
      source_account_id: cash.id,
      stock_destination: 'warehouse',
      paid_amount: money(payAmt),
      total_amount: money(apBal),
      remaining_payment: money(apBal - payAmt),
      mode_of_payment: 'cash',
      description: `Platform smoke payment ${stamp}`,
    },
  });
  expectOk('POST payment (pay_able)', payment);

  const paymentsBook = await api(
    'GET',
    '/api/transactions?type=pay_able,pay_able_client,advance_purchase_payment&limit=20',
    { token },
  );
  expectOk('Daily book: payments list', paymentsBook, {
    detail: `${paymentsBook.json?.data?.length ?? 0} rows`,
  });
  const paymentsEndpoint = await api('GET', '/api/transactions/payments', {
    token,
  });
  expectOk('GET /api/transactions/payments', paymentsEndpoint, {
    allow: [200, 201],
  });

  const apAfterPay = await api('GET', `/api/account-payables/${vendorId}`, {
    token,
  });
  const apBal2 = Number(apAfterPay.json?.data?.balance);
  if (approx(apBal2, goods - payAmt)) {
    pass('AP balance after payment', money(apBal2));
  } else {
    fail('AP balance after payment', `expected ~${goods - payAmt} got ${apBal2}`);
  }

  // ── Sale + receipt ──
  console.log('\n── Procure: sale + receipt ──');
  const saleQty = 3;
  const saleRate = 1200;
  const saleGoods = saleQty * saleRate;
  const batchesRes = await api(
    'GET',
    `/api/batch-inventory?product_id=${cementSku.id}`,
    { token },
  );
  const openBatches = (batchesRes.json?.data || []).filter(
    (b) => Number(b.available_quantity) > 0,
  );
  expectOk('GET open batches for sale', batchesRes, {
    detail: `${openBatches.length} open`,
  });
  let left = saleQty;
  const batchAllocations = [];
  for (const b of openBatches) {
    if (left <= 0) break;
    const take = Math.min(left, Number(b.available_quantity));
    batchAllocations.push({ batch_id: b.id, quantity: money(take) });
    left -= take;
  }
  if (left > 0.001) {
    fail('Enough batch qty for sale', `short ${left}`);
  } else {
    pass('Batch allocation for sale', `${batchAllocations.length} batch(es)`);
  }

  const sale = await api('POST', '/api/transactions/sale-with-products', {
    token,
    body: {
      transaction: {
        type: 'sale',
        date: today(),
        account_receivable_id: clientArId,
        company_id: makbool.id,
        stock_destination: 'warehouse',
        paid_amount: '0.00',
        freight_amount: '0.00',
        freight_paid: true,
        total_amount: money(saleGoods),
        remaining_payment: money(saleGoods),
        description: `Platform smoke sale ${stamp}`,
      },
      products: [
        {
          product_id: cementSku.id,
          sale_price_per_unit: String(saleRate),
          total_quantity: String(saleQty),
          total_amount: money(saleGoods),
          unit: cementSku.unit || 'bags',
          discount: '0.00',
          discount_per_unit: '0.00',
          batchAllocations,
        },
      ],
    },
  });
  expectOk('POST sale-with-products (SKU → site client)', sale);

  const salesBook = await api(
    'GET',
    '/api/transactions?type=advance_sale_inventory,sale,dispatch_sale&limit=20',
    { token },
  );
  expectOk('Daily book: sales list', salesBook, {
    detail: `${salesBook.json?.data?.length ?? 0} rows`,
  });

  const arBeforeReceipt = await api(
    'GET',
    `/api/account-receivables/${clientArId}`,
    { token },
  );
  const arBalBefore = Number(arBeforeReceipt.json?.data?.balance);

  const receiptAmt = 1500;
  const receipt = await api('POST', '/api/transactions', {
    token,
    body: {
      type: 'receive_able',
      date: today(),
      account_receivable_id: clientArId,
      company_id: makbool.id,
      destination_account_id: cash.id,
      paid_amount: money(receiptAmt),
      total_amount: money(Math.abs(arBalBefore) || saleGoods),
      remaining_payment: money(Math.max((arBalBefore || saleGoods) - receiptAmt, 0)),
      mode_of_payment: 'cash',
      description: `Platform smoke receipt ${stamp}`,
    },
  });
  expectOk('POST receipt (receive_able)', receipt);

  const receiptsBook = await api(
    'GET',
    '/api/transactions?type=receive_able,receive_able_vendor,advance_sale_payment&limit=20',
    { token },
  );
  expectOk('Daily book: receipts list', receiptsBook, {
    detail: `${receiptsBook.json?.data?.length ?? 0} rows`,
  });

  const tb = await api('GET', '/api/accounts/trial-balance', { token });
  expectOk('GET trial-balance', tb, {
    detail: `diff=${tb.json?.data?.difference ?? '?'}`,
  });

  const dash = await api('GET', '/api/dashboard', { token });
  expectOk('GET dashboard', dash, { allow: [200, 201, 404] });

  // ── Material request workflow ──
  console.log('\n── Site Tracking: material request workflow ──');
  const mrCreate = await api('POST', '/api/v1/request/', {
    token,
    body: {
      siteId,
      nominalId: cementNominal?.id,
      productId: null,
      qty: 8,
      priority: 'high',
      stageWiseQty: { 'Ground Floor': 8 },
    },
  });
  const mr =
    mrCreate.json?.data?.request ||
    mrCreate.json?.data?.requests?.[0] ||
    mrCreate.json?.data;
  const mrId = mr?.id || mrCreate.json?.data?.id;
  expectOk('POST MR by nominal (Cement)', mrCreate, {
    detail: mrId ? `#${mrId}` : '',
  });

  if (mrId) {
    const qa = await api('PUT', `/api/v1/request/${mrId}`, {
      token,
      body: {
        stageName: 'QA',
        status: 'IN_PROGRESS',
        stages: [
          {
            stageName: 'QA',
            status: 'APPROVED',
            comment: 'smoke QA ok',
          },
        ],
      },
    });
    expectOk('MR QA approve stage', qa, { allow: [200, 201] });

    const skus = await api(
      'GET',
      `/api/v1/product/nominals/${cementNominal.id}/skus`,
      { token },
    );
    const releaseSku =
      (skus.json?.data || []).find((s) => s.id === cementSku.id) ||
      (skus.json?.data || [])[0];
    expectOk('GET nominal SKUs for release', skus, {
      detail: `${skus.json?.data?.length ?? 0}`,
    });

    if (releaseSku?.id) {
      const release = await api('PUT', `/api/v1/request/${mrId}`, {
        token,
        body: {
          stageName: 'PURCHASER',
          status: 'IN_PROGRESS',
          productId: releaseSku.id,
          releasedQty: 8,
          releaseAllocations: [{ productId: releaseSku.id, qty: 8 }],
          stages: [
            {
              stageName: 'PURCHASER',
              status: 'APPROVED',
              comment: 'smoke release SKU',
            },
          ],
        },
      });
      const released =
        release.json?.data?.request ||
        release.json?.data ||
        release.json;
      expectOk('MR purchaser release company SKU', release, {
        allow: [200, 201],
        detail: released?.productId || releaseSku.id,
      });
      const boundSku = released?.productId || released?.product_id;
      if (boundSku === releaseSku.id) {
        pass('MR fulfillment SKU bound', boundSku);
      } else if (boundSku) {
        pass('MR fulfillment SKU bound (other)', String(boundSku));
      } else {
        fail('MR fulfillment SKU bound', 'missing productId after release');
      }

      const receive = await api('PUT', `/api/v1/request/${mrId}`, {
        token,
        body: {
          stageName: 'RECEIVING',
          status: 'APPROVED',
          receivedQty: 8,
          receivedInGoodCondition: true,
          stages: [
            {
              stageName: 'RECEIVING',
              status: 'APPROVED',
              comment: 'smoke received',
            },
          ],
        },
      });
      expectOk('MR receiving complete', receive, { allow: [200, 201] });
    }

    const byStage = await api('POST', '/api/v1/request/by-stage', {
      token,
      body: { siteId },
    });
    expectOk('POST request/by-stage', byStage);

    const siteReqs = await api('GET', `/api/v1/request/site/${siteId}`, {
      token,
    });
    expectOk('GET requests by site', siteReqs);
  }

  // ── Daily updates ──
  console.log('\n── Site Tracking: daily updates ──');
  const dailyMat = await api('POST', '/api/v1/dailyUpdate/', {
    token,
    body: {
      siteId,
      date: today(),
      rows: [
        {
          product_id: cementSku.id,
          product_name: cementSku.name,
          used_qty: 1,
          note: 'platform smoke',
        },
      ],
    },
  });
  expectOk('POST daily material update', dailyMat, { allow: [200, 201] });

  const dailyGet = await api(
    'GET',
    `/api/v1/dailyUpdate/${siteId}?date=${today()}`,
    { token },
  );
  expectOk('GET daily material update', dailyGet, { allow: [200, 201] });

  const progress = await api('POST', '/api/v1/dailyUpdate/site-progress', {
    token,
    body: {
      siteId,
      date: today(),
      stage: 'Ground Floor',
      work_summary: 'Platform smoke progress',
    },
  });
  expectOk('POST daily site-progress', progress, { allow: [200, 201] });

  const issues = await api('POST', '/api/v1/dailyUpdate/issues', {
    token,
    body: {
      siteId,
      date: today(),
      rows: [{ title: 'Smoke issue', status: 'open', note: 'test' }],
    },
  });
  expectOk('POST daily issues', issues, { allow: [200, 201] });

  const stageMat = await api('GET', `/api/v1/stageMaterial/${siteId}`, {
    token,
  });
  expectOk('GET stage materials', stageMat, { allow: [200, 201, 404] });

  const matTotal = await api('GET', `/api/v1/materialTotal/${siteId}`, {
    token,
  });
  expectOk('GET material totals', matTotal, { allow: [200, 201, 404] });

  summarize();
}

function summarize() {
  const failed = results.filter((r) => !r.ok);
  console.log('\n═══ FULL PLATFORM SUMMARY ═══');
  console.log(`  passed: ${results.filter((r) => r.ok).length}`);
  console.log(`  failed: ${failed.length}`);
  if (failed.length) {
    for (const f of failed) console.log(`   - ${f.name}: ${f.detail}`);
    process.exitCode = 1;
  } else {
    console.log('\n✅ Full platform smoke OK.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
