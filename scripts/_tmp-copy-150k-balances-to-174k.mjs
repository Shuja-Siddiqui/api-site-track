/**
 * DEV: Copy account_receivable_company_balances (opening + balance)
 * from AR "150k" → AR "174k", then sync 174k master aggregates.
 */
import 'dotenv/config';
import pg from 'pg';

const SOURCE_NAME = '150k';
const TARGET_NAME = '174k';

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await c.connect();

try {
  await c.query('BEGIN');

  const { rows: ars } = await c.query(
    `SELECT id, ar_id, name, balance::text, initial_balance::text
     FROM account_receivables
     WHERE name = ANY($1::text[])`,
    [[SOURCE_NAME, TARGET_NAME]]
  );
  const source = ars.find((r) => r.name === SOURCE_NAME);
  const target = ars.find((r) => r.name === TARGET_NAME);
  if (!source || !target) {
    throw new Error(`Missing AR: source=${!!source} target=${!!target}`);
  }

  const { rows: sourceBals } = await c.query(
    `SELECT company_id, initial_balance::text AS initial_balance, balance::text AS balance
     FROM account_receivable_company_balances
     WHERE account_receivable_id = $1`,
    [source.id]
  );
  if (sourceBals.length === 0) {
    throw new Error(`${SOURCE_NAME} has no company balances to copy`);
  }

  console.log(`Copy ${sourceBals.length} company rows from ${SOURCE_NAME} → ${TARGET_NAME}`);

  for (const row of sourceBals) {
    const existing = await c.query(
      `SELECT id FROM account_receivable_company_balances
       WHERE account_receivable_id = $1 AND company_id = $2`,
      [target.id, row.company_id]
    );
    if (existing.rows[0]) {
      await c.query(
        `UPDATE account_receivable_company_balances
         SET initial_balance = $1, balance = $2, updated_at = now()
         WHERE id = $3`,
        [row.initial_balance, row.balance, existing.rows[0].id]
      );
      console.log('  UPDATE company', row.company_id, row.initial_balance, row.balance);
    } else {
      await c.query(
        `INSERT INTO account_receivable_company_balances
           (account_receivable_id, company_id, initial_balance, balance)
         VALUES ($1, $2, $3, $4)`,
        [target.id, row.company_id, row.initial_balance, row.balance]
      );
      console.log('  INSERT company', row.company_id, row.initial_balance, row.balance);
    }
  }

  const { rows: sums } = await c.query(
    `SELECT
       COALESCE(SUM(initial_balance), 0)::text AS initial_balance,
       COALESCE(SUM(balance), 0)::text AS balance
     FROM account_receivable_company_balances
     WHERE account_receivable_id = $1`,
    [target.id]
  );

  await c.query(
    `UPDATE account_receivables
     SET initial_balance = $1, balance = $2, updated_at = now()
     WHERE id = $3`,
    [sums[0].initial_balance, sums[0].balance, target.id]
  );

  await c.query('COMMIT');

  const verify = await c.query(
    `SELECT c.company_name, b.initial_balance::text, b.balance::text
     FROM account_receivable_company_balances b
     JOIN companies c ON c.id = b.company_id
     WHERE b.account_receivable_id = $1
     ORDER BY c.company_name`,
    [target.id]
  );
  const master = await c.query(
    `SELECT name, initial_balance::text, balance::text FROM account_receivables WHERE id = $1`,
    [target.id]
  );
  console.log('174k master:', master.rows[0]);
  console.log('174k company balances:', verify.rows);
} catch (e) {
  await c.query('ROLLBACK');
  console.error(e);
  process.exitCode = 1;
} finally {
  await c.end();
}
