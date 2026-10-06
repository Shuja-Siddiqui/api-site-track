import 'dotenv/config';
import pg from 'pg';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const r = await pool.query(`
  SELECT t.id, t.type, t.purchase_invoice_number, t.purchaser_id, pur.name AS purchaser_name,
         t.account_receivable_id, ar.name AS ar_name, t.stock_destination, t.freight_paid,
         t.date::text AS date
  FROM transactions t
  LEFT JOIN purchasers pur ON pur.id = t.purchaser_id
  LEFT JOIN account_receivables ar ON ar.id = t.account_receivable_id
  WHERE t.type IN ('purchase', 'advance_purchase_inventory')
  ORDER BY t.created_at DESC
  LIMIT 12
`);
console.log(JSON.stringify(r.rows, null, 2));

const ar = await pool.query(
  `SELECT id, name, status FROM account_receivables ORDER BY created_at DESC`
);
console.log('ARs:', JSON.stringify(ar.rows, null, 2));

await pool.end();
