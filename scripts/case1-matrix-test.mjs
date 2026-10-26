/**
 * Case 1 matrix: vendor-paid outbound freight on purchase→client + sale.
 *
 * - Happy: purchase + sale only (no return) — in profit; Payables/Receivables cards
 * - Unhappy: full client-dispatch return across outbound × return splits
 *
 * Pricing: unit buy/sell only (not landed). Dispatch sale profit must be
 * goods-only (SELL−BUY)×QTY — freight wash is AP/AR/TB, not in COGS.
 *
 * Asserts: goods PL, settlement PL (return), AP/AR/cash, TB Δ ≈ 0,
 * AP/AR ledgers, and Payables/Receivables ACTUAL vs Freight cards.
 *
 * Usage (API must be running):
 *   CONFIRM_FLUSH=YES npm run case1:matrix
 *   CONFIRM_FLUSH=YES node scripts/case1-matrix-test.mjs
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

const QTY = 3;
const BUY = 100;
const SELL = 105;
const OUT = 3000;
const RET = 1000;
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
  const ok = Math.abs(num(a) - num(b)) <= EPS;
  if (!ok) throw new Error(`${label}: expected ${num(b).toFixed(2)} got ${num(a).toFixed(2)}`);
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
    if (
      !/deadlock|timeout|canceling statement/i.test(msg) ||
      attempt === 4
    ) {
      throw new Error(`flush failed: ${last}`);
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300 * attempt);
  }
  throw new Error(`flush failed: ${last}`);
}

/** Goods-only dispatch PL (unit prices — freight never in COGS). */
function expectGoodsPl() {
  return (SELL - BUY) * QTY;
}

/** Happy (no return): goods + vendor freight on AP/AR. Billed may exceed cost. */
function expectCase1Happy({ freightCost = OUT, freightBilled = OUT } = {}) {
  const goodsP = QTY * BUY;
  const goodsS = QTY * SELL;
  return {
    ap: goodsP + freightCost,
    ar: goodsS + freightBilled,
    cash: CASH0,
    frAp: freightCost,
    frAr: freightBilled,
    apActual: goodsP,
    arActual: goodsS,
    freightIncome: Math.max(0, freightBilled - freightCost),
  };
}

/** Expected post-return state for Case 1 (vendor freight). */
function expectCase1(out, ret) {
  // After purchase+sale+full goods returns (freight still on AP/AR = OUT):
  let ap = OUT;
  let ar = OUT;
  let cash = CASH0;

  const outCoAp = out.company > 0 && out.company_pay === 'ap';
  const outBank = out.company > 0 && out.company_pay === 'bank' ? out.company : 0;
  // Case 1: remittance to vendor = company (if on AP) + client; vendor share absorbed.
  ap = ap + (outCoAp ? out.company : 0) + out.client - OUT;
  ar = ar + out.client - OUT;
  cash -= outBank;

  const retCoAp = ret.company > 0 && ret.company_pay === 'ap';
  const retBankCo = ret.company > 0 && ret.company_pay === 'bank' ? ret.company : 0;
  // Return client/vendor shares = company cash advances
  const retBankCl = ret.client > 0 ? ret.client : 0;
  const retBankVe = ret.vendor > 0 ? ret.vendor : 0;
  ap = ap + (retCoAp ? ret.company : 0) - ret.vendor;
  ar = ar + ret.client;
  cash = cash - retBankCo - retBankCl - retBankVe;

  // Card open freight (raw); UI caps by positive AP/AR.
  const frApRaw =
    (outCoAp ? out.company : 0) + (retCoAp ? ret.company : 0) + out.client;
  const frArRaw = out.client + ret.client;
  const posAp = Math.max(0, ap);
  const posAr = Math.max(0, ar);
  const frAp = Math.min(frApRaw, posAp);
  const frAr = Math.min(frArRaw, posAr);

  return {
    ap,
    ar,
    cash,
    outPl: out.company > 0 ? -out.company : 0,
    retPl: ret.company > 0 ? -ret.company : 0,
    retPaid: retBankCo + retBankCl + retBankVe,
    retRemaining: ret.client,
    frAp,
    frAr,
    apActual: Math.max(0, posAp - frAp),
    arActual: Math.max(0, posAr - frAr),
  };
}

/** Mirrors dashboard Freight (AP) open (purchase bills + settlements). */
function openApFreightFromTxs(txs) {
  const AP_TYPES = new Set([
    'purchase',
    'advance_purchase_inventory',
    'dispatch_purchase',
    'payable_advance',
  ]);
  const vendorIds = new Set();
  for (const tx of txs || []) {
    if (!tx.account_payable_id) continue;
    if (
      AP_TYPES.has(tx.type) ||
      tx.type === 'dispatch_outbound_freight_settlement' ||
      tx.type === 'dispatch_return_freight_settlement'
    ) {
      vendorIds.add(tx.account_payable_id);
    }
  }
  let openFreight = 0;
  for (const apId of vendorIds) {
    let billOpen = 0;
    for (const tx of txs || []) {
      if (tx.account_payable_id !== apId || !AP_TYPES.has(tx.type)) continue;
      const remaining = num(tx.remaining_payment);
      if (remaining <= 0) continue;
      if (tx.freight_paid === true) continue;
      if (tx.freight_remaining != null && String(tx.freight_remaining) !== '') {
        billOpen += Math.max(0, num(tx.freight_remaining));
      } else {
        const freight = num(tx.freight_amount);
        if (freight > 0) billOpen += Math.min(freight, remaining);
      }
    }
    let debitTotal = 0;
    let companyOnBill = 0;
    let openClientRemit = 0;
    for (const tx of txs || []) {
      if (tx.account_payable_id !== apId) continue;
      if (
        tx.type !== 'dispatch_outbound_freight_settlement' &&
        tx.type !== 'dispatch_return_freight_settlement'
      ) {
        continue;
      }
      // Mirror ledger-assert AP settlement debit/credit (debit clears bill freight)
      const company = (() => {
        const m = String(tx.description || '').match(/company\s+([\d.]+)/i);
        return m ? parseFloat(m[1]) || 0 : 0;
      })();
      const vendor = (() => {
        const m = String(tx.description || '').match(/vendor\s+([\d.]+)/i);
        return m ? parseFloat(m[1]) || 0 : 0;
      })();
      const client = num(tx.remaining_payment);
      const companyOnBillShare = tx.freight_paid === true ? 0 : company;
      if (tx.type === 'dispatch_outbound_freight_settlement') {
        const residual = /residual AP only/i.test(tx.description || '');
        if (residual) {
          debitTotal += vendor > 0 ? vendor : 0;
        } else {
          debitTotal += num(tx.total_amount);
        }
        companyOnBill += companyOnBillShare;
        openClientRemit += Math.max(0, client);
      } else {
        debitTotal += vendor > 0 ? vendor : 0;
        companyOnBill += companyOnBillShare;
        openClientRemit += Math.max(0, client);
      }
    }
    openFreight += Math.max(0, billOpen - debitTotal) + companyOnBill + openClientRemit;
  }
  return Math.round(openFreight * 100) / 100;
}

/** Mirrors dashboard Freight (AR) open (sale bills + settlements). */
function openArFreightFromTxs(txs) {
  const AR_TYPES = new Set([
    'sale',
    'advance_sale_inventory',
    'dispatch_sale',
    'receivable_advance',
  ]);
  const clientIds = new Set();
  for (const tx of txs || []) {
    if (!tx.account_receivable_id) continue;
    if (
      AR_TYPES.has(tx.type) ||
      tx.type === 'dispatch_outbound_freight_settlement' ||
      tx.type === 'dispatch_return_freight_settlement'
    ) {
      clientIds.add(tx.account_receivable_id);
    }
  }
  let openFreight = 0;
  for (const arId of clientIds) {
    let billOpen = 0;
    for (const tx of txs || []) {
      if (tx.account_receivable_id !== arId || !AR_TYPES.has(tx.type)) continue;
      const remaining = num(tx.remaining_payment);
      if (remaining <= 0) continue;
      const freight = num(tx.freight_amount);
      if (freight <= 0) continue;
      if (tx.freight_paid === true && !tx.freight_source_account_id) continue;
      if (tx.freight_remaining != null && String(tx.freight_remaining) !== '') {
        billOpen += Math.max(0, num(tx.freight_remaining));
      } else {
        billOpen += Math.min(freight, remaining);
      }
    }
    let creditTotal = 0;
    let openSettlementClient = 0;
    for (const tx of txs || []) {
      if (tx.account_receivable_id !== arId) continue;
      if (
        tx.type !== 'dispatch_outbound_freight_settlement' &&
        tx.type !== 'dispatch_return_freight_settlement'
      ) {
        continue;
      }
      // Outbound Case 1: credit = total_amount; return: credit 0
      if (tx.type === 'dispatch_outbound_freight_settlement') {
        creditTotal += num(tx.total_amount);
      }
      openSettlementClient += Math.max(0, num(tx.remaining_payment));
    }
    openFreight += Math.max(0, billOpen - creditTotal) + openSettlementClient;
  }
  return Math.round(openFreight * 100) / 100;
}

const RETURN_SCENARIOS = [
  {
    name: 'OB vendor-full / RET company-bank',
    out: { company: 0, client: 0, vendor: OUT, company_pay: 'bank' },
    ret: { company: RET, client: 0, vendor: 0, company_pay: 'bank' },
  },
  {
    name: 'OB vendor-full / RET client-advance',
    out: { company: 0, client: 0, vendor: OUT, company_pay: 'bank' },
    ret: { company: 0, client: RET, vendor: 0, company_pay: 'bank' },
  },
  {
    name: 'OB vendor-full / RET vendor',
    out: { company: 0, client: 0, vendor: OUT, company_pay: 'bank' },
    ret: { company: 0, client: 0, vendor: RET, company_pay: 'bank' },
  },
  {
    name: 'OB vendor-full / RET co500+cl500 bank',
    out: { company: 0, client: 0, vendor: OUT, company_pay: 'bank' },
    ret: { company: 500, client: 500, vendor: 0, company_pay: 'bank' },
  },
  {
    name: 'OB vendor-full / RET co500+ve500 bank',
    out: { company: 0, client: 0, vendor: OUT, company_pay: 'bank' },
    ret: { company: 500, client: 0, vendor: 500, company_pay: 'bank' },
  },
  {
    name: 'OB vendor-full / RET co500-AP + cl500 advance',
    out: { company: 0, client: 0, vendor: OUT, company_pay: 'bank' },
    ret: { company: 500, client: 500, vendor: 0, company_pay: 'ap' },
  },
  {
    name: 'OB company-bank-full / RET company-bank',
    out: { company: OUT, client: 0, vendor: 0, company_pay: 'bank' },
    ret: { company: RET, client: 0, vendor: 0, company_pay: 'bank' },
  },
  {
    name: 'OB company-AP-full / RET company-bank',
    out: { company: OUT, client: 0, vendor: 0, company_pay: 'ap' },
    ret: { company: RET, client: 0, vendor: 0, company_pay: 'bank' },
  },
  {
    name: 'OB client-full / RET company-bank',
    out: { company: 0, client: OUT, vendor: 0, company_pay: 'bank' },
    ret: { company: RET, client: 0, vendor: 0, company_pay: 'bank' },
  },
  {
    name: 'OB split 1k/1k/1k / RET co500+cl500',
    out: { company: 1000, client: 1000, vendor: 1000, company_pay: 'bank' },
    ret: { company: 500, client: 500, vendor: 0, company_pay: 'bank' },
  },
  {
    name: 'OB split co1500+cl1500 / RET vendor-full',
    out: { company: 1500, client: 1500, vendor: 0, company_pay: 'bank' },
    ret: { company: 0, client: 0, vendor: RET, company_pay: 'bank' },
  },
  {
    name: 'OB split co1500-AP+ve1500 / RET client-advance',
    out: { company: 1500, client: 0, vendor: 1500, company_pay: 'ap' },
    ret: { company: 0, client: RET, vendor: 0, company_pay: 'bank' },
  },
];

const OUT_COST_OC = 1000;
const OUT_BILL_OC = 2000;

const SCENARIOS = [
  { name: 'Happy purchase+sale (no return)', happy: true },
  {
    name: 'Happy freight overcharge (bill>cost)',
    happy: true,
    overcharge: true,
    freightCost: OUT_COST_OC,
    freightBilled: OUT_BILL_OC,
  },
  ...RETURN_SCENARIOS.map((s) => ({ ...s, happy: false })),
];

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

async function setupCase1Purchase(fx, { freightCost = OUT, freightBilled = OUT } = {}) {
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
    description: `Case1 matrix capital ${CASH0}`,
  });

  const purchaseRes = await api('POST', '/api/transactions/purchase-with-products', {
    transaction: {
      type: 'advance_purchase_inventory',
      date: today(),
      account_payable_id: vendor.id,
      purchaser_id: purchaser.id,
      stock_destination: 'client',
      account_receivable_id: client.id,
      paid_amount: '0.00',
      freight_amount: freightCost.toFixed(2),
      freight_paid: false,
      total_amount: goodsP.toFixed(2),
      remaining_payment: (goodsP + freightCost).toFixed(2),
      description: 'Case 1 matrix purchase',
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
    sale: {
      transaction: {
        type: 'advance_sale_inventory',
        date: today(),
        account_receivable_id: client.id,
        paid_amount: '0.00',
        freight_amount: freightBilled.toFixed(2),
        freight_paid: false,
        total_amount: goodsS.toFixed(2),
        remaining_payment: (goodsS + freightBilled).toFixed(2),
        description: 'Case 1 matrix sale',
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
        },
      ],
    },
  });

  const purchaseTxn =
    purchaseRes.data?.purchase?.transaction || purchaseRes.data?.transaction;
  const saleTxn = purchaseRes.data?.sale?.transaction;
  assert(saleTxn?.id, 'sale created');
  assert(purchaseTxn?.id, 'purchase created');
  assert(
    saleTxn.type === 'dispatch_sale',
    `sale type must be dispatch_sale (got ${saleTxn.type})`
  );
  near(purchaseTxn.freight_amount ?? 0, freightCost, 'purchase freight cost');
  near(saleTxn.freight_amount ?? 0, freightBilled, 'sale freight billed');
  assert(saleTxn.freight_paid !== true, 'sale must bill unpaid freight (Case 1)');
  // Unit-price COGS: must NOT embed outbound freight into purchase_price / PL
  const goodsPl = Number(saleTxn.profit_loss || 0);
  const landedWrong = (SELL - (BUY + freightCost / QTY)) * QTY;
  near(goodsPl, expectGoodsPl(), 'dispatch goods-only PL');
  assert(
    Math.abs(goodsPl - landedWrong) > 1,
    `PL looks landed (${goodsPl}) — expected goods-only ${expectGoodsPl()}`
  );
  return saleTxn;
}

async function postReturn(fx, saleTxn, out, ret) {
  const { client, bank } = fx;
  const goodsP = QTY * BUY;
  const goodsS = QTY * SELL;
  const returnable = await api(
    'GET',
    `/api/transactions/client-dispatch-returnable?account_receivable_id=${client.id}`
  );
  const line =
    (returnable.data?.sold || []).find((l) => l.sale_transaction_id === saleTxn.id) ||
    (returnable.data?.sold || [])[0];
  assert(line?.batch_id, 'sold line / batch');

  const needsOutSrc = out.company > 0 && out.company_pay === 'bank';
  const needsRetSrc =
    (ret.company > 0 && ret.company_pay === 'bank') ||
    ret.client > 0 ||
    ret.vendor > 0;

  return api('POST', '/api/transactions/client-dispatch-return', {
    account_receivable_id: client.id,
    date: today(),
    destination: 'vendor',
    mode_of_payment: 'cash',
    sale_return: {
      source_account_id: bank.id,
      paid_amount: '0.00',
      total_amount: goodsS.toFixed(2),
      returns: [
        {
          batch_id: line.batch_id,
          quantity: QTY.toFixed(2),
          price_per_unit: SELL.toFixed(2),
          total_amount: goodsS.toFixed(2),
          transaction_id: line.sale_transaction_id,
        },
      ],
    },
    purchase_return: {
      destination_account_id: bank.id,
      paid_amount: '0.00',
      total_amount: goodsP.toFixed(2),
      returns: [
        {
          batch_id: line.batch_id,
          quantity: QTY.toFixed(2),
          price_per_unit: BUY.toFixed(2),
          total_amount: goodsP.toFixed(2),
        },
      ],
    },
    outbound_freight: {
      amount: OUT.toFixed(2),
      company: out.company.toFixed(2),
      client: out.client.toFixed(2),
      vendor: out.vendor.toFixed(2),
      company_pay: out.company_pay,
      source_account_id: needsOutSrc ? bank.id : null,
    },
    return_freight: {
      amount: RET.toFixed(2),
      company: ret.company.toFixed(2),
      client: ret.client.toFixed(2),
      vendor: ret.vendor.toFixed(2),
      company_pay: ret.company_pay,
      source_account_id: needsRetSrc ? bank.id : null,
    },
  });
}

async function runScenario(fx, scenario) {
  const { name, happy } = scenario;
  const freightCost = scenario.freightCost ?? OUT;
  const freightBilled = scenario.freightBilled ?? OUT;
  const saleTxn = await setupCase1Purchase(fx, { freightCost, freightBilled });
  near(saleTxn.profit_loss ?? 0, expectGoodsPl(), `${name}: goods PL`);

  let exp;
  if (happy) {
    exp = expectCase1Happy({ freightCost, freightBilled });
  } else {
    exp = expectCase1(scenario.out, scenario.ret);
    const returnRes = await postReturn(fx, saleTxn, scenario.out, scenario.ret);
    const fsOut = returnRes.data?.outbound_settlement;
    const fsRet = returnRes.data?.return_settlement;
    assert(fsOut?.type === 'dispatch_outbound_freight_settlement', `${name}: outbound settlement`);
    assert(fsRet?.type === 'dispatch_return_freight_settlement', `${name}: return settlement`);
    near(fsOut.profit_loss ?? 0, exp.outPl, `${name}: outbound PL`);
    near(fsRet.profit_loss ?? 0, exp.retPl, `${name}: return PL`);
    near(fsRet.paid_amount ?? 0, exp.retPaid, `${name}: return paid_amount (cash out)`);
    near(fsRet.remaining_payment ?? 0, exp.retRemaining, `${name}: return remaining (client AR)`);
  }

  const [apAfter, arAfter, cashAfter, tbRes, apTxRes, arTxRes] = await Promise.all([
    api('GET', `/api/account-payables/${fx.vendor.id}`),
    api('GET', `/api/account-receivables/${fx.client.id}`),
    api('GET', `/api/accounts/${fx.bank.id}`),
    api('GET', '/api/accounts/trial-balance'),
    api(
      'GET',
      `/api/transactions?account_payable_id=${encodeURIComponent(fx.vendor.id)}&limit=500`
    ),
    api(
      'GET',
      `/api/transactions?account_receivable_id=${encodeURIComponent(fx.client.id)}&limit=500`
    ),
  ]);

  const ap = num(apAfter.data?.balance ?? apAfter.balance);
  const ar = num(arAfter.data?.balance ?? arAfter.balance);
  const apInitial = num(apAfter.data?.initial_balance ?? apAfter.initial_balance);
  const arInitial = num(arAfter.data?.initial_balance ?? arAfter.initial_balance);
  const cash = num(cashAfter.data?.balance ?? cashAfter.balance);

  near(ap, exp.ap, `${name}: AP`);
  near(ar, exp.ar, `${name}: AR`);
  near(cash, exp.cash, `${name}: cash`);

  const diff = num(tbRes.data?.difference ?? tbRes.difference);
  if (Math.abs(diff) > EPS) {
    throw new Error(`${name}: TB difference ${diff.toFixed(2)} (want 0)`);
  }

  if (happy && exp.freightIncome > 0.005) {
    const billedIncome = num(
      tbRes.data?.credit?.freightBilledIncome ??
        tbRes.data?.debug?.totalFreightBilledIncome ??
        0
    );
    near(billedIncome, exp.freightIncome, `${name}: TB freight billed income`);
  }

  const apRequire = happy
    ? ['dispatch_purchase']
    : ['dispatch_purchase', 'dispatch_purchase_return'];
  const arRequire = happy
    ? ['dispatch_sale']
    : ['dispatch_sale', 'dispatch_sale_return'];

  const apLedger = assertApLedger({
    label: name,
    transactions: apTxRes.data || [],
    masterBalance: ap,
    initialBalance: apInitial,
    expectedClosing: exp.ap,
    requireTypes: apRequire,
  });

  const arLedger = assertArLedger({
    label: name,
    transactions: arTxRes.data || [],
    masterBalance: ar,
    initialBalance: arInitial,
    expectedClosing: exp.ar,
    requireTypes: arRequire,
  });

  // Payables / Receivables cards (ACTUAL vs Freight) — dedupe by id (settlements on both)
  const txById = new Map();
  for (const tx of [...(apTxRes.data || []), ...(arTxRes.data || [])]) {
    if (tx?.id) txById.set(tx.id, tx);
  }
  const allTx = [...txById.values()];
  const openApRaw = openApFreightFromTxs(allTx);
  const openArRaw = openArFreightFromTxs(allTx);
  const frAp = Math.min(openApRaw, Math.max(0, ap));
  const frAr = Math.min(openArRaw, Math.max(0, ar));
  const apActual = Math.max(0, Math.max(0, ap) - frAp);
  const arActual = Math.max(0, Math.max(0, ar) - frAr);

  near(frAp, exp.frAp, `${name}: Freight (AP)`);
  near(frAr, exp.frAr, `${name}: Freight (AR)`);
  near(apActual, exp.apActual, `${name}: Payables ACTUAL`);
  near(arActual, exp.arActual, `${name}: Receivables ACTUAL`);

  return {
    name,
    happy: !!happy,
    ap,
    ar,
    cash,
    tbDiff: diff,
    apLedger: apLedger.closing,
    arLedger: arLedger.closing,
    frAp,
    frAr,
    apActual,
    arActual,
  };
}

async function main() {
  console.log(`\n═══ Case 1 matrix (happy + return) @ ${API_BASE} ═══\n`);
  console.log(
    `  qty=${QTY} buy=${BUY} sell=${SELL} outbound=${OUT} return=${RET} cash0=${CASH0}`
  );
  console.log(
    `  happy=${SCENARIOS.filter((s) => s.happy).length} return=${SCENARIOS.filter((s) => !s.happy).length} total=${SCENARIOS.length}\n`
  );

  if (process.env.CONFIRM_FLUSH !== 'YES') {
    console.error('Set CONFIRM_FLUSH=YES (script flushes between scenarios).');
    process.exit(1);
  }

  await login();

  const results = [];
  const failures = [];

  const only = process.env.CASE1_ONLY
    ? SCENARIOS.filter((s) => s.name.includes(process.env.CASE1_ONLY))
    : SCENARIOS;
  if (process.env.CASE1_ONLY && !only.length) {
    throw new Error(`CASE1_ONLY=${process.env.CASE1_ONLY} matched 0 scenarios`);
  }

  for (let i = 0; i < only.length; i++) {
    const s = only[i];
    process.stdout.write(`(${i + 1}/${only.length}) ${s.name} ... `);
    try {
      flush();
      await login();
      const fx = await fixtures();
      const row = await runScenario(fx, s);
      console.log(
        `PASS  AP=${row.ap.toFixed(2)} AR=${row.ar.toFixed(2)} ` +
          `FrAP=${row.frAp.toFixed(2)} FrAR=${row.frAr.toFixed(2)} ` +
          `ActAP=${row.apActual.toFixed(2)} ActAR=${row.arActual.toFixed(2)} ` +
          `cash=${row.cash.toFixed(2)} TBΔ=${row.tbDiff.toFixed(2)}` +
          `${row.happy ? ' [happy]' : ''}`
      );
      results.push({ ...row, ok: true });
    } catch (e) {
      console.log(`FAIL`);
      console.log(`    ${e.message || e}`);
      failures.push({ name: s.name, error: e.message || String(e) });
      results.push({ name: s.name, ok: false, error: e.message || String(e) });
    }
  }

  console.log('\n── Summary ──');
  console.log(`  passed: ${results.filter((r) => r.ok).length}/${only.length}`);
  if (failures.length) {
    console.log('  failures:');
    for (const f of failures) console.log(`    - ${f.name}: ${f.error}`);
    console.log('');
    process.exit(1);
  }
  console.log('\n✅ All Case 1 matrix scenarios passed (happy + return).\n');
}

main().catch((e) => {
  console.error('\n❌', e.message || e);
  process.exit(1);
});
