import 'dotenv/config';
import pg from 'pg';

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await c.connect();
try {
  const r = await c.query(`
    SELECT t.id, t.type, t.sale_invoice_number, t.company_id, co.company_name,
           t.remaining_payment, ar.name AS ar_name, ar.ar_id
    FROM transactions t
    LEFT JOIN companies co ON co.id = t.company_id
    LEFT JOIN account_receivables ar ON ar.id = t.account_receivable_id
    WHERE t.id = 'a542ea5c-6fb5-4ec8-8e5d-ac8ffa195ef6'
  `);
  console.log('return:', r.rows[0]);

  const arId = r.rows[0]?.account_receivable_id;
  if (arId) {
    const b = await c.query(
      `
      SELECT co.company_name, cb.initial_balance, cb.balance
      FROM account_receivable_company_balances cb
      JOIN companies co ON co.id = cb.company_id
      WHERE cb.account_receivable_id = $1
      ORDER BY co.company_name
      `,
      [arId]
    );
    console.log('company balances:', b.rows);
  }

  const nulls = await c.query(`
    SELECT COUNT(*)::int AS n
    FROM transactions
    WHERE type IN ('sale_return', 'dispatch_sale_return')
      AND company_id IS NULL
  `);
  console.log('returns still null company_id:', nulls.rows[0].n);
} finally {
  await c.end();
}
