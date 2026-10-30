import 'dotenv/config';
import pg from 'pg';

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await c.connect();

const NOMAN = [
  '6fa126ee-eba1-4829-8b20-d408b3aee48d',
  '9940728c-01d8-4f4f-80f4-ebd2872986ab',
];
const ALI = ['87d8611c-0fca-473d-9266-355c4828c2b0'];

async function party(ids) {
  const cos = await c.query(
    `SELECT id, company_name FROM companies WHERE id = ANY($1::varchar[]) ORDER BY company_name`,
    [ids]
  );
  const ar = await c.query(
    `SELECT company_id, COALESCE(SUM(balance),0)::float8 AS total
     FROM account_receivable_company_balances
     WHERE company_id = ANY($1::varchar[])
     GROUP BY company_id`,
    [ids]
  );
  const ap = await c.query(
    `SELECT company_id, COALESCE(SUM(remaining_payment::numeric),0)::float8 AS total
     FROM transactions
     WHERE company_id = ANY($1::varchar[])
       AND account_payable_id IS NOT NULL
       AND type IN ('purchase','advance_purchase_inventory','dispatch_purchase','payable_advance')
       AND remaining_payment::numeric > 0
     GROUP BY company_id`,
    [ids]
  );
  const arMap = Object.fromEntries(ar.rows.map((r) => [r.company_id, Number(r.total)]));
  const apMap = Object.fromEntries(ap.rows.map((r) => [r.company_id, Number(r.total)]));
  return cos.rows.map((co) => ({
    company: co.company_name,
    ar: arMap[co.id] || 0,
    ap: apMap[co.id] || 0,
  }));
}

console.log('Noman', await party(NOMAN));
console.log('Ali', await party(ALI));

const overlap = NOMAN.filter((id) => ALI.includes(id));
console.log('Company overlap (should be []):', overlap);

await c.end();
