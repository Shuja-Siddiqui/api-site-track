import 'dotenv/config';
import pg from 'pg';

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await c.connect();

const users = await c.query(
  `SELECT id, name, email, role FROM users
   WHERE role IN ('admin','accountant')
   ORDER BY role, name`
);
console.log('USERS', users.rows);

const cos = await c.query(
  `SELECT c.id, c.company_name, c.accountant_id, c.purchaser_id, u.name AS accountant
   FROM companies c
   LEFT JOIN users u ON u.id = c.accountant_id
   ORDER BY c.company_name`
);
console.log('COMPANIES', cos.rows);

const products = await c.query(
  `SELECT p.id, p.name, p.company_id, c.company_name, p.quantity::text, p.current_price::text
   FROM products_inventory p
   LEFT JOIN companies c ON c.id = p.company_id
   WHERE p.company_id IS NOT NULL
   ORDER BY c.company_name, p.name
   LIMIT 40`
);
console.log('PRODUCTS_BY_COMPANY', products.rows);

const junctions = await c.query(
  `SELECT ap.name AS vendor, p.name AS product, p.company_id, c.company_name
   FROM account_payable_production_junction j
   JOIN account_payables ap ON ap.id = j.account_payable_id
   JOIN products_inventory p ON p.id = j.product_id
   LEFT JOIN companies c ON c.id = p.company_id
   ORDER BY c.company_name, ap.name
   LIMIT 40`
);
console.log('VENDOR_PRODUCTS', junctions.rows);

const purch = await c.query(
  `SELECT pap.purchaser_id, pu.name AS purchaser, ap.name AS vendor
   FROM purchaser_account_payable_junction pap
   JOIN purchasers pu ON pu.id = pap.purchaser_id
   JOIN account_payables ap ON ap.id = pap.account_payable_id
   LIMIT 20`
);
console.log('PURCHASER_VENDOR', purch.rows);

const ar = await c.query(`SELECT id, ar_id, name, balance::text FROM account_receivables ORDER BY name`);
console.log('ARS', ar.rows);

const accounts = await c.query(`SELECT id, name, balance::text FROM accounts ORDER BY name`);
console.log('ACCOUNTS', accounts.rows);

const txCount = await c.query(`SELECT COUNT(*)::int AS n FROM transactions`);
console.log('TX_COUNT', txCount.rows[0]);

await c.end();
