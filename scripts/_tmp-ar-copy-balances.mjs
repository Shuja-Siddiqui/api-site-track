import 'dotenv/config';
import pg from 'pg';

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await c.connect();

const ars = await c.query(
  `SELECT id, ar_id, name, balance::text, initial_balance::text
   FROM account_receivables
   WHERE name ILIKE '%150k%' OR name ILIKE '%174k%'
      OR ar_id ILIKE '%150%' OR ar_id ILIKE '%174%'
   ORDER BY name`
);
console.log('MATCHED ARs:', JSON.stringify(ars.rows, null, 2));

for (const ar of ars.rows) {
  const bals = await c.query(
    `SELECT id, company_id, initial_balance::text, balance::text
     FROM account_receivable_company_balances
     WHERE account_receivable_id = $1`,
    [ar.id]
  );
  console.log(`BALANCES for ${ar.name} (${ar.ar_id}):`, JSON.stringify(bals.rows, null, 2));
}

const allNear = await c.query(
  `SELECT id, ar_id, name, balance::text, initial_balance::text
   FROM account_receivables
   WHERE name ILIKE '%150%' OR name ILIKE '%174%'
   ORDER BY name`
);
console.log('NEAR MATCHES:', JSON.stringify(allNear.rows, null, 2));

await c.end();
