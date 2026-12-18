"""Run and independently check one disposable PostgreSQL backfill recovery demonstration."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import time

from controls import compare_rows, summarize, verify
from postgres_local import LocalDocker


ROOT = Path(__file__).resolve().parent
BATCH = 6
INITIAL = "demo-initial"
REPLAY = "demo-replay"
SNAPSHOT = """
SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'account_key', account_key, 'order_key', order_key, 'kind', kind,
    'legacy_total', legacy_total::text, 'note', note, 'reporting_cents', reporting_cents,
    'owner', normalization_run
) ORDER BY account_key, order_key), '[]'::jsonb)
FROM wholesale_order;
"""
AUDIT = """
SELECT jsonb_build_object(
    'checkpoint', checkpoint, 'work_count', work_count, 'state', state,
    'journal_rows', (SELECT COUNT(*) FROM migration_journal AS j WHERE j.run_id = r.run_id)
) FROM migration_run AS r WHERE run_id = '{}';
"""
WRITERS = (
    ("writer-existing", """
        UPDATE wholesale_order SET note = 'Delivery window corrected'
        WHERE (account_key, order_key) = ('0001', '000101');
        UPDATE wholesale_order
        SET legacy_total = 1299.99, reporting_cents = 129999, normalization_run = NULL,
            note = 'Corrected shelving invoice'
        WHERE (account_key, order_key) = ('0001', '000102');
    """),
    ("writer-late", """
        UPDATE wholesale_order
        SET legacy_total = 245.53, reporting_cents = 24553, normalization_run = NULL,
            note = 'Adjusted insert quantity'
        WHERE (account_key, order_key) = ('0003', '000306');
        INSERT INTO wholesale_order
            (account_key, order_key, kind, legacy_total, note, reporting_cents)
        VALUES ('0001', '000099', 'credit', -10.03, 'Freight adjustment', -1003);
    """),
)


def ms(since):
    return round((time.perf_counter_ns() - since) / 1_000_000, 2)


def initialize(db):
    csv_file = ROOT / "sample/orders.csv"
    raw = csv_file.read_bytes()
    schema = (ROOT / "sql/schema.sql").read_text(encoding="utf-8")
    functions = (ROOT / "sql/backfill.sql").read_text(encoding="utf-8")
    payload = "\n".join(raw.decode("utf-8").splitlines())
    db.sql(
        schema + "\n" + functions + "\n"
        "COPY wholesale_order (account_key, order_key, kind, legacy_total, note) "
        "FROM STDIN WITH (FORMAT csv, HEADER true);\n" + payload + "\n\\.\n"
    )
    return {
        str(path.relative_to(ROOT).as_posix()): sha256(path.read_bytes()).hexdigest()
        for path in (csv_file, ROOT / "sql/schema.sql", ROOT / "sql/backfill.sql")
    }


def step(client, run):
    return client.one(f"SELECT backfill_step('{run}', {BATCH});")


def start(db, run):
    return db.one(f"SELECT start_backfill('{run}');")


def finish(db, run):
    chunks = []
    with db.session("migration-resume") as session:
        for _ in range(20):
            result = step(session, run)
            chunks.append(result)
            if result["state"] == "complete":
                return chunks
    raise RuntimeError("The migration did not finish within the bounded batch count.")


def writer(db, name, source, worker_pid):
    with db.session(name) as session:
        session.turn("BEGIN;\n" + source)
        overlap = session.one(f"""
            SELECT jsonb_build_object(
                'writer_pid', pg_backend_pid(), 'writer_txid', txid_current(),
                'backfill_pid', pid, 'backfill_app', application_name,
                'backfill_open_transaction', state = 'idle in transaction' AND backend_xid IS NOT NULL
            ) FROM pg_stat_activity WHERE pid = {worker_pid} AND application_name = 'migration-inflight';
        """)
        session.turn("COMMIT;")
        return {"name": name, **overlap, "committed": True}


def crash_batch(db, report):
    with db.session("migration-inflight") as worker:
        report["first_commit"] = step(worker, INITIAL)
        report["stages"]["checkpoint"] = db.one(SNAPSHOT)
        pid = worker.one("SELECT pg_backend_pid();")
        worker.turn("BEGIN;")
        report["uncommitted_step"] = step(worker, INITIAL)
        with ThreadPoolExecutor(max_workers=2) as pool:
            writers = [pool.submit(writer, db, name, sql, pid) for name, sql in WRITERS]
            report["independent_writers"] = [task.result(timeout=20) for task in writers]
        report["durable_before_termination"] = db.one(AUDIT.format(INITIAL))

        began = time.perf_counter_ns()
        report["server_terminated_worker"] = db.one(f"""
            SELECT to_jsonb(COALESCE((
                SELECT pg_terminate_backend(pid, 5000) FROM pg_stat_activity
                WHERE pid = {pid} AND application_name = 'migration-inflight'
                  AND state = 'idle in transaction'
            ), false));
        """)
        report["worker_exit_code"] = worker.expect_connection_failure()
        report["durable_after_termination"] = db.one(AUDIT.format(INITIAL))
        report["timing_ms"]["terminate_to_durable_read"] = ms(began)
    report["stages"]["after_termination"] = db.one(SNAPSHOT)


def run_failure_controls(db, report):
    stable = report["stages"]["replayed"]
    # Both keys still exist and the grand total still agrees. Only the keyed
    # comparison should reveal this damage. The transaction is thrown away.
    with db.session("swap-control") as session:
        session.turn("""
            BEGIN;
            WITH target AS (
                SELECT order_key, reporting_cents FROM wholesale_order
                WHERE account_key = '0001' AND order_key IN ('000101', '000103')
            )
            UPDATE wholesale_order AS o SET reporting_cents = target.reporting_cents
            FROM target
            WHERE o.account_key = '0001' AND o.order_key IN ('000101', '000103')
              AND o.order_key <> target.order_key;
        """)
        swapped = session.one(SNAPSHOT)
        report["same_total_swap"] = {
            "replayed_summary": summarize(stable),
            "mutated_summary": summarize(swapped),
            "changed_keys": compare_rows(stable, swapped),
        }
        session.turn("ROLLBACK;")
    bad = db.sql("""
        BEGIN;
        UPDATE wholesale_order SET reporting_cents = reporting_cents + 1
        WHERE (account_key, order_key) = ('0001', '000101');
        SELECT rollback_backfill('demo-replay');
        COMMIT;
    """, "conflict-control", check=False)
    report["conflict_control"] = {
        "rejected": bad.returncode != 0 and "rollback conflict for run demo-replay" in bad.stderr,
        "unchanged_snapshot": db.one(SNAPSHOT) == stable,
        "run_state": db.one(AUDIT.format(REPLAY))["state"],
    }
    contender = db.sql("""
        BEGIN;
        SELECT start_backfill('control-active-first');
        SELECT start_backfill('control-active-second');
        COMMIT;
    """, "owner-lock-control", check=False)
    report["second_active_run_rejected"] = contender.returncode != 0 and "one_active_run" in contender.stderr


def run(stop):
    report = {"schema_version": 1, "fictional": True, "monetary_unit": "USD cents",
              "timing_ms": {}, "stages": {}}
    overall = time.perf_counter_ns()
    with LocalDocker(stop).database(report) as db:
        report["source_sha256"] = initialize(db)
        report["stages"]["seeded"] = db.one(SNAPSHOT)
        report["initial_cohort"] = start(db, INITIAL)
        crash_batch(db, report)

        began = time.perf_counter_ns()
        report["resume_steps"] = finish(db, INITIAL)
        report["stages"]["resumed"] = db.one(SNAPSHOT)
        report["timing_ms"]["resume_to_verified_read"] = ms(began)
        report["initial_run_final"] = db.one(AUDIT.format(INITIAL))

        began = time.perf_counter_ns()
        report["rollback"] = db.one(f"SELECT rollback_backfill('{INITIAL}');")
        report["stages"]["rolled_back"] = db.one(SNAPSHOT)
        report["timing_ms"]["rollback_to_verified_read"] = ms(began)
        report["rollback_repeat"] = db.one(f"SELECT rollback_backfill('{INITIAL}');")

        began = time.perf_counter_ns()
        report["replay_cohort"] = start(db, REPLAY)
        report["replay_steps"] = finish(db, REPLAY)
        report["stages"]["replayed"] = db.one(SNAPSHOT)
        report["timing_ms"]["replay_to_verified_read"] = ms(began)
        report["repeat_step"] = step(db, REPLAY)
        report["stages"]["repeated"] = db.one(SNAPSHOT)
        report["replay_run_final"] = db.one(AUDIT.format(REPLAY))
        run_failure_controls(db, report)
    report["timing_ms"]["run_with_container_lifecycle"] = ms(overall)
    report["summaries"] = {name: summarize(rows) for name, rows in report["stages"].items()}
    verify(report, ROOT)
    return report


def publish(report, output):
    output.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(report, ensure_ascii=True, sort_keys=True, indent=2)
    (output / "result.json").write_text(payload + "\n", encoding="utf-8", newline="\n")
    (output / "result.js").write_text("window.BACKFILL_RESULT = " + payload + ";\n", encoding="utf-8", newline="\n")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--output", type=Path, default=ROOT / "evidence")
    ap.add_argument("--stop-file", type=Path, help="Optional host resource guard stop signal.")
    args = ap.parse_args()
    if args.stop_file and args.stop_file.exists():
        ap.error("host resource stop file already exists")
    report = run(args.stop_file)
    publish(report, args.output)
    totals = report["summaries"]["replayed"]
    print(f"Verified {totals['rows']} rows, {totals['reporting_cents']} USD cents; cleaned owned container.")


if __name__ == "__main__":
    main()
