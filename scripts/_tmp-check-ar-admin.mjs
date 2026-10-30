import 'dotenv/config';
import pg from 'pg';

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await c.connect();

const ars = await c.query(
  `SELECT name, ar_id, balance::text, initial_balance::text
   FROM account_receivables ORDER BY name`
);
console.log('AR masters:', ars.rows);

let pos = 0;
let credit = 0;
for (const r of ars.rows) {
  const b = Number(r.balance);
  if (b > 0) pos += b;
  else credit += Math.abs(b);
}
console.log('positiveAr sum:', pos);
console.log('clientCredit sum:', credit);
console.log('admin card Actual ≈ positiveAr - arFreight + vendorPrepaid');
console.log('  if freight=0 and no vendor prepaid → Actual =', pos);

const bals = await c.query(
  `SELECT ar.name, c.company_name, b.initial_balance::text, b.balance::text
   FROM account_receivable_company_balances b
   JOIN account_receivables ar ON ar.id = b.account_receivable_id
   JOIN companies c ON c.id = b.company_id
   ORDER BY ar.name, c.company_name`
);
console.log('company balances:', bals.rows);

const sales = await c.query(
  `SELECT description, total_amount::text, remaining_payment::text, company_id,
          account_receivable_id
   FROM transactions
   WHERE type IN ('sale','advance_sale_inventory','dispatch_sale')
   ORDER BY created_at`
);
console.log('sales:', sales.rows);

await c.end();
