/**
 * Wipe operational / test activity while keeping login users and static masters.
 *
 * Keeps:
 *   users, refresh_tokens,
 *   plot_sizes, stages, stage_items,
 *   companies, product_nominals, products_inventory (rows),
 *   accounts (rows), purchasers, agencies,
 *   purchasers_product_junction, purchaser_account_payable_junction,
 *   account_payable_production_junction,
 *   account_payables (vendor masters), account_receivables (non-site customers)
 *
 * Wipes:
 *   construction sites + stage materials / daily updates / MRs / request stages,
 *   sale/purchase junctions, batches, transactions, invoices,
 *   site-linked AR clients + their company balances,
 *   agreement_data, contractor_data
 *
 * Resets:
 *   product quantities → 0,
 *   AR/AP balances → initial_balance (or 0),
 *   AR company balances → initial_balance,
 *   AP destination balances cleared,
 *   cash/bank account balances → 0
 *
 * Usage: CONFIRM_FLUSH=YES npm run flush:ops
 */
import 'dotenv/config';
import { Pool } from 'pg';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL is not set in .env file');
  process.exit(1);
}

if (process.env.CONFIRM_FLUSH !== 'YES') {
  console.error(
    '❌ Refusing to run. Set CONFIRM_FLUSH=YES to wipe operational data.\n' +
      '   Example: CONFIRM_FLUSH=YES npm run flush:ops',
  );
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function tableExists(client, table) {
  const { rows } = await client.query(
    `SELECT 1 FROM information_schema.tables
     WHERE table_schema = 'public' AND table_name = $1`,
    [table],
  );
  return rows.length > 0;
}

async function countRows(client, table) {
  const { rows } = await client.query(
    `SELECT COUNT(*)::int AS n FROM "${table}"`,
  );
  return rows[0].n;
}

async function truncatePresent(client, tables) {
  const present = [];
  for (const t of tables) {
    if (await tableExists(client, t)) present.push(t);
  }
  if (!present.length) return [];
  const before = {};
  for (const t of present) before[t] = await countRows(client, t);
  await client.query(
    `TRUNCATE TABLE ${present.map((t) => `"${t}"`).join(', ')} RESTART IDENTITY CASCADE`,
  );
  for (const t of present) {
    console.log(`  TRUNCATE ${t}: ${before[t]} row(s)`);
  }
  return present;
}

async function flushOnce(client) {
  await client.query('BEGIN');

  // --- Collect site-linked AR ids before sites go away ---
  let siteArIds = [];
  if (await tableExists(client, 'construction_sites')) {
    const arCol = await client.query(
      `SELECT 1 FROM information_schema.columns
       WHERE table_name = 'construction_sites'
         AND column_name = 'account_receivable_id'`,
    );
    if (arCol.rows.length) {
      const ar = await client.query(
        `SELECT DISTINCT account_receivable_id AS id
         FROM construction_sites
         WHERE account_receivable_id IS NOT NULL`,
      );
      siteArIds = ar.rows.map((r) => r.id).filter(Boolean);
    }
  }

  // --- Site Tracking ops ---
  await truncatePresent(client, [
    'request_stages',
    'request_images',
    'material_requests',
    'extra_materials',
    'stage_materials',
    'material_totals',
    'daily_material_updates',
    'daily_issue_updates',
    'daily_site_progress_updates',
    'daily_update_photos',
    'site_supervisors',
    'site_purchasers',
    'site_senior_engineers',
    'construction_sites',
    'agreement_data',
    'contractor_data',
  ]);

  // --- Procure money / inventory movements ---
  await truncatePresent(client, [
    'batch_sale_junction',
    'transaction_product_sale_junction',
    'transaction_product_junction',
    'batch_inventory',
    'invoice_product_junction',
    'invoices',
    'transactions',
    'account_payable_destination_balances',
  ]);

  // --- Site-created AR clients ---
  if (siteArIds.length) {
    if (await tableExists(client, 'account_receivable_company_balances')) {
      const bal = await client.query(
        `DELETE FROM account_receivable_company_balances
         WHERE account_receivable_id = ANY($1::varchar[])`,
        [siteArIds],
      );
      console.log(
        `  DELETE account_receivable_company_balances (site): ${bal.rowCount} row(s)`,
      );
    }
    const arDel = await client.query(
      `DELETE FROM account_receivables WHERE id = ANY($1::varchar[])`,
      [siteArIds],
    );
    console.log(`  DELETE account_receivables (site): ${arDel.rowCount} row(s)`);
  }

  // --- Resets on kept masters ---
  if (await tableExists(client, 'products_inventory')) {
    const qty = await client.query(
      `UPDATE products_inventory SET quantity = 0, updated_at = NOW()
       WHERE quantity IS DISTINCT FROM 0`,
    );
    console.log(
      `  RESET products_inventory.quantity → 0: ${qty.rowCount} row(s)`,
    );
  }

  if (await tableExists(client, 'account_receivables')) {
    const ar = await client.query(
      `UPDATE account_receivables
       SET balance = COALESCE(initial_balance, 0), updated_at = NOW()
       WHERE balance IS DISTINCT FROM COALESCE(initial_balance, 0)`,
    );
    console.log(
      `  RESET account_receivables.balance → initial: ${ar.rowCount} row(s)`,
    );
  }

  if (await tableExists(client, 'account_receivable_company_balances')) {
    const arCo = await client.query(
      `UPDATE account_receivable_company_balances
       SET balance = COALESCE(initial_balance, 0), updated_at = NOW()
       WHERE balance IS DISTINCT FROM COALESCE(initial_balance, 0)`,
    );
    console.log(
      `  RESET account_receivable_company_balances.balance → initial: ${arCo.rowCount} row(s)`,
    );
  }

  if (await tableExists(client, 'account_payables')) {
    const ap = await client.query(
      `UPDATE account_payables
       SET balance = COALESCE(initial_balance, 0), updated_at = NOW()
       WHERE balance IS DISTINCT FROM COALESCE(initial_balance, 0)`,
    );
    console.log(
      `  RESET account_payables.balance → initial: ${ap.rowCount} row(s)`,
    );
  }

  if (await tableExists(client, 'accounts')) {
    const accts = await client.query(
      `UPDATE accounts SET balance = 0, updated_at = NOW()
       WHERE balance IS DISTINCT FROM 0`,
    );
    console.log(`  RESET accounts.balance → 0: ${accts.rowCount} row(s)`);
  }

  await client.query('COMMIT');
}

async function main() {
  const client = await pool.connect();
  const maxAttempts = 5;
  try {
    console.log(
      '🧹 Flushing operational data (users + static masters preserved)...\n',
    );
    let lastErr;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await flushOnce(client);
        lastErr = null;
        break;
      } catch (err) {
        lastErr = err;
        try {
          await client.query('ROLLBACK');
        } catch {
          /* ignore */
        }
        const retryable =
          /deadlock detected/i.test(err.message) ||
          /statement timeout/i.test(err.message) ||
          /canceling statement/i.test(err.message) ||
          err.code === '40P01' ||
          err.code === '40001' ||
          err.code === '57014';
        if (!retryable || attempt === maxAttempts) throw err;
        console.log(`  ⚠ ${err.message} — retry ${attempt}/${maxAttempts - 1}…`);
        await new Promise((r) => setTimeout(r, 400 * attempt));
      }
    }
    if (lastErr) throw lastErr;

    const kept = await client.query(`
      SELECT
        (SELECT COUNT(*)::int FROM users) AS users,
        (SELECT COUNT(*)::int FROM plot_sizes) AS plot_sizes,
        (SELECT COUNT(*)::int FROM stages) AS stages,
        (SELECT COUNT(*)::int FROM stage_items) AS stage_items,
        (SELECT COUNT(*)::int FROM companies) AS companies,
        (SELECT COUNT(*)::int FROM product_nominals) AS nominals,
        (SELECT COUNT(*)::int FROM products_inventory) AS products,
        (SELECT COUNT(*)::int FROM accounts) AS accounts,
        (SELECT COUNT(*)::int FROM purchasers) AS purchasers,
        (SELECT COUNT(*)::int FROM construction_sites) AS sites,
        (SELECT COUNT(*)::int FROM material_requests) AS mrs,
        (SELECT COUNT(*)::int FROM transactions) AS transactions
    `);
    console.log('\n✅ Ops flush complete.');
    console.log('   Kept / remaining:', kept.rows[0]);
  } catch (err) {
    console.error('❌ Flush failed, rolled back:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
