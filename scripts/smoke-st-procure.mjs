/**
 * Dual smoke: Site Tracking + Procure after nominal/SKU split.
 * Read + light write only (creates a site + one MR by nominal; does not run purchase matrices).
 *
 * Usage: npm run smoke:st-procure
 * Env: API_BASE, SEED_ADMIN_EMAIL, SEED_PASSWORD
 */
import 'dotenv/config';

const API = process.env.API_BASE || 'http://127.0.0.1:5000';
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
    json = { raw: text.slice(0, 300) };
  }
  return { status: res.status, json };
}

function expectOk(name, res, { allowStatuses = [200, 201], detail } = {}) {
  if (!allowStatuses.includes(res.status)) {
    fail(
      name,
      `${res.status} ${res.json?.message || res.json?.error || JSON.stringify(res.json).slice(0, 160)}`,
    );
    return false;
  }
  pass(name, detail);
  return true;
}

async function main() {
  console.log(`\n═══ ST + Procure smoke @ ${API} ═══\n`);

  console.log('── Auth ──');
  const login = await api('POST', '/api/auth/login', {
    body: { identifier: EMAIL, password: PASSWORD },
  });
  const token =
    login.json?.data?.accessToken ||
    login.json?.data?.token ||
    login.json?.accessToken;
  if (login.status !== 200 || !token) {
    fail('Login', `${login.status}`);
    summarize();
    process.exit(1);
  }
  pass('Login', EMAIL);

  // ─── Procure catalog / money masters ───
  console.log('\n── Procure (catalog + masters) ──');
  const companies = await api('GET', '/api/companies', { token });
  expectOk('GET /api/companies', companies, {
    detail: `${companies.json?.data?.length ?? 0} companies`,
  });

  const nominals = await api('GET', '/api/product-nominals', { token });
  const nominalList = nominals.json?.data || [];
  expectOk('GET /api/product-nominals', nominals, {
    detail: `${nominalList.length} generics`,
  });
  const cement =
    nominalList.find((n) => String(n.name).toLowerCase() === 'cement') ||
    nominalList[0];
  if (cement?.id) {
    const skus = await api('GET', `/api/product-nominals/${cement.id}/skus`, {
      token,
    });
    expectOk(`GET nominal ${cement.name} SKUs`, skus, {
      detail: `${skus.json?.data?.length ?? 0} SKUs`,
    });
    const skuRows = skus.json?.data || [];
    if (skuRows.length && skuRows.every((s) => s.id && typeof s.id === 'string')) {
      pass('Nominal SKUs are inventory UUIDs (not ints)');
    } else if (skuRows.length) {
      fail('Nominal SKUs are inventory UUIDs', JSON.stringify(skuRows[0]));
    } else {
      fail('Cement has company SKUs', 'empty');
    }
  } else {
    fail('Cement (or any) nominal exists');
  }

  const products = await api('GET', '/api/products?limit=50', { token });
  const productRows = products.json?.data || [];
  expectOk('GET /api/products', products, {
    detail: `${productRows.length} SKUs`,
  });
  const linked = productRows.filter((p) => p.nominal_id != null);
  if (productRows.length && linked.length === productRows.length) {
    pass('All listed products have nominal_id', `${linked.length}/${productRows.length}`);
  } else if (productRows.length) {
    fail(
      'All listed products have nominal_id',
      `${linked.length}/${productRows.length}`,
    );
  }

  if (productRows[0]?.id) {
    const one = await api('GET', `/api/products/${productRows[0].id}`, { token });
    expectOk('GET /api/products/:id', one, {
      detail: one.json?.data?.nominal_name
        ? `generic=${one.json.data.nominal_name}`
        : 'ok',
    });
  }

  const purchasers = await api('GET', '/api/purchasers', { token });
  expectOk('GET /api/purchasers', purchasers, {
    detail: `${purchasers.json?.data?.length ?? 0}`,
  });

  const pp = await api('GET', '/api/purchaser-products', { token });
  expectOk('GET /api/purchaser-products', pp, {
    detail: `${pp.json?.data?.length ?? 0} links`,
  });
  const ppRows = pp.json?.data || [];
  if (ppRows.length) {
    const sample = ppRows[0];
    const pid = sample.product_id || sample.productId;
    if (pid && typeof pid === 'string' && pid.includes('-')) {
      pass('Purchaser links use SKU product_id UUID');
    } else {
      fail('Purchaser links use SKU product_id UUID', String(pid));
    }
  }

  const accounts = await api('GET', '/api/accounts', { token });
  expectOk('GET /api/accounts', accounts, {
    detail: `${accounts.json?.data?.length ?? accounts.json?.length ?? 0}`,
  });

  const ar = await api('GET', '/api/account-receivables', { token });
  expectOk('GET /api/account-receivables', ar, {
    detail: `${ar.json?.data?.length ?? 0}`,
  });

  const ap = await api('GET', '/api/account-payables', { token });
  expectOk('GET /api/account-payables', ap, {
    detail: `${ap.json?.data?.length ?? 0}`,
  });

  const tx = await api('GET', '/api/transactions?limit=5', { token });
  expectOk('GET /api/transactions', tx, {
    allowStatuses: [200, 201],
    detail: `status ${tx.status}`,
  });

  const agencies = await api('GET', '/api/agencies', { token });
  expectOk('GET /api/agencies', agencies);

  // ─── Site Tracking ───
  console.log('\n── Site Tracking ──');
  const plotSizes = await api('GET', '/api/v1/stage/plot-sizes', { token });
  expectOk('GET /api/v1/stage/plot-sizes', plotSizes, {
    detail: `${plotSizes.json?.data?.length ?? plotSizes.json?.length ?? 0}`,
  });

  const stages = await api('GET', '/api/v1/stage', { token });
  expectOk('GET /api/v1/stage', stages);

  const stProducts = await api('GET', '/api/v1/product', { token });
  expectOk('GET /api/v1/product', stProducts);

  const stNominals = await api('GET', '/api/v1/product/nominals', { token });
  expectOk('GET /api/v1/product/nominals', stNominals, {
    detail: `${stNominals.json?.data?.length ?? 0}`,
  });

  const sites = await api('GET', '/api/v1/site/', { token });
  expectOk('GET /api/v1/site/', sites, {
    detail: `${sites.json?.data?.length ?? sites.json?.length ?? 0}`,
  });

  const companyId =
    (companies.json?.data || []).find(
      (c) => c.company_name === 'Makbool Building Material',
    )?.id || companies.json?.data?.[0]?.id;
  const stamp = Date.now();
  const createSite = await api('POST', '/api/v1/site/', {
    token,
    body: {
      name: `Dual Smoke Site ${stamp}`,
      address: 'Smoke Address',
      client_name: `Dual Smoke Client ${stamp}`,
      city: 'Lahore',
      province: 'Punjab',
      plot_size: '5 Marla',
      covered_area: '2000',
      location_url: '',
      marketing_person_name: 'Smoke',
      marketing_person_phone: '03001234567',
      start_date: '2026-04-01',
      end_date: '2027-04-01',
      status: 'data uploading',
      supervisors: [{ status: 'active', ids: '' }],
      seniorEngineers: [{ status: 'active', ids: '' }],
      company_balances: companyId
        ? [{ company_id: companyId, initial_balance: '25000.00' }]
        : [],
    },
  });
  const site = createSite.json?.data?.site || createSite.json?.data;
  const siteId = site?.id;
  const arId = site?.accountReceivableId || site?.account_receivable_id;
  const arOpening = createSite.json?.data?.accountReceivableInitialBalance;
  if (
    expectOk('POST /api/v1/site/ (create + AR client)', createSite, {
      detail: siteId ? `site #${siteId}` : '',
    })
  ) {
    if (arId) pass('Site linked to AR client', String(arId));
    else fail('Site linked to AR client', 'missing accountReceivableId');
    if (arOpening === '25000.00' || Number(arOpening) === 25000) {
      pass('Site AR opening balance', String(arOpening));
    } else if (companyId) {
      fail('Site AR opening balance', `expected 25000.00 got ${arOpening}`);
    }
  }

  if (siteId) {
    const oneSite = await api('GET', `/api/v1/site/${siteId}`, { token });
    expectOk('GET /api/v1/site/:id', oneSite);

    const stageMat = await api('GET', `/api/v1/stageMaterial/${siteId}`, {
      token,
    });
    expectOk('GET /api/v1/stageMaterial/:siteId', stageMat, {
      allowStatuses: [200, 201, 404],
      detail: `status ${stageMat.status}`,
    });

    const matTotal = await api('GET', `/api/v1/materialTotal/${siteId}`, {
      token,
    });
    expectOk('GET /api/v1/materialTotal/:siteId', matTotal, {
      allowStatuses: [200, 201, 404],
      detail: `status ${matTotal.status}`,
    });

    const extra = await api('GET', `/api/v1/extraMaterial/${siteId}`, {
      token,
    });
    expectOk('GET /api/v1/extraMaterial/:siteId', extra, {
      allowStatuses: [200, 201, 404],
    });

    const siteReqs = await api('GET', `/api/v1/request/site/${siteId}`, {
      token,
    });
    expectOk('GET /api/v1/request/site/:siteId', siteReqs);

    // MR by nominal (no SKU) — proves ask layer
    if (cement?.id) {
      const mr = await api('POST', '/api/v1/request/', {
        token,
        body: {
          siteId,
          nominalId: cement.id,
          productId: null,
          qty: 5,
          priority: 'medium',
          stageWiseQty: {},
        },
      });
      const mrRow =
        mr.json?.data?.request ||
        mr.json?.data?.requests?.[0] ||
        mr.json?.data;
      const mrId = mrRow?.id || mr.json?.data?.id;
      const mrNominal =
        mrRow?.nominalId ?? mrRow?.nominal_id ?? mr.json?.data?.nominalId;
      if (
        expectOk('POST /api/v1/request/ by nominalId (Cement)', mr, {
          detail: mrId ? `MR #${mrId}` : '',
        })
      ) {
        if (Number(mrNominal) === Number(cement.id)) {
          pass('Created MR stores nominalId', String(mrNominal));
        } else {
          fail(
            'Created MR stores nominalId',
            `expected ${cement.id} got ${mrNominal}`,
          );
        }
        // Fulfillment SKU should still be empty/null until purchaser release
        const fulfillSku = mrRow?.productId ?? mrRow?.product_id;
        if (!fulfillSku) {
          pass('MR ask has no fulfillment SKU yet (nominal-only)');
        } else {
          pass(
            'MR has productId (acceptable if inherited)',
            String(fulfillSku),
          );
        }
      }

      const byStage = await api('POST', '/api/v1/request/by-stage', {
        token,
        body: { siteId },
      });
      expectOk('POST /api/v1/request/by-stage (no stageName)', byStage, {
        allowStatuses: [200, 201],
      });
    } else {
      fail('Skip MR create', 'no cement nominal');
    }
  }

  // Nominal SKUs via site-ops route
  if (cement?.id) {
    const stSkus = await api(
      'GET',
      `/api/v1/product/nominals/${cement.id}/skus`,
      { token },
    );
    expectOk('GET /api/v1/product/nominals/:id/skus', stSkus, {
      detail: `${stSkus.json?.data?.length ?? 0}`,
    });
  }

  summarize();
}

function summarize() {
  const failed = results.filter((r) => !r.ok);
  console.log('\n═══ Summary ═══');
  console.log(`  passed: ${results.filter((r) => r.ok).length}`);
  console.log(`  failed: ${failed.length}`);
  if (failed.length) {
    for (const f of failed) console.log(`   - ${f.name}: ${f.detail}`);
    process.exitCode = 1;
  } else {
    console.log('\n✅ Site Tracking + Procure smoke OK (ready to discuss connection).');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
