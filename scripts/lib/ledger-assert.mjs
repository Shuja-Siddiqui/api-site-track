/**
 * Mirror of Procure-Accounting AR/AP ledger debit/credit + freight sub-rows.
 * Used by sale-return / purchase-return matrix tests so TB-pass cannot hide
 * ledger ↔ master divergence or missing ledger rows.
 */

const EPS = 0.05;

function n(v) {
  return parseFloat(String(v ?? '0')) || 0;
}

function near(a, b, label) {
  if (Math.abs(n(a) - n(b)) > EPS) {
    throw new Error(`${label}: expected ${n(b).toFixed(2)} got ${n(a).toFixed(2)}`);
  }
}

function sortTx(a, b) {
  const da = a.date ? new Date(a.date).getTime() : 0;
  const db = b.date ? new Date(b.date).getTime() : 0;
  if (da !== db) return da - db;
  const ca = a.created_at ? new Date(a.created_at).getTime() : 0;
  const cb = b.created_at ? new Date(b.created_at).getTime() : 0;
  return ca - cb;
}

/** Same encoding as frontend freight-payer.ts */
function decodeFreightPayer(tx) {
  const amount = n(tx.freight_amount);
  if (amount <= 0) return null;
  if (tx.freight_paid !== true) return 'vendor';
  if (tx.freight_source_account_id) return 'company';
  return 'client';
}

const AP_SIDE_TYPES = new Set([
  'purchase',
  'Purchase',
  'PURCHASE',
  'advance_purchase_inventory',
  'purchase_return',
  'dispatch_purchase',
  'dispatch_purchase_return',
  'payable_advance',
  'advance_purchase_payment',
  'pay_able',
  'receive_able_vendor',
]);

function isDispatchFreightSettlementType(type) {
  return (
    type === 'dispatch_outbound_freight_settlement' ||
    type === 'dispatch_return_freight_settlement' ||
    type === 'dispatch_freight_settlement'
  );
}

function isArLedgerTransaction(tx) {
  if (!tx?.type) return false;
  return !AP_SIDE_TYPES.has(tx.type);
}

function pickAmount(desc, key) {
  const m = String(desc || '').match(new RegExp(`${key}\\s+([\\d.]+)`, 'i'));
  return m ? parseFloat(m[1]) || 0 : 0;
}

function getSettlementClientShare(tx) {
  const client = pickAmount(tx.description, 'client');
  if (client > 0) return client;
  if (isDispatchFreightSettlementType(tx.type)) return n(tx.remaining_payment);
  return 0;
}

function isOutboundResidualOnlyNoClear(tx) {
  const d = tx.description || '';
  return (
    /residual AP only \(client paid original/i.test(d) ||
    /residual only \(client paid original; no clear\)/i.test(d)
  );
}

function isOutboundCompanyPaidResidualAp(tx) {
  return /cleared AR only \(company paid original; residual AP/i.test(
    tx.description || ''
  );
}

function isOutboundApResidualOnly(tx) {
  return isOutboundResidualOnlyNoClear(tx) || isOutboundCompanyPaidResidualAp(tx);
}

/** Mirrors dispatch-freight-settlement-ledger.getDispatchFreightSettlementArDebitCredit */
function getDispatchFreightSettlementArDebitCredit(tx) {
  if (!isDispatchFreightSettlementType(tx.type)) return null;

  if (tx.type === 'dispatch_outbound_freight_settlement') {
    // Case 3 + company bank/AP: AR credit left is vendor share only
    if (
      isOutboundResidualOnlyNoClear(tx) &&
      (tx.freight_paid === true ||
        /company on vendor bill/i.test(tx.description || ''))
    ) {
      const client = getSettlementClientShare(tx);
      const vendor = pickAmount(tx.description, 'vendor');
      return { debit: client, credit: client + vendor };
    }
    // Case 2 + company on vendor bill: keep company slice on AR
    if (
      isOutboundCompanyPaidResidualAp(tx) &&
      /company on vendor bill/i.test(tx.description || '')
    ) {
      const client = getSettlementClientShare(tx);
      const vendor = pickAmount(tx.description, 'vendor');
      return { debit: client, credit: client + vendor };
    }
    return {
      debit: getSettlementClientShare(tx),
      credit: n(tx.total_amount),
    };
  }

  if (tx.type === 'dispatch_return_freight_settlement') {
    return { debit: getSettlementClientShare(tx), credit: 0 };
  }

  const client = pickAmount(tx.description, 'client');
  const total = pickAmount(tx.description, 'total');
  if (/^Outbound freight settlement/i.test(tx.description || '')) {
    return { debit: client, credit: total };
  }
  return { debit: client > 0 ? client : 0, credit: 0 };
}

/** Mirrors ar-ledger-opening-balance.getArLedgerDebitCredit */
function getArLedgerDebitCredit(tx) {
  const settlement = getDispatchFreightSettlementArDebitCredit(tx);
  if (settlement) return settlement;

  let debit = 0;
  let credit = 0;
  const type = tx.type;

  if (
    type === 'sale' ||
    type === 'Sale' ||
    type === 'SALE' ||
    type === 'receivable_advance' ||
    type === 'advance_sale_inventory' ||
    type === 'advance_sale_payment' ||
    type === 'dispatch_sale'
  ) {
    const invoiceTotal = n(tx.total_amount);
    const paid = n(tx.paid_amount);
    if (type === 'advance_sale_payment') {
      debit = 0;
      credit = paid;
    } else {
      debit = invoiceTotal;
      credit = paid;
    }
  } else if (type === 'receive_able' || type === 'advance_account_receivable_payment') {
    credit = n(tx.paid_amount);
    debit = 0;
  } else if (type === 'pay_able_client') {
    debit = n(tx.paid_amount);
    credit = 0;
  } else if (type === 'sale_return' || type === 'dispatch_sale_return') {
    debit = -n(tx.total_amount);
    credit = -n(tx.paid_amount);
  } else {
    const amt = n(tx.total_amount);
    if (amt > 0) debit = amt;
    else if (amt < 0) credit = Math.abs(amt);
  }
  return { debit, credit };
}

/** Mirrors ar-ledger-opening-balance.getArFreightDebitCredit (exact UI rules). */
function getArFreightDebitCredit(tx) {
  if (!isArLedgerTransaction(tx)) return null;
  if (isDispatchFreightSettlementType(tx.type)) return null;
  // Sale-return freight is logistics (cash / P/L) — not billed on AR.
  if (tx.type === 'sale_return' || tx.type === 'dispatch_sale_return') return null;

  const freightAmount = n(tx.freight_amount);
  if (freightAmount <= 0) return null;
  const payer = decodeFreightPayer(tx);
  if (!payer) return null;

  if (payer === 'client') {
    return {
      freightAmount,
      freightDebit: freightAmount,
      freightCredit: freightAmount,
      freightLabel: `Freight Paid by client (${freightAmount.toFixed(2)})`,
    };
  }
  if (payer === 'company') {
    return {
      freightAmount,
      freightDebit: freightAmount,
      freightCredit: 0,
      freightLabel: `Freight (company paid — due from client) (${freightAmount.toFixed(2)})`,
    };
  }
  return {
    freightAmount,
    freightDebit: freightAmount,
    freightCredit: 0,
    freightLabel: `Freight Remaining (${freightAmount.toFixed(2)})`,
  };
}

/** Mirrors dispatch-freight-settlement-ledger.getDispatchFreightSettlementApDebitCredit */
function getDispatchFreightSettlementApDebitCredit(tx) {
  if (!isDispatchFreightSettlementType(tx.type)) return null;

  const company = pickAmount(tx.description, 'company');
  const companyOnBill = tx.freight_paid === true ? 0 : company;
  const vendor = pickAmount(tx.description, 'vendor');
  const client = getSettlementClientShare(tx);

  if (tx.type === 'dispatch_outbound_freight_settlement') {
    if (isOutboundApResidualOnly(tx)) {
      const noOutboundCompanyCash =
        /no outbound company cash|company expense recognized;\s*no outbound cash/i.test(
          tx.description || ''
        );
      return {
        debit: vendor > 0 ? vendor : 0,
        credit: noOutboundCompanyCash ? 0 : companyOnBill,
      };
    }
    return {
      debit: n(tx.total_amount),
      credit: companyOnBill + client,
    };
  }

  if (tx.type === 'dispatch_return_freight_settlement') {
    return { debit: vendor > 0 ? vendor : 0, credit: companyOnBill };
  }

  if (/^Outbound freight settlement/i.test(tx.description || '')) {
    return { debit: pickAmount(tx.description, 'total'), credit: companyOnBill };
  }
  return { debit: vendor > 0 ? vendor : 0, credit: companyOnBill };
}

/** Mirrors account-payable-ledger main-row rules. */
function getApLedgerDebitCredit(tx) {
  const settlement = getDispatchFreightSettlementApDebitCredit(tx);
  if (settlement) return settlement;

  const type = tx.type;
  if (
    type === 'purchase' ||
    type === 'Purchase' ||
    type === 'PURCHASE' ||
    type === 'payable_advance' ||
    type === 'advance_purchase_inventory' ||
    type === 'dispatch_purchase'
  ) {
    return { debit: n(tx.paid_amount), credit: n(tx.total_amount) };
  }
  if (type === 'advance_purchase_payment' || type === 'pay_able') {
    return { debit: n(tx.paid_amount), credit: 0 };
  }
  if (type === 'receive_able_vendor') {
    return { debit: -n(tx.paid_amount), credit: 0 };
  }
  if (type === 'purchase_return' || type === 'dispatch_purchase_return') {
    return { debit: -n(tx.paid_amount), credit: -n(tx.total_amount) };
  }
  const amt = n(tx.total_amount);
  if (amt > 0) return { debit: 0, credit: amt };
  if (amt < 0) return { debit: Math.abs(amt), credit: 0 };
  return { debit: 0, credit: 0 };
}

/** Mirrors account-payable-ledger freight sub-row (exact UI rules). */
function getApFreightDebitCredit(tx) {
  if (isDispatchFreightSettlementType(tx.type)) return null;
  const freightAmount = n(tx.freight_amount);
  if (freightAmount <= 0) return null;
  const payer = decodeFreightPayer(tx);
  if (!payer) return null;
  return {
    freightAmount,
    freightDebit: payer === 'company' ? freightAmount : 0,
    freightCredit: payer === 'client' ? 0 : freightAmount,
    freightLabel:
      payer === 'company'
        ? `Freight Paid (${freightAmount.toFixed(2)})`
        : payer === 'client'
          ? `Freight (${freightAmount.toFixed(2)}) — client paid (not on AP)`
          : `Freight Remaining (${freightAmount.toFixed(2)})`,
  };
}

/** Walk AR ledger like the UI. opening = initial_balance. */
export function walkArLedger(transactions, initialBalance = 0) {
  const txs = [...(transactions || [])]
    .filter(isArLedgerTransaction)
    .sort(sortTx);

  let running = n(initialBalance);
  const rows = [];

  for (const tx of txs) {
    const { debit, credit } = getArLedgerDebitCredit(tx);
    if (isDispatchFreightSettlementType(tx.type) && debit === 0 && credit === 0) {
      continue;
    }
    if (!Number.isFinite(debit) || !Number.isFinite(credit)) {
      throw new Error(`AR ledger NaN on ${tx.type} ${tx.id}`);
    }
    running = running + debit - credit;
    rows.push({
      id: tx.id,
      type: tx.type,
      kind: 'main',
      debit,
      credit,
      balance: running,
      description: tx.description || '',
    });

    const freight = getArFreightDebitCredit(tx);
    if (freight) {
      running = running + freight.freightDebit - freight.freightCredit;
      rows.push({
        id: `${tx.id}-freight`,
        type: tx.type,
        kind: 'freight',
        debit: freight.freightDebit,
        credit: freight.freightCredit,
        balance: running,
        description: freight.freightLabel,
      });
    }
  }

  return { rows, closing: running, count: rows.length };
}

/** Walk AP ledger like the UI (balance += credit − debit). */
export function walkApLedger(transactions, initialBalance = 0) {
  const txs = [...(transactions || [])].sort(sortTx);
  let running = n(initialBalance);
  const rows = [];

  for (const tx of txs) {
    const { debit, credit } = getApLedgerDebitCredit(tx);
    if (isDispatchFreightSettlementType(tx.type) && debit === 0 && credit === 0) {
      continue;
    }
    if (!Number.isFinite(debit) || !Number.isFinite(credit)) {
      throw new Error(`AP ledger NaN on ${tx.type} ${tx.id}`);
    }
    running = running + credit - debit;
    rows.push({
      id: tx.id,
      type: tx.type,
      kind: 'main',
      debit,
      credit,
      balance: running,
      description: tx.description || '',
    });

    const freight = getApFreightDebitCredit(tx);
    if (freight) {
      running = running + freight.freightCredit - freight.freightDebit;
      rows.push({
        id: `${tx.id}-freight`,
        type: tx.type,
        kind: 'freight',
        debit: freight.freightDebit,
        credit: freight.freightCredit,
        balance: running,
        description: freight.freightLabel,
      });
    }
  }

  return { rows, closing: running, count: rows.length };
}

/**
 * Assert AR ledger: required types, goods sale↔return mirror, closing == master,
 * and closing == expected (when provided).
 */
export function assertArLedger(opts) {
  const {
    label,
    transactions,
    masterBalance,
    initialBalance = 0,
    expectedClosing,
    requireTypes = [],
  } = opts;

  const { rows, closing } = walkArLedger(transactions, initialBalance);

  for (const t of requireTypes) {
    if (!rows.some((r) => r.kind === 'main' && r.type === t)) {
      throw new Error(`${label}: AR ledger missing type ${t}`);
    }
  }

  near(closing, masterBalance, `${label}: AR ledger closing vs master`);
  if (expectedClosing != null) {
    near(masterBalance, expectedClosing, `${label}: AR master vs expected`);
    near(closing, expectedClosing, `${label}: AR ledger closing vs expected`);
  }

  const saleMain = rows.filter(
    (r) =>
      r.kind === 'main' &&
      (r.type === 'sale' ||
        r.type === 'advance_sale_inventory' ||
        r.type === 'dispatch_sale')
  );
  const retMain = rows.filter(
    (r) =>
      r.kind === 'main' &&
      (r.type === 'sale_return' || r.type === 'dispatch_sale_return')
  );
  if (saleMain.length && retMain.length) {
    const saleGoods = saleMain.reduce((s, r) => s + r.debit, 0);
    const retGoods = retMain.reduce((s, r) => s + Math.abs(r.debit), 0);
    near(retGoods, saleGoods, `${label}: sale_return goods mirrors sale`);
  }

  return { rows, closing };
}

/**
 * Assert AP ledger: required types, goods purchase↔return mirror, closing == master,
 * and closing == expected (when provided).
 */
export function assertApLedger(opts) {
  const {
    label,
    transactions,
    masterBalance,
    initialBalance = 0,
    expectedClosing,
    requireTypes = [],
  } = opts;

  const { rows, closing } = walkApLedger(transactions, initialBalance);

  for (const t of requireTypes) {
    if (!rows.some((r) => r.kind === 'main' && r.type === t)) {
      throw new Error(`${label}: AP ledger missing type ${t}`);
    }
  }

  near(closing, masterBalance, `${label}: AP ledger closing vs master`);
  if (expectedClosing != null) {
    near(masterBalance, expectedClosing, `${label}: AP master vs expected`);
    near(closing, expectedClosing, `${label}: AP ledger closing vs expected`);
  }

  const purMain = rows.filter(
    (r) =>
      r.kind === 'main' &&
      (r.type === 'purchase' ||
        r.type === 'advance_purchase_inventory' ||
        r.type === 'dispatch_purchase')
  );
  const retMain = rows.filter(
    (r) =>
      r.kind === 'main' &&
      (r.type === 'purchase_return' || r.type === 'dispatch_purchase_return')
  );
  if (purMain.length && retMain.length) {
    const purGoods = purMain.reduce((s, r) => s + r.credit, 0);
    const retGoods = retMain.reduce((s, r) => s + Math.abs(r.credit), 0);
    near(retGoods, purGoods, `${label}: purchase_return goods mirrors purchase`);
  }

  return { rows, closing };
}

export { n, near, EPS, decodeFreightPayer };
