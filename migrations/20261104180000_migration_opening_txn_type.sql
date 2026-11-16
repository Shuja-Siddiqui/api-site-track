-- Stub transaction type for MIG-OPEN stock (not a real vendor purchase).
-- Hidden from daily books / purchase lists by API default filters.
ALTER TYPE transaction_type ADD VALUE IF NOT EXISTS 'migration_opening';
