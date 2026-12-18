-- Expanded schema for a nullable derived field during a live migration.
CREATE TABLE migration_run (
    run_id text PRIMARY KEY,
    state text NOT NULL CHECK (state IN ('active', 'complete', 'rolled_back')),
    checkpoint integer NOT NULL DEFAULT 0,
    work_count integer NOT NULL DEFAULT 0,
    CHECK (checkpoint BETWEEN 0 AND work_count)
);
CREATE UNIQUE INDEX one_active_run ON migration_run ((true)) WHERE state = 'active';

CREATE TABLE wholesale_order (
    account_key text COLLATE "C" NOT NULL CHECK (account_key ~ '^[0-9]{4}$'),
    order_key text COLLATE "C" NOT NULL CHECK (order_key ~ '^[0-9]{6}$'),
    kind text NOT NULL CHECK (kind IN ('sale', 'credit')),
    legacy_total numeric(12, 2) NOT NULL,
    note text NOT NULL CHECK (note <> ''),
    reporting_cents bigint,
    normalization_run text REFERENCES migration_run (run_id),
    PRIMARY KEY (account_key, order_key),
    CHECK ((kind = 'sale' AND legacy_total > 0) OR (kind = 'credit' AND legacy_total < 0)),
    CHECK (legacy_total NOT IN ('NaN'::numeric, 'Infinity'::numeric, '-Infinity'::numeric)),
    CHECK (normalization_run IS NULL OR reporting_cents IS NOT NULL)
);

CREATE TABLE migration_work (
    run_id text NOT NULL REFERENCES migration_run (run_id),
    ordinal integer NOT NULL,
    account_key text COLLATE "C" NOT NULL,
    order_key text COLLATE "C" NOT NULL,
    PRIMARY KEY (run_id, ordinal),
    UNIQUE (run_id, account_key, order_key),
    FOREIGN KEY (account_key, order_key) REFERENCES wholesale_order (account_key, order_key)
);

CREATE TABLE migration_journal (
    run_id text NOT NULL,
    account_key text COLLATE "C" NOT NULL,
    order_key text COLLATE "C" NOT NULL,
    after_cents bigint NOT NULL,
    PRIMARY KEY (run_id, account_key, order_key),
    FOREIGN KEY (run_id, account_key, order_key) REFERENCES migration_work (run_id, account_key, order_key)
);
