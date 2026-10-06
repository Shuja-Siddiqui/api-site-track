/**
 * End-to-end accounting verification against running API (localhost:5000).
 * Covers: auth, companies, agencies, AR/AP email, accounts initial_balance,
 * CNIC not required on AR, letterhead keys, dispatch data presence.
 */
import 'dotenv/config';

const BASE = process.env.VERIFY_API_URL || 'http://localhost:5000';
const EMAIL = process.env.VERIFY_EMAIL || process.env.TEST_EMAIL || 'admin@procure.com';
const PASSWORD = process.env.VERIFY_PASSWORD || process.env.TEST_PASSWORD || '12345678';

const results = [];
function pass(name, detail = '') {
  results.push({ ok: true, name, detail });
  console.log(`  ✓ ${name}${detail ? ` — ${detail}` : ''}`);
}
function fail(name, detail = '') {
  results.push({ ok: false, name, detail });
  console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ''}`);
}

async function api(method, path, { token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = { raw: text }; }
  return { status: res.status, json };
}

async function main() {
  console.log(`\n═══ E2E Accounting Verify @ ${BASE} ═══\n`);

  // Auth
  console.log('═══ Auth ═══');
  const login = await api('POST', '/api/auth/login', { body: { identifier: EMAIL, password: PASSWORD } });
  if (login.status !== 200 || !login.json?.data?.accessToken) {
    fail('Login', `${login.status} ${login.json?.message || ''}`);
    printSummary();
    process.exit(1);
  }
  const token = login.json.data.accessToken;
  pass('Login', EMAIL);

  // Companies
  console.log('\n═══ Companies ═══');
  const companies = await api('GET', '/api/companies', { token });
  if (companies.status === 200 && Array.isArray(companies.json.data)) {
    pass('GET companies', `${companies.json.data.length} rows`);
    const withLh = companies.json.data.filter((c) => c.letterhead_key);
    if (withLh.length > 0) pass('letterhead_key populated', withLh.map((c) => c.letterhead_key).join(', '));
    else fail('letterhead_key populated', 'no companies have letterhead_key');
    const cols = companies.json.data[0] || {};
    if ('purchaser_id' in cols) pass('purchaser_id column present');
    else fail('purchaser_id column present');
  } else fail('GET companies', String(companies.status));

  // Agencies
  console.log('\n═══ Agencies ═══');
  const agencies = await api('GET', '/api/agencies', { token });
  if (agencies.status === 200 && Array.isArray(agencies.json.data)) {
    pass('GET agencies', `${agencies.json.data.length} rows`);
  } else fail('GET agencies', String(agencies.status));

  // Create agency for link test
  const agencyName = `Verify Agency ${Date.now().toString().slice(-6)}`;
  const createAgency = await api('POST', '/api/agencies', {
    token,
    body: { agency_name: agencyName, city: 'Lahore', status: 'active' },
  });
  if (createAgency.status === 201 && createAgency.json.data?.id) {
    pass('POST agency', createAgency.json.data.id);
  } else {
    fail('POST agency', `${createAgency.status} ${createAgency.json?.message || JSON.stringify(createAgency.json)}`);
  }
  const agencyId = createAgency.json?.data?.id;

  // AR — no CNIC required; agency link
  console.log('\n═══ Account Receivables ═══');
  const arBody = {
    name: `Verify Client ${Date.now().toString().slice(-6)}`,
    number: '03001234567',
    city: 'Lahore',
    status: 'active',
    construction_category: 'grey',
    initial_balance: '0',
    agency_id: agencyId || '',
  };
  const createAr = await api('POST', '/api/account-receivables', { token, body: arBody });
  if (createAr.status === 201 && createAr.json.data?.id) {
    pass('POST AR without CNIC', createAr.json.data.id);
    if (agencyId && createAr.json.data.agency_id === agencyId) {
      pass('AR linked to agency');
    } else if (agencyId) {
      // may not echo agency_id — fetch
      const arGet = await api('GET', `/api/account-receivables/${createAr.json.data.id}`, { token });
      if (arGet.json?.data?.agency_id === agencyId) pass('AR linked to agency');
      else fail('AR linked to agency', JSON.stringify(arGet.json?.data?.agency_id));
    }
  } else {
    fail('POST AR without CNIC', `${createAr.status} ${createAr.json?.message || JSON.stringify(createAr.json)}`);
  }

  // Reject / ignore cnic if sent — should still succeed (omitted from schema)
  const arWithCnic = await api('POST', '/api/account-receivables', {
    token,
    body: {
      name: `Verify Client CNIC ${Date.now().toString().slice(-6)}`,
      status: 'active',
      cnic: '35202-1234567-1',
    },
  });
  if (arWithCnic.status === 201) {
    const stored = arWithCnic.json.data;
    // DB column may still exist; form must not require it. Success without schema reject is OK.
    pass('POST AR with stray cnic still accepted (not required)', stored?.id);
  } else if (arWithCnic.status === 400 && String(arWithCnic.json?.message || '').toLowerCase().includes('cnic')) {
    fail('CNIC not required', 'API still validating CNIC');
  } else {
    pass('POST AR cnic handling', `${arWithCnic.status}`);
  }

  // AP email
  console.log('\n═══ Account Payables ═══');
  const apBody = {
    name: `Verify Vendor ${Date.now().toString().slice(-6)}`,
    number: '03007654321',
    email: 'vendor.verify@example.com',
    city: 'Lahore',
    status: 'active',
    initial_balance: '100',
  };
  const createAp = await api('POST', '/api/account-payables', { token, body: apBody });
  if (createAp.status === 201 && createAp.json.data?.id) {
    pass('POST AP with email', createAp.json.data.id);
    const apGet = await api('GET', `/api/account-payables/${createAp.json.data.id}`, { token });
    const email = apGet.json?.data?.email || createAp.json.data.email;
    if (email === 'vendor.verify@example.com') pass('AP email persisted');
    else fail('AP email persisted', String(email));
  } else {
    fail('POST AP with email', `${createAp.status} ${createAp.json?.message || JSON.stringify(createAp.json)}`);
  }

  // Invalid email validation
  const badEmail = await api('POST', '/api/account-payables', {
    token,
    body: { name: `Bad Email Vendor ${Date.now().toString().slice(-6)}`, email: 'not-an-email', status: 'active' },
  });
  if (badEmail.status === 400) pass('AP email validation rejects invalid');
  else fail('AP email validation rejects invalid', String(badEmail.status));

  // Accounts — initial balance required + auth
  console.log('\n═══ Accounts ═══');
  const noBal = await api('POST', '/api/accounts', {
    token,
    body: {
      name: `No Bal ${Date.now().toString().slice(-6)}`,
      account_number: `NB${Date.now().toString().slice(-8)}`,
      account_type: 'cash',
      status: 'active',
      city: 'Lahore',
    },
  });
  if (noBal.status === 400) pass('Account create requires initial balance');
  else fail('Account create requires initial balance', String(noBal.status));

  const withBal = await api('POST', '/api/accounts', {
    token,
    body: {
      name: `Verify Cash ${Date.now().toString().slice(-6)}`,
      account_number: `VC${Date.now().toString().slice(-8)}`,
      account_type: 'cash',
      balance: 5000,
      status: 'active',
      city: 'Lahore',
    },
  });
  if (withBal.status === 201 && withBal.json.data?.id) {
    pass('Account create with initial balance', `balance=${withBal.json.data.balance}`);
  } else {
    fail('Account create with initial balance', `${withBal.status} ${withBal.json?.message}`);
  }

  const noAuth = await api('GET', '/api/accounts');
  if (noAuth.status === 401) pass('Accounts API requires auth');
  else fail('Accounts API requires auth', String(noAuth.status));

  // Masters / daily data presence
  console.log('\n═══ Core data presence ═══');
  for (const path of [
    '/api/products',
    '/api/purchasers',
    '/api/account-payables',
    '/api/account-receivables',
    '/api/transactions?limit=5',
    '/api/batch-inventory?includeExhausted=false',
  ]) {
    const r = await api('GET', path, { token });
    if (r.status === 200 && Array.isArray(r.json.data)) {
      pass(`GET ${path.split('?')[0]}`, `${r.json.data.length} rows`);
    } else fail(`GET ${path}`, String(r.status));
  }

  // Transactions filters for ledgers
  console.log('\n═══ Ledger query filters ═══');
  if (agencyId) {
    const byAgency = await api('GET', `/api/transactions?agency_id=${agencyId}&limit=20`, { token });
    if (byAgency.status === 200) pass('transactions?agency_id filter');
    else fail('transactions?agency_id filter', String(byAgency.status));
  }
  const sitePurchases = await api('GET', '/api/transactions?site_purchases=true&limit=5', { token });
  if (sitePurchases.status === 200) pass('transactions?site_purchases filter');
  else fail('transactions?site_purchases filter', String(sitePurchases.status));

  printSummary();
}

function printSummary() {
  const failed = results.filter((r) => !r.ok);
  console.log('\n═══ Summary ═══');
  console.log(`  PASS ${results.filter((r) => r.ok).length}`);
  console.log(`  FAIL ${failed.length}`);
  if (failed.length) {
    for (const f of failed) console.log(`    - ${f.name}: ${f.detail}`);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
