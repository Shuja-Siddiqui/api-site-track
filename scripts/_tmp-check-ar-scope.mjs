import 'dotenv/config';
import pg from 'pg';

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await c.connect();

const accountants = await c.query(
  `SELECT id, name, email, role FROM users WHERE role = 'accountant' ORDER BY name`
);
console.log('ACCOUNTANTS', JSON.stringify(accountants.rows, null, 2));

const cos = await c.query(
  `SELECT id, company_name, accountant_id FROM companies ORDER BY company_name`
);
console.log('COMPANIES', JSON.stringify(cos.rows, null, 2));

const ars = await c.query(
  `SELECT id, ar_id, name FROM account_receivables ORDER BY name`
);
console.log('ARS count', ars.rows.length, JSON.stringify(ars.rows, null, 2));

const bals = await c.query(
  `SELECT account_receivable_id, company_id, balance::text
   FROM account_receivable_company_balances`
);
console.log('AR_BALANCES', JSON.stringify(bals.rows, null, 2));

const txAr = await c.query(
  `SELECT account_receivable_id, company_id, COUNT(*)::int AS n
   FROM transactions
   WHERE account_receivable_id IS NOT NULL
   GROUP BY account_receivable_id, company_id
   ORDER BY n DESC
   LIMIT 40`
);
console.log('TX_AR_COMPANY', JSON.stringify(txAr.rows, null, 2));

await c.end();
