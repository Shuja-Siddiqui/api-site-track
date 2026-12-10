/**
 * Smoke-test: login as admin → POST /api/v1/site/ (same shape as FE) →
 * assert construction_sites.account_receivable_id + AR row exist.
 */
import 'dotenv/config';
import { Pool } from 'pg';

const API = process.env.API_BASE || 'http://127.0.0.1:5000';
const EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@gmail.com';
const PASSWORD = process.env.SEED_PASSWORD || '12345678';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function api(method, path, { token, body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, json };
}

async function main() {
  console.log('1) Login…');
  const login = await api('POST', '/api/auth/login', {
    body: { identifier: EMAIL, password: PASSWORD },
  });
  if (login.status !== 200) {
    console.error('Login failed', login);
    process.exit(1);
  }
  const token =
    login.json?.data?.accessToken ||
    login.json?.data?.token ||
    login.json?.accessToken;
  if (!token) {
    console.error('No access token in login response', login.json);
    process.exit(1);
  }
  console.log('   OK');

  // Optional: pick supervisor UUID if present (FE assignee shape)
  const sup = await pool.query(
    `SELECT id FROM users WHERE role = 'supervisor' AND status = 'active' LIMIT 1`,
  );
  const supervisorId = sup.rows[0]?.id || null;

  const stamp = Date.now();
  const payload = {
    name: `AR Smoke Site ${stamp}`,
    address: 'Test Address, Block A',
    client_name: `AR Client ${stamp}`,
    city: 'Lahore',
    province: 'Punjab',
    plot_size: '5 Marla',
    covered_area: '2000',
    location_url: '',
    marketing_person_name: 'Test Marketer',
    marketing_person_phone: '03001234567',
    start_date: '2026-04-01',
    end_date: '2027-04-01',
    status: 'data uploading',
    supervisors: supervisorId
      ? [{ status: 'active', ids: supervisorId }]
      : [{ status: 'active', ids: '' }],
    seniorEngineers: [{ status: 'active', ids: '' }],
  };

  console.log('2) Create site (FE-shaped payload)…');
  const create = await api('POST', '/api/v1/site/', { token, body: payload });
  console.log('   HTTP', create.status);
  console.log('   message:', create.json?.message);
  if (create.status !== 201) {
    console.error('Create failed:', JSON.stringify(create.json, null, 2));
    process.exit(1);
  }

  // API shape: { data: { site, seededStages, groupId }, status, message }
  const site = create.json?.data?.site || create.json?.data;
  const siteId = site?.id;
  const arFromResponse = site?.accountReceivableId || site?.account_receivable_id;
  console.log('   site id:', siteId);
  console.log('   AR id (response):', arFromResponse || '(missing on response)');
  console.log(
    '   seeded stages:',
    create.json?.data?.seededStages || site?.seededStages,
  );
  if (!siteId) {
    console.error('FAIL: no site id in response', JSON.stringify(create.json, null, 2));
    process.exit(1);
  }
  if (!arFromResponse) {
    console.error('FAIL: response site missing accountReceivableId');
    process.exit(1);
  }

  console.log('3) Verify DB link…');
  const dbSite = await pool.query(
    `SELECT id, name, account_receivable_id, plot_size, current_stage
     FROM construction_sites WHERE id = $1`,
    [siteId],
  );
  if (!dbSite.rows.length) {
    console.error('Site row missing in DB');
    process.exit(1);
  }
  const arId = dbSite.rows[0].account_receivable_id;
  console.log('   construction_sites.account_receivable_id:', arId);
  if (!arId) {
    console.error('FAIL: site has no account_receivable_id');
    process.exit(1);
  }

  const ar = await pool.query(
    `SELECT id, ar_id, name, city, status, balance
     FROM account_receivables WHERE id = $1`,
    [arId],
  );
  if (!ar.rows.length) {
    console.error('FAIL: AR row not found for', arId);
    process.exit(1);
  }
  console.log('   AR row:', ar.rows[0]);

  const stages = await pool.query(
    `SELECT COUNT(*)::int AS n FROM stage_materials WHERE site_id = $1`,
    [siteId],
  );
  console.log('   site stage_materials:', stages.rows[0].n);

  console.log('\nPASS: site create + AR link working');
  await pool.end();
}

main().catch(async (e) => {
  console.error(e);
  try {
    await pool.end();
  } catch {
    /* ignore */
  }
  process.exit(1);
});
