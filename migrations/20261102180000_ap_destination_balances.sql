-- Per-vendor payable buckets: warehouse + each AR site (sum should match account_payables.balance)
CREATE TABLE IF NOT EXISTS account_payable_destination_balances (
  id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
  account_payable_id varchar NOT NULL REFERENCES account_payables(id) ON DELETE CASCADE,
  destination varchar(20) NOT NULL CHECK (destination IN ('warehouse', 'site')),
  account_receivable_id varchar REFERENCES account_receivables(id) ON DELETE CASCADE,
  balance numeric(15, 2) NOT NULL DEFAULT 0.00,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now(),
  CONSTRAINT ap_dest_balances_site_ar_chk CHECK (
    (destination = 'warehouse' AND account_receivable_id IS NULL)
    OR (destination = 'site' AND account_receivable_id IS NOT NULL)
  )
);

-- One warehouse row per vendor
CREATE UNIQUE INDEX IF NOT EXISTS ap_dest_balances_warehouse_uidx
  ON account_payable_destination_balances (account_payable_id)
  WHERE destination = 'warehouse';

-- One row per vendor + AR site
CREATE UNIQUE INDEX IF NOT EXISTS ap_dest_balances_site_uidx
  ON account_payable_destination_balances (account_payable_id, account_receivable_id)
  WHERE destination = 'site';

CREATE INDEX IF NOT EXISTS ap_dest_balances_ap_id_idx
  ON account_payable_destination_balances (account_payable_id);

CREATE INDEX IF NOT EXISTS ap_dest_balances_ar_id_idx
  ON account_payable_destination_balances (account_receivable_id);
