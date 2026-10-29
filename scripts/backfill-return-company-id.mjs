/**
 * DEV backfill: set company_id on sale_return / dispatch_sale_return where null,
 * then sync account_receivable_company_balances by -remaining_payment.
 *
 * Usage (from Api-Procure-Accounting, DATABASE_URL = DEV):
 *   node scripts/backfill-return-company-id.mjs
 */
import 'dotenv/config';
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('No DATABASE_URL');
  process.exit(1);
}

const client = new pg.Client({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
});

function money(v) {
  const n = parseFloat(String(v ?? '0'));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

await client.connect();
try {
  const { rows: targets } = await client.query(`
    SELECT
      id,
      type,
      account_receivable_id,
      remaining_payment,
      sale_invoice_number,
      receipt_invoice_number,
      description
    FROM transactions
    WHERE type IN ('sale_return', 'dispatch_sale_return')
      AND company_id IS NULL
    ORDER BY created_at ASC
  `);

  console.log(`Found ${targets.length} return(s) with null company_id`);

  let updated = 0;
  let balancesAdjusted = 0;
  let skipped = 0;

  for (const ret of targets) {
    // 1) Original sale company via same batch on an earlier sale / dispatch_sale
    const { rows: fromSale } = await client.query(
      `
      SELECT DISTINCT s.company_id
      FROM transaction_product_sale_junction r
      INNER JOIN transaction_product_sale_junction s_j
        ON s_j.batch_id = r.batch_id
       AND s_j.transaction_id <> r.transaction_id
      INNER JOIN transactions s ON s.id = s_j.transaction_id
      WHERE r.transaction_id = $1
        AND s.type IN ('sale', 'dispatch_sale', 'advance_sale_inventory')
        AND s.company_id IS NOT NULL
        AND TRIM(s.company_id) <> ''
      LIMIT 5
      `,
      [ret.id]
    );

    let companyId = fromSale[0]?.company_id
      ? String(fromSale[0].company_id).trim()
      : '';

    // 2) Fallback: product company on return junctions
    if (!companyId) {
      const { rows: fromProd } = await client.query(
        `
        SELECT COALESCE(tpj.company_id, p.company_id) AS company_id
        FROM transaction_product_junction tpj
        LEFT JOIN products_inventory p ON p.id = tpj.product_id
        WHERE tpj.transaction_id = $1
          AND COALESCE(tpj.company_id, p.company_id) IS NOT NULL
        LIMIT 1
        `,
        [ret.id]
      );
      companyId = fromProd[0]?.company_id
        ? String(fromProd[0].company_id).trim()
        : '';
    }

    // 3) Fallback: sale junction product company
    if (!companyId) {
      const { rows: fromSaleProd } = await client.query(
        `
        SELECT p.company_id
        FROM transaction_product_sale_junction r
        INNER JOIN products_inventory p ON p.id = r.product_id
        WHERE r.transaction_id = $1
          AND p.company_id IS NOT NULL
        LIMIT 1
        `,
        [ret.id]
      );
      companyId = fromSaleProd[0]?.company_id
        ? String(fromSaleProd[0].company_id).trim()
        : '';
    }

    if (!companyId) {
      console.warn(
        `SKIP ${ret.type} ${ret.id} (${ret.sale_invoice_number || ret.receipt_invoice_number || 'no-inv'}) — no company found`
      );
      skipped += 1;
      continue;
    }

    await client.query(
      `
      UPDATE transactions
      SET company_id = $1, updated_at = now()
      WHERE id = $2
      `,
      [companyId, ret.id]
    );
    updated += 1;

    const label =
      ret.sale_invoice_number || ret.receipt_invoice_number || ret.id.slice(0, 8);
    console.log(
      `SET company_id=${companyId} on ${ret.type} ${label} (${ret.id})`
    );

    // Sync company AR bucket (same delta as createSaleReturnTransaction)
    if (ret.account_receivable_id) {
      const delta = -money(ret.remaining_payment);
      if (delta !== 0) {
        const { rows: existing } = await client.query(
          `
          SELECT id, balance
          FROM account_receivable_company_balances
          WHERE account_receivable_id = $1 AND company_id = $2
          LIMIT 1
          `,
          [ret.account_receivable_id, companyId]
        );

        if (existing[0]) {
          const next = money(existing[0].balance) + delta;
          await client.query(
            `
            UPDATE account_receivable_company_balances
            SET balance = $1::numeric(15,2), updated_at = now()
            WHERE id = $2
            `,
            [next.toFixed(2), existing[0].id]
          );
        } else {
          await client.query(
            `
            INSERT INTO account_receivable_company_balances
              (account_receivable_id, company_id, initial_balance, balance)
            VALUES ($1, $2, '0.00', $3::numeric(15,2))
            `,
            [ret.account_receivable_id, companyId, delta.toFixed(2)]
          );
        }
        balancesAdjusted += 1;
        console.log(
          `  company balance delta ${delta.toFixed(2)} for AR ${ret.account_receivable_id}`
        );
      }
    }
  }

  console.log(
    `\nDone. updated=${updated} balances_adjusted=${balancesAdjusted} skipped=${skipped}`
  );

  // Spot-check returns that still lack company_id
  const { rows: stillNull } = await client.query(`
    SELECT id, type, sale_invoice_number, receipt_invoice_number
    FROM transactions
    WHERE type IN ('sale_return', 'dispatch_sale_return')
      AND company_id IS NULL
  `);
  if (stillNull.length) {
    console.log('Still null company_id:', stillNull);
  } else {
    console.log('All sale/dispatch sale returns now have company_id.');
  }
} finally {
  await client.end();
}
