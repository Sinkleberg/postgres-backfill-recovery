# PostgreSQL backfill recovery

![A transaction track shows a fictional PostgreSQL backfill resuming from checkpoint six after an interrupted batch.](evidence/cover.png)

[Open the offline report](index.html) · [View the high-resolution screenshot](evidence/recovery.png) · [Inspect the measured run](evidence/result.json)

This local PostgreSQL 17.11 demonstration backfills a signed cent amount on fictional wholesale sales and credits. It keeps leading-zero account and order keys, journals migration-owned changes, and handles application writes during the backfill.

## Verified result

| Phase | Observed result |
| --- | --- |
| First transaction committed | The checkpoint and journal show 6 of 24 original rows. |
| Second batch interrupted | The migration session reached row 12 inside its uncommitted transaction. Two independent application transactions committed while that session remained open. Terminating the session left checkpoint 6 and its journal intact. |
| Resumed from row 6 | The restarted worker reached completion and preserved the application amount written ahead of its cursor. |
| Selective rollback | Cleared 22 migration-owned amounts. Three application-owned amounts and the separate metadata edit survived. |
| Replayed and repeated | All 25 resulting business rows reconciled to **1,004,523 cents ($10,045.23)**, including seven credits. The completed-run repeat wrote zero rows and kept the same keyed hashes. |

A negative control swapped amounts on two distinct keys while keeping the total at $10,045.23. The key-by-key comparison detected both rows. Another control deliberately changed a migration-owned amount and proved the guarded rollback rejected the whole transaction. The database also rejected a second active migration.

## Five-minute check

1. Open [the report](index.html) in a browser. Compare the in-flight step with the first committed checkpoint. Confirm the durable cursor stayed at 6 when the session terminated.
2. Select **Migration updates rolled back**. Confirm that 22 migration-owned values cleared and the three application amounts survived.
3. In **Failure controls**, find the same-total swap and inspect keys `0001/000101` and `0001/000103`. Check the corresponding sale and credit in [the source](sample/orders.csv). The [structured receipt](evidence/result.json) records both the original and swapped control digests.
4. Select **Backfill replayed**. Verify 25 matched rows and zero extra writes on repeat.

## Reproduce the run

Use Windows, Python 3.12 or newer, an already-running local Docker Desktop Linux engine, and an already-cached `postgres:17` image. The Python orchestration uses the standard library and PostgreSQL's bundled `psql`. Cached image identity and the actual server version are in the run receipt.

From the project folder:

```text
python -B demo.py
python -B -m unittest -v
node browser-smoke.cjs
```

The demo starts one uniquely named disposable container, exercises the full flow, verifies the PostgreSQL results against an independent Decimal-based answer key, and checks that the container has been removed before writing the report. It requests one CPU, 384 MiB memory with no extra swap, 64 PIDs, tmpfs database storage, no host mounts or published ports, and `--network=none` with Unix-socket-only PostgreSQL. The local socket uses trust authentication inside that disposable container. The runner requires its existing local named-pipe context and never pulls an image.

Use `--output` to save a new run to scratch instead of replacing the packaged result files. Unit tests check the packaged live run receipt and try falsifying its checkpoint, row and concurrency evidence. The browser smoke opens the packaged report offline at desktop and mobile widths and refreshes the PNG and browser receipt. It defaults to the installed Codex Playwright modules and Chromium headless shell. For other local installs, set `BACKFILL_NODE_MODULES` and `BACKFILL_CHROMIUM` to their paths.

## Implementation and limits

- [Schema](sql/schema.sql) uses string keys and holds one active migration. [Backfill SQL](sql/backfill.sql) captures a bounded cohort, commits the row updates and cursor together, and uses the amount and its migration owner as the rollback guard.
- Application writers in the demonstration update the original amount and the derived cents together, clearing migration ownership in the same transaction. A metadata-only write leaves the migration marker and its own fields intact. Deploying this pattern requires first updating the writers that touch the amount.
- [Independent checks](controls.py) derive every expected staged row from the CSV and literal application changes, with decimal arithmetic and keyed SHA-256. Hashes cover the business fields. Ownership and checkpoint metadata are checked separately.
- Timing came from one small local run and includes local command and verification-read overhead. The server stayed up when its worker session terminated. Machine or server failures, production workload, schema cutover, physical order deletion, multiple deployment versions and production latency remain untested.

## Three buyer-ready sentences

- I can build a PostgreSQL backfill that keeps a committed checkpoint and verifies row-level recovery with exact cents and stable business keys.
- In a fictional wholesale test, I preserved two concurrent application commits through a forced session stop and selective rollback.
- For a migration pilot, I can demonstrate restart, duplicate-safe replay and a same-total data error that an aggregate-only check would miss.
