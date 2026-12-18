"""Read source truth independently of PostgreSQL and verify the saved recovery evidence."""

import csv
from decimal import Decimal
from hashlib import sha256
import json
import math


SOURCE_FIELDS = ("account_key", "order_key", "kind", "legacy_total", "note")
BUSINESS_FIELDS = (*SOURCE_FIELDS, "reporting_cents")
FIRST_KEYS = {f"0001/{number:06}" for number in range(101, 107)}
APP_VALUE_KEYS = {"0001/000099", "0001/000102", "0003/000306"}
MUTATED_KEYS = ["0001/000101", "0001/000103"]


def digest(value):
    return sha256(json.dumps(value, ensure_ascii=True, sort_keys=True, separators=(",", ":")).encode("ascii")).hexdigest()


def by_key(rows):
    keyed = {}
    for row in rows:
        key = row["account_key"] + "/" + row["order_key"]
        if key in keyed:
            raise ValueError("Duplicate order key in evidence: " + key)
        keyed[key] = row
    return keyed


def business_hashes(rows):
    return {
        key: digest({field: row[field] for field in BUSINESS_FIELDS})
        for key, row in by_key(rows).items()
    }


def compare_rows(left, right):
    before, after = business_hashes(left), business_hashes(right)
    return sorted(key for key in before.keys() | after.keys() if before.get(key) != after.get(key))


def cents(value):
    number = Decimal(value) * 100
    if number != number.to_integral_value():
        raise ValueError("Source amount does not express exact cents")
    return int(number)


def summarize(rows):
    return {
        "rows": len(rows),
        "normalized_rows": sum(row["reporting_cents"] is not None for row in rows),
        "source_cents": sum(cents(row["legacy_total"]) for row in rows),
        "reporting_cents": sum(row["reporting_cents"] or 0 for row in rows),
        "credit_rows": sum(row["kind"] == "credit" for row in rows),
        "row_sha256": digest(business_hashes(rows)),
    }


def expectation(root):
    csv_path = root / "sample/orders.csv"
    with csv_path.open(encoding="utf-8", newline="") as file:
        seed = by_key([{**row, "reporting_cents": None, "owner": None} for row in csv.DictReader(file)])
    checkpoint = {key: dict(row) for key, row in seed.items()}
    for key in FIRST_KEYS:
        checkpoint[key].update(reporting_cents=cents(seed[key]["legacy_total"]), owner="demo-initial")

    changed = {key: dict(row) for key, row in seed.items()}
    changed["0001/000101"]["note"] = "Delivery window corrected"
    changed["0001/000102"].update(legacy_total="1299.99", reporting_cents=129999, note="Corrected shelving invoice")
    changed["0003/000306"].update(legacy_total="245.53", reporting_cents=24553, note="Adjusted insert quantity")
    changed["0001/000099"] = dict(account_key="0001", order_key="000099", kind="credit", legacy_total="-10.03",
                                note="Freight adjustment", reporting_cents=-1003, owner=None)

    def normalized(base, selected, owner):
        return {
            key: {**row, "reporting_cents": cents(row["legacy_total"]), "owner": owner} if key in selected else dict(row)
            for key, row in base.items()
        }

    migration_keys = changed.keys() - APP_VALUE_KEYS
    replayed = normalized(changed, migration_keys, "demo-replay")
    return {
        "seeded": seed, "checkpoint": checkpoint,
        "after_termination": normalized(changed, FIRST_KEYS - APP_VALUE_KEYS, "demo-initial"),
        "resumed": normalized(changed, migration_keys, "demo-initial"),
        "rolled_back": changed, "replayed": replayed, "repeated": replayed,
    }


def equal(actual, expected, context):
    if actual != expected:
        raise ValueError("Independent control failed: " + context)


def verify(report, root):
    expected = expectation(root)
    equal(set(report["stages"]), set(expected), "all stages are present")
    for stage, keyed in expected.items():
        equal(by_key(report["stages"][stage]), keyed, stage + " matches independent source truth and owned fields")
        equal(report["summaries"][stage], summarize(list(keyed.values())), stage + " exact cents and keyed SHA-256")

    equal(report["initial_cohort"], {"work_count": 24}, "24 original keys")
    equal(report["first_commit"], {"checkpoint": 6, "rows_written": 6, "state": "active"}, "first commit at row 6")
    equal(report["uncommitted_step"], {"checkpoint": 12, "rows_written": 6, "state": "active"}, "uncommitted second batch at row 12")
    checkpoint = {"checkpoint": 6, "work_count": 24, "state": "active", "journal_rows": 6}
    equal(report["durable_before_termination"], checkpoint, "outside observer cannot see uncommitted checkpoint")
    equal(report["durable_after_termination"], checkpoint, "committed checkpoint and journal survive termination")
    equal(report["server_terminated_worker"] and report["worker_exit_code"] != 0, True, "in-flight worker terminated")
    writers = report["independent_writers"]
    equal(sorted(item["name"] for item in writers), ["writer-existing", "writer-late"], "two named independent writers")
    equal(len({item["writer_pid"] for item in writers} | {item["backfill_pid"] for item in writers}), 3, "three distinct PG backends")
    equal(len({item["backfill_pid"] for item in writers}), 1, "writers overlapped the same migration worker")
    equal(len({item["writer_txid"] for item in writers}), 2, "writers used distinct write transactions")
    equal(all(item["backfill_open_transaction"] and item["committed"] for item in writers), True,
          "both writer commits completed while the backfill was open")
    equal(report["resume_steps"], [
        {"checkpoint": 12, "rows_written": 6, "state": "active"},
        {"checkpoint": 18, "rows_written": 6, "state": "active"},
        {"checkpoint": 24, "rows_written": 5, "state": "complete"},
    ], "resumed from the committed cursor and skipped the pending application-owned row")
    equal(report["initial_run_final"], {"checkpoint": 24, "work_count": 24, "state": "complete", "journal_rows": 23},
          "23 journal writes excluding the pending application-owned row")
    equal(report["rollback"], {"rows_restored": 22, "state": "rolled_back"}, "rollback restored only its 22 surviving writes")
    equal(report["rollback_repeat"], {"rows_restored": 0, "state": "rolled_back"}, "second rollback is idempotent")
    equal(report["replay_cohort"], {"work_count": 22}, "replay excludes the three application-owned amounts")
    equal(report["replay_steps"], [
        {"checkpoint": 6, "rows_written": 6, "state": "active"},
        {"checkpoint": 12, "rows_written": 6, "state": "active"},
        {"checkpoint": 18, "rows_written": 6, "state": "active"},
        {"checkpoint": 22, "rows_written": 4, "state": "complete"},
    ], "replayed four batches")
    equal(report["repeat_step"], {"checkpoint": 22, "rows_written": 0, "state": "complete"}, "completed run replays no rows")
    equal(report["replay_run_final"], {"checkpoint": 22, "work_count": 22, "state": "complete", "journal_rows": 22},
          "repeat did not grow the journal")
    equal(report["summaries"]["resumed"], report["summaries"]["replayed"], "resume and replay same business hashes and cents")

    swap = report["same_total_swap"]
    equal(swap["changed_keys"], MUTATED_KEYS, "identified both swapped keys")
    equal(swap["replayed_summary"], report["summaries"]["replayed"], "swap control starts at the replayed state")
    replica = {key: dict(row) for key, row in expected["replayed"].items()}
    first, second = [replica[key] for key in MUTATED_KEYS]
    first["reporting_cents"], second["reporting_cents"] = second["reporting_cents"], first["reporting_cents"]
    equal(swap["mutated_summary"], summarize(list(replica.values())), "keyed mutation fingerprint matches independent swap")
    equal(swap["mutated_summary"]["reporting_cents"], swap["replayed_summary"]["reporting_cents"], "swap kept group cents")
    equal(swap["mutated_summary"]["row_sha256"] != swap["replayed_summary"]["row_sha256"], True, "swap differs by keyed hash")
    equal(report["conflict_control"], {"rejected": True, "unchanged_snapshot": True, "run_state": "complete"},
          "unsafe rollback rejected atomically")
    equal(report["second_active_run_rejected"], True, "one active migration enforced by database")
    equal(report["owned_container_removed"], True, "temporary container removed")
    for rel, value in report["source_sha256"].items():
        equal(value, sha256((root / rel).read_bytes()).hexdigest(), "source hash for " + rel)
    equal(set(report["source_sha256"]), {"sample/orders.csv", "sql/backfill.sql", "sql/schema.sql"}, "all source hashes")
    equal(all(math.isfinite(elapsed) and elapsed > 0 for elapsed in report["timing_ms"].values()), True, "positive measured times")
