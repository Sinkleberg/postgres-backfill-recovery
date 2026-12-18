CREATE FUNCTION start_backfill(requested_run text) RETURNS jsonb
LANGUAGE plpgsql AS $$
DECLARE
    captured integer;
BEGIN
    INSERT INTO migration_run (run_id, state) VALUES (requested_run, 'active');
    INSERT INTO migration_work
    SELECT requested_run, row_number() OVER (ORDER BY account_key, order_key)::integer,
           account_key, order_key
    FROM wholesale_order
    WHERE reporting_cents IS NULL;
    GET DIAGNOSTICS captured = ROW_COUNT;
    UPDATE migration_run SET work_count = captured WHERE run_id = requested_run;
    RETURN jsonb_build_object('work_count', captured);
END;
$$;

CREATE FUNCTION backfill_step(requested_run text, batch_size integer) RETURNS jsonb
LANGUAGE plpgsql AS $$
DECLARE
    run migration_run%ROWTYPE;
    next_checkpoint integer;
    changed integer;
    next_state text;
BEGIN
    IF batch_size IS NULL OR batch_size NOT BETWEEN 1 AND 1000 THEN
        RAISE EXCEPTION 'batch size out of range';
    END IF;
    SELECT * INTO STRICT run FROM migration_run WHERE run_id = requested_run FOR UPDATE;
    IF run.state = 'complete' THEN
        RETURN jsonb_build_object('checkpoint', run.checkpoint, 'rows_written', 0, 'state', 'complete');
    END IF;
    IF run.state <> 'active' THEN
        RAISE EXCEPTION 'run % is not active', requested_run;
    END IF;
    next_checkpoint := least(run.checkpoint + batch_size, run.work_count);
    WITH recorded AS (
        UPDATE wholesale_order AS o
        SET reporting_cents = (o.legacy_total * 100)::bigint, normalization_run = requested_run
        FROM migration_work AS w
        WHERE w.run_id = requested_run AND w.ordinal > run.checkpoint AND w.ordinal <= next_checkpoint
          AND (o.account_key, o.order_key) = (w.account_key, w.order_key)
          AND o.reporting_cents IS NULL
        RETURNING o.account_key, o.order_key, o.reporting_cents
    )
    INSERT INTO migration_journal
    SELECT requested_run, account_key, order_key, reporting_cents FROM recorded;
    GET DIAGNOSTICS changed = ROW_COUNT;
    next_state := CASE WHEN next_checkpoint = run.work_count THEN 'complete' ELSE 'active' END;
    UPDATE migration_run SET checkpoint = next_checkpoint, state = next_state WHERE run_id = requested_run;
    RETURN jsonb_build_object('checkpoint', next_checkpoint, 'rows_written', changed, 'state', next_state);
END;
$$;

CREATE FUNCTION rollback_backfill(requested_run text) RETURNS jsonb
LANGUAGE plpgsql AS $$
DECLARE
    run migration_run%ROWTYPE;
    restored integer;
BEGIN
    SELECT * INTO STRICT run FROM migration_run WHERE run_id = requested_run FOR UPDATE;
    IF run.state = 'rolled_back' THEN
        RETURN jsonb_build_object('rows_restored', 0, 'state', run.state);
    END IF;

    -- Application writers clear the run marker when they dual-write the amount.
    -- A metadata-only edit leaves the marker and its own fields intact.
    UPDATE wholesale_order AS o SET reporting_cents = NULL, normalization_run = NULL
    FROM migration_journal AS j
    WHERE j.run_id = requested_run AND o.normalization_run = requested_run
      AND (o.account_key, o.order_key) = (j.account_key, j.order_key)
      AND o.reporting_cents = j.after_cents;
    GET DIAGNOSTICS restored = ROW_COUNT;

    -- Abort the entire undo if something changed a migration-owned amount
    -- outside the ownership protocol. A partial rollback is never accepted.
    IF EXISTS (SELECT 1 FROM wholesale_order WHERE normalization_run = requested_run) THEN
        RAISE EXCEPTION 'rollback conflict for run %', requested_run;
    END IF;
    UPDATE migration_run SET state = 'rolled_back' WHERE run_id = requested_run;
    RETURN jsonb_build_object('rows_restored', restored, 'state', 'rolled_back');
END;
$$;
