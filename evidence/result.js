window.BACKFILL_RESULT = {
  "conflict_control": {
    "rejected": true,
    "run_state": "complete",
    "unchanged_snapshot": true
  },
  "durable_after_termination": {
    "checkpoint": 6,
    "journal_rows": 6,
    "state": "active",
    "work_count": 24
  },
  "durable_before_termination": {
    "checkpoint": 6,
    "journal_rows": 6,
    "state": "active",
    "work_count": 24
  },
  "fictional": true,
  "first_commit": {
    "checkpoint": 6,
    "rows_written": 6,
    "state": "active"
  },
  "independent_writers": [
    {
      "backfill_app": "migration-inflight",
      "backfill_open_transaction": true,
      "backfill_pid": 111,
      "committed": true,
      "name": "writer-existing",
      "writer_pid": 132,
      "writer_txid": 752
    },
    {
      "backfill_app": "migration-inflight",
      "backfill_open_transaction": true,
      "backfill_pid": 111,
      "committed": true,
      "name": "writer-late",
      "writer_pid": 131,
      "writer_txid": 751
    }
  ],
  "initial_cohort": {
    "work_count": 24
  },
  "initial_run_final": {
    "checkpoint": 24,
    "journal_rows": 23,
    "state": "complete",
    "work_count": 24
  },
  "monetary_unit": "USD cents",
  "owned_container_removed": true,
  "repeat_step": {
    "checkpoint": 22,
    "rows_written": 0,
    "state": "complete"
  },
  "replay_cohort": {
    "work_count": 22
  },
  "replay_run_final": {
    "checkpoint": 22,
    "journal_rows": 22,
    "state": "complete",
    "work_count": 22
  },
  "replay_steps": [
    {
      "checkpoint": 6,
      "rows_written": 6,
      "state": "active"
    },
    {
      "checkpoint": 12,
      "rows_written": 6,
      "state": "active"
    },
    {
      "checkpoint": 18,
      "rows_written": 6,
      "state": "active"
    },
    {
      "checkpoint": 22,
      "rows_written": 4,
      "state": "complete"
    }
  ],
  "resume_steps": [
    {
      "checkpoint": 12,
      "rows_written": 6,
      "state": "active"
    },
    {
      "checkpoint": 18,
      "rows_written": 6,
      "state": "active"
    },
    {
      "checkpoint": 24,
      "rows_written": 5,
      "state": "complete"
    }
  ],
  "rollback": {
    "rows_restored": 22,
    "state": "rolled_back"
  },
  "rollback_repeat": {
    "rows_restored": 0,
    "state": "rolled_back"
  },
  "runtime": {
    "cached_image_id": "sha256:3b0cda93be7c8dba2ed484d19393d93845dc3dafb88973e248ba8e6d99d784e1",
    "cpu_limit": 1,
    "database_storage": "tmpfs",
    "host_mounts": 0,
    "memory_limit_mib": 384,
    "network": "none",
    "pid_limit": 64,
    "postgres_version": "17.11 (Debian 17.11-1.pgdg13+2)",
    "published_ports": 0,
    "read_only_root": true,
    "unix_socket_only": true
  },
  "same_total_swap": {
    "changed_keys": [
      "0001/000101",
      "0001/000103"
    ],
    "mutated_summary": {
      "credit_rows": 7,
      "normalized_rows": 25,
      "reporting_cents": 1004523,
      "row_sha256": "88a1bb3e237179ebfc2e31159c25c6368ad9983e933f145a3b44c25f4f8f8369",
      "rows": 25,
      "source_cents": 1004523
    },
    "replayed_summary": {
      "credit_rows": 7,
      "normalized_rows": 25,
      "reporting_cents": 1004523,
      "row_sha256": "843b15f619546bd3a9e298fa5e488025fc1921a5b805de05fb71935add3f1d68",
      "rows": 25,
      "source_cents": 1004523
    }
  },
  "schema_version": 1,
  "second_active_run_rejected": true,
  "server_terminated_worker": true,
  "source_sha256": {
    "sample/orders.csv": "aac95956fb390d901da4a7a8b515ecd20a7a3bdc65781e6fc056cf7dd520b3a6",
    "sql/backfill.sql": "a8d29642e36dd42fbe13424b24559dee68a1eec559a30ee25afe0d7661d2ec96",
    "sql/schema.sql": "3b8ea5c4cc8e81ee6f227be7734a72d2120bf4b45699947fabf37813f8422c92"
  },
  "stages": {
    "after_termination": [
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-10.03",
        "note": "Freight adjustment",
        "order_key": "000099",
        "owner": null,
        "reporting_cents": -1003
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "198.40",
        "note": "Delivery window corrected",
        "order_key": "000101",
        "owner": "demo-initial",
        "reporting_cents": 19840
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "1299.99",
        "note": "Corrected shelving invoice",
        "order_key": "000102",
        "owner": null,
        "reporting_cents": 129999
      },
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-42.35",
        "note": "Returned inserts",
        "order_key": "000103",
        "owner": "demo-initial",
        "reporting_cents": -4235
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "650.80",
        "note": "Shipping carts",
        "order_key": "000104",
        "owner": "demo-initial",
        "reporting_cents": 65080
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "787.14",
        "note": "Bench supply kits",
        "order_key": "000105",
        "owner": "demo-initial",
        "reporting_cents": 78714
      },
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-199.70",
        "note": "Incorrect brackets",
        "order_key": "000106",
        "owner": "demo-initial",
        "reporting_cents": -19970
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "985.23",
        "note": "Packaging rolls",
        "order_key": "000107",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "420.50",
        "note": "Survey boards",
        "order_key": "000108",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "743.88",
        "note": "Floor liners",
        "order_key": "000201",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "credit",
        "legacy_total": "-18.28",
        "note": "Returned dividers",
        "order_key": "000202",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "93.85",
        "note": "Steel fasteners",
        "order_key": "000203",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "504.20",
        "note": "Bin racks",
        "order_key": "000204",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "879.99",
        "note": "Shop organizers",
        "order_key": "000205",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "credit",
        "legacy_total": "-65.90",
        "note": "Returned tool boxes",
        "order_key": "000206",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "20.00",
        "note": "Label guides",
        "order_key": "000207",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "609.41",
        "note": "Assembly stands",
        "order_key": "000208",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "313.52",
        "note": "Packaging frames",
        "order_key": "000301",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "credit",
        "legacy_total": "-123.04",
        "note": "Short shipment",
        "order_key": "000302",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "918.00",
        "note": "Mixing paddles",
        "order_key": "000303",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "776.60",
        "note": "Measuring guides",
        "order_key": "000304",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "credit",
        "legacy_total": "-90.71",
        "note": "Returned label stock",
        "order_key": "000305",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "245.53",
        "note": "Adjusted insert quantity",
        "order_key": "000306",
        "owner": null,
        "reporting_cents": 24553
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "637.80",
        "note": "Tote spacers",
        "order_key": "000307",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "510.40",
        "note": "Cable trays",
        "order_key": "000308",
        "owner": null,
        "reporting_cents": null
      }
    ],
    "checkpoint": [
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "198.40",
        "note": "Fulfillment totes",
        "order_key": "000101",
        "owner": "demo-initial",
        "reporting_cents": 19840
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "1320.01",
        "note": "Cross-dock shelving",
        "order_key": "000102",
        "owner": "demo-initial",
        "reporting_cents": 132001
      },
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-42.35",
        "note": "Returned inserts",
        "order_key": "000103",
        "owner": "demo-initial",
        "reporting_cents": -4235
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "650.80",
        "note": "Shipping carts",
        "order_key": "000104",
        "owner": "demo-initial",
        "reporting_cents": 65080
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "787.14",
        "note": "Bench supply kits",
        "order_key": "000105",
        "owner": "demo-initial",
        "reporting_cents": 78714
      },
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-199.70",
        "note": "Incorrect brackets",
        "order_key": "000106",
        "owner": "demo-initial",
        "reporting_cents": -19970
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "985.23",
        "note": "Packaging rolls",
        "order_key": "000107",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "420.50",
        "note": "Survey boards",
        "order_key": "000108",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "743.88",
        "note": "Floor liners",
        "order_key": "000201",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "credit",
        "legacy_total": "-18.28",
        "note": "Returned dividers",
        "order_key": "000202",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "93.85",
        "note": "Steel fasteners",
        "order_key": "000203",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "504.20",
        "note": "Bin racks",
        "order_key": "000204",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "879.99",
        "note": "Shop organizers",
        "order_key": "000205",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "credit",
        "legacy_total": "-65.90",
        "note": "Returned tool boxes",
        "order_key": "000206",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "20.00",
        "note": "Label guides",
        "order_key": "000207",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "609.41",
        "note": "Assembly stands",
        "order_key": "000208",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "313.52",
        "note": "Packaging frames",
        "order_key": "000301",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "credit",
        "legacy_total": "-123.04",
        "note": "Short shipment",
        "order_key": "000302",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "918.00",
        "note": "Mixing paddles",
        "order_key": "000303",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "776.60",
        "note": "Measuring guides",
        "order_key": "000304",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "credit",
        "legacy_total": "-90.71",
        "note": "Returned label stock",
        "order_key": "000305",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "231.77",
        "note": "Warehouse inserts",
        "order_key": "000306",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "637.80",
        "note": "Tote spacers",
        "order_key": "000307",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "510.40",
        "note": "Cable trays",
        "order_key": "000308",
        "owner": null,
        "reporting_cents": null
      }
    ],
    "repeated": [
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-10.03",
        "note": "Freight adjustment",
        "order_key": "000099",
        "owner": null,
        "reporting_cents": -1003
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "198.40",
        "note": "Delivery window corrected",
        "order_key": "000101",
        "owner": "demo-replay",
        "reporting_cents": 19840
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "1299.99",
        "note": "Corrected shelving invoice",
        "order_key": "000102",
        "owner": null,
        "reporting_cents": 129999
      },
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-42.35",
        "note": "Returned inserts",
        "order_key": "000103",
        "owner": "demo-replay",
        "reporting_cents": -4235
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "650.80",
        "note": "Shipping carts",
        "order_key": "000104",
        "owner": "demo-replay",
        "reporting_cents": 65080
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "787.14",
        "note": "Bench supply kits",
        "order_key": "000105",
        "owner": "demo-replay",
        "reporting_cents": 78714
      },
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-199.70",
        "note": "Incorrect brackets",
        "order_key": "000106",
        "owner": "demo-replay",
        "reporting_cents": -19970
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "985.23",
        "note": "Packaging rolls",
        "order_key": "000107",
        "owner": "demo-replay",
        "reporting_cents": 98523
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "420.50",
        "note": "Survey boards",
        "order_key": "000108",
        "owner": "demo-replay",
        "reporting_cents": 42050
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "743.88",
        "note": "Floor liners",
        "order_key": "000201",
        "owner": "demo-replay",
        "reporting_cents": 74388
      },
      {
        "account_key": "0002",
        "kind": "credit",
        "legacy_total": "-18.28",
        "note": "Returned dividers",
        "order_key": "000202",
        "owner": "demo-replay",
        "reporting_cents": -1828
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "93.85",
        "note": "Steel fasteners",
        "order_key": "000203",
        "owner": "demo-replay",
        "reporting_cents": 9385
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "504.20",
        "note": "Bin racks",
        "order_key": "000204",
        "owner": "demo-replay",
        "reporting_cents": 50420
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "879.99",
        "note": "Shop organizers",
        "order_key": "000205",
        "owner": "demo-replay",
        "reporting_cents": 87999
      },
      {
        "account_key": "0002",
        "kind": "credit",
        "legacy_total": "-65.90",
        "note": "Returned tool boxes",
        "order_key": "000206",
        "owner": "demo-replay",
        "reporting_cents": -6590
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "20.00",
        "note": "Label guides",
        "order_key": "000207",
        "owner": "demo-replay",
        "reporting_cents": 2000
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "609.41",
        "note": "Assembly stands",
        "order_key": "000208",
        "owner": "demo-replay",
        "reporting_cents": 60941
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "313.52",
        "note": "Packaging frames",
        "order_key": "000301",
        "owner": "demo-replay",
        "reporting_cents": 31352
      },
      {
        "account_key": "0003",
        "kind": "credit",
        "legacy_total": "-123.04",
        "note": "Short shipment",
        "order_key": "000302",
        "owner": "demo-replay",
        "reporting_cents": -12304
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "918.00",
        "note": "Mixing paddles",
        "order_key": "000303",
        "owner": "demo-replay",
        "reporting_cents": 91800
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "776.60",
        "note": "Measuring guides",
        "order_key": "000304",
        "owner": "demo-replay",
        "reporting_cents": 77660
      },
      {
        "account_key": "0003",
        "kind": "credit",
        "legacy_total": "-90.71",
        "note": "Returned label stock",
        "order_key": "000305",
        "owner": "demo-replay",
        "reporting_cents": -9071
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "245.53",
        "note": "Adjusted insert quantity",
        "order_key": "000306",
        "owner": null,
        "reporting_cents": 24553
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "637.80",
        "note": "Tote spacers",
        "order_key": "000307",
        "owner": "demo-replay",
        "reporting_cents": 63780
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "510.40",
        "note": "Cable trays",
        "order_key": "000308",
        "owner": "demo-replay",
        "reporting_cents": 51040
      }
    ],
    "replayed": [
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-10.03",
        "note": "Freight adjustment",
        "order_key": "000099",
        "owner": null,
        "reporting_cents": -1003
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "198.40",
        "note": "Delivery window corrected",
        "order_key": "000101",
        "owner": "demo-replay",
        "reporting_cents": 19840
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "1299.99",
        "note": "Corrected shelving invoice",
        "order_key": "000102",
        "owner": null,
        "reporting_cents": 129999
      },
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-42.35",
        "note": "Returned inserts",
        "order_key": "000103",
        "owner": "demo-replay",
        "reporting_cents": -4235
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "650.80",
        "note": "Shipping carts",
        "order_key": "000104",
        "owner": "demo-replay",
        "reporting_cents": 65080
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "787.14",
        "note": "Bench supply kits",
        "order_key": "000105",
        "owner": "demo-replay",
        "reporting_cents": 78714
      },
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-199.70",
        "note": "Incorrect brackets",
        "order_key": "000106",
        "owner": "demo-replay",
        "reporting_cents": -19970
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "985.23",
        "note": "Packaging rolls",
        "order_key": "000107",
        "owner": "demo-replay",
        "reporting_cents": 98523
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "420.50",
        "note": "Survey boards",
        "order_key": "000108",
        "owner": "demo-replay",
        "reporting_cents": 42050
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "743.88",
        "note": "Floor liners",
        "order_key": "000201",
        "owner": "demo-replay",
        "reporting_cents": 74388
      },
      {
        "account_key": "0002",
        "kind": "credit",
        "legacy_total": "-18.28",
        "note": "Returned dividers",
        "order_key": "000202",
        "owner": "demo-replay",
        "reporting_cents": -1828
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "93.85",
        "note": "Steel fasteners",
        "order_key": "000203",
        "owner": "demo-replay",
        "reporting_cents": 9385
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "504.20",
        "note": "Bin racks",
        "order_key": "000204",
        "owner": "demo-replay",
        "reporting_cents": 50420
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "879.99",
        "note": "Shop organizers",
        "order_key": "000205",
        "owner": "demo-replay",
        "reporting_cents": 87999
      },
      {
        "account_key": "0002",
        "kind": "credit",
        "legacy_total": "-65.90",
        "note": "Returned tool boxes",
        "order_key": "000206",
        "owner": "demo-replay",
        "reporting_cents": -6590
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "20.00",
        "note": "Label guides",
        "order_key": "000207",
        "owner": "demo-replay",
        "reporting_cents": 2000
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "609.41",
        "note": "Assembly stands",
        "order_key": "000208",
        "owner": "demo-replay",
        "reporting_cents": 60941
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "313.52",
        "note": "Packaging frames",
        "order_key": "000301",
        "owner": "demo-replay",
        "reporting_cents": 31352
      },
      {
        "account_key": "0003",
        "kind": "credit",
        "legacy_total": "-123.04",
        "note": "Short shipment",
        "order_key": "000302",
        "owner": "demo-replay",
        "reporting_cents": -12304
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "918.00",
        "note": "Mixing paddles",
        "order_key": "000303",
        "owner": "demo-replay",
        "reporting_cents": 91800
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "776.60",
        "note": "Measuring guides",
        "order_key": "000304",
        "owner": "demo-replay",
        "reporting_cents": 77660
      },
      {
        "account_key": "0003",
        "kind": "credit",
        "legacy_total": "-90.71",
        "note": "Returned label stock",
        "order_key": "000305",
        "owner": "demo-replay",
        "reporting_cents": -9071
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "245.53",
        "note": "Adjusted insert quantity",
        "order_key": "000306",
        "owner": null,
        "reporting_cents": 24553
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "637.80",
        "note": "Tote spacers",
        "order_key": "000307",
        "owner": "demo-replay",
        "reporting_cents": 63780
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "510.40",
        "note": "Cable trays",
        "order_key": "000308",
        "owner": "demo-replay",
        "reporting_cents": 51040
      }
    ],
    "resumed": [
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-10.03",
        "note": "Freight adjustment",
        "order_key": "000099",
        "owner": null,
        "reporting_cents": -1003
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "198.40",
        "note": "Delivery window corrected",
        "order_key": "000101",
        "owner": "demo-initial",
        "reporting_cents": 19840
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "1299.99",
        "note": "Corrected shelving invoice",
        "order_key": "000102",
        "owner": null,
        "reporting_cents": 129999
      },
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-42.35",
        "note": "Returned inserts",
        "order_key": "000103",
        "owner": "demo-initial",
        "reporting_cents": -4235
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "650.80",
        "note": "Shipping carts",
        "order_key": "000104",
        "owner": "demo-initial",
        "reporting_cents": 65080
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "787.14",
        "note": "Bench supply kits",
        "order_key": "000105",
        "owner": "demo-initial",
        "reporting_cents": 78714
      },
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-199.70",
        "note": "Incorrect brackets",
        "order_key": "000106",
        "owner": "demo-initial",
        "reporting_cents": -19970
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "985.23",
        "note": "Packaging rolls",
        "order_key": "000107",
        "owner": "demo-initial",
        "reporting_cents": 98523
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "420.50",
        "note": "Survey boards",
        "order_key": "000108",
        "owner": "demo-initial",
        "reporting_cents": 42050
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "743.88",
        "note": "Floor liners",
        "order_key": "000201",
        "owner": "demo-initial",
        "reporting_cents": 74388
      },
      {
        "account_key": "0002",
        "kind": "credit",
        "legacy_total": "-18.28",
        "note": "Returned dividers",
        "order_key": "000202",
        "owner": "demo-initial",
        "reporting_cents": -1828
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "93.85",
        "note": "Steel fasteners",
        "order_key": "000203",
        "owner": "demo-initial",
        "reporting_cents": 9385
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "504.20",
        "note": "Bin racks",
        "order_key": "000204",
        "owner": "demo-initial",
        "reporting_cents": 50420
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "879.99",
        "note": "Shop organizers",
        "order_key": "000205",
        "owner": "demo-initial",
        "reporting_cents": 87999
      },
      {
        "account_key": "0002",
        "kind": "credit",
        "legacy_total": "-65.90",
        "note": "Returned tool boxes",
        "order_key": "000206",
        "owner": "demo-initial",
        "reporting_cents": -6590
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "20.00",
        "note": "Label guides",
        "order_key": "000207",
        "owner": "demo-initial",
        "reporting_cents": 2000
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "609.41",
        "note": "Assembly stands",
        "order_key": "000208",
        "owner": "demo-initial",
        "reporting_cents": 60941
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "313.52",
        "note": "Packaging frames",
        "order_key": "000301",
        "owner": "demo-initial",
        "reporting_cents": 31352
      },
      {
        "account_key": "0003",
        "kind": "credit",
        "legacy_total": "-123.04",
        "note": "Short shipment",
        "order_key": "000302",
        "owner": "demo-initial",
        "reporting_cents": -12304
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "918.00",
        "note": "Mixing paddles",
        "order_key": "000303",
        "owner": "demo-initial",
        "reporting_cents": 91800
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "776.60",
        "note": "Measuring guides",
        "order_key": "000304",
        "owner": "demo-initial",
        "reporting_cents": 77660
      },
      {
        "account_key": "0003",
        "kind": "credit",
        "legacy_total": "-90.71",
        "note": "Returned label stock",
        "order_key": "000305",
        "owner": "demo-initial",
        "reporting_cents": -9071
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "245.53",
        "note": "Adjusted insert quantity",
        "order_key": "000306",
        "owner": null,
        "reporting_cents": 24553
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "637.80",
        "note": "Tote spacers",
        "order_key": "000307",
        "owner": "demo-initial",
        "reporting_cents": 63780
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "510.40",
        "note": "Cable trays",
        "order_key": "000308",
        "owner": "demo-initial",
        "reporting_cents": 51040
      }
    ],
    "rolled_back": [
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-10.03",
        "note": "Freight adjustment",
        "order_key": "000099",
        "owner": null,
        "reporting_cents": -1003
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "198.40",
        "note": "Delivery window corrected",
        "order_key": "000101",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "1299.99",
        "note": "Corrected shelving invoice",
        "order_key": "000102",
        "owner": null,
        "reporting_cents": 129999
      },
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-42.35",
        "note": "Returned inserts",
        "order_key": "000103",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "650.80",
        "note": "Shipping carts",
        "order_key": "000104",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "787.14",
        "note": "Bench supply kits",
        "order_key": "000105",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-199.70",
        "note": "Incorrect brackets",
        "order_key": "000106",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "985.23",
        "note": "Packaging rolls",
        "order_key": "000107",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "420.50",
        "note": "Survey boards",
        "order_key": "000108",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "743.88",
        "note": "Floor liners",
        "order_key": "000201",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "credit",
        "legacy_total": "-18.28",
        "note": "Returned dividers",
        "order_key": "000202",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "93.85",
        "note": "Steel fasteners",
        "order_key": "000203",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "504.20",
        "note": "Bin racks",
        "order_key": "000204",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "879.99",
        "note": "Shop organizers",
        "order_key": "000205",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "credit",
        "legacy_total": "-65.90",
        "note": "Returned tool boxes",
        "order_key": "000206",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "20.00",
        "note": "Label guides",
        "order_key": "000207",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "609.41",
        "note": "Assembly stands",
        "order_key": "000208",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "313.52",
        "note": "Packaging frames",
        "order_key": "000301",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "credit",
        "legacy_total": "-123.04",
        "note": "Short shipment",
        "order_key": "000302",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "918.00",
        "note": "Mixing paddles",
        "order_key": "000303",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "776.60",
        "note": "Measuring guides",
        "order_key": "000304",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "credit",
        "legacy_total": "-90.71",
        "note": "Returned label stock",
        "order_key": "000305",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "245.53",
        "note": "Adjusted insert quantity",
        "order_key": "000306",
        "owner": null,
        "reporting_cents": 24553
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "637.80",
        "note": "Tote spacers",
        "order_key": "000307",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "510.40",
        "note": "Cable trays",
        "order_key": "000308",
        "owner": null,
        "reporting_cents": null
      }
    ],
    "seeded": [
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "198.40",
        "note": "Fulfillment totes",
        "order_key": "000101",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "1320.01",
        "note": "Cross-dock shelving",
        "order_key": "000102",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-42.35",
        "note": "Returned inserts",
        "order_key": "000103",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "650.80",
        "note": "Shipping carts",
        "order_key": "000104",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "787.14",
        "note": "Bench supply kits",
        "order_key": "000105",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "credit",
        "legacy_total": "-199.70",
        "note": "Incorrect brackets",
        "order_key": "000106",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "985.23",
        "note": "Packaging rolls",
        "order_key": "000107",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0001",
        "kind": "sale",
        "legacy_total": "420.50",
        "note": "Survey boards",
        "order_key": "000108",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "743.88",
        "note": "Floor liners",
        "order_key": "000201",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "credit",
        "legacy_total": "-18.28",
        "note": "Returned dividers",
        "order_key": "000202",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "93.85",
        "note": "Steel fasteners",
        "order_key": "000203",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "504.20",
        "note": "Bin racks",
        "order_key": "000204",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "879.99",
        "note": "Shop organizers",
        "order_key": "000205",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "credit",
        "legacy_total": "-65.90",
        "note": "Returned tool boxes",
        "order_key": "000206",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "20.00",
        "note": "Label guides",
        "order_key": "000207",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0002",
        "kind": "sale",
        "legacy_total": "609.41",
        "note": "Assembly stands",
        "order_key": "000208",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "313.52",
        "note": "Packaging frames",
        "order_key": "000301",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "credit",
        "legacy_total": "-123.04",
        "note": "Short shipment",
        "order_key": "000302",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "918.00",
        "note": "Mixing paddles",
        "order_key": "000303",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "776.60",
        "note": "Measuring guides",
        "order_key": "000304",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "credit",
        "legacy_total": "-90.71",
        "note": "Returned label stock",
        "order_key": "000305",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "231.77",
        "note": "Warehouse inserts",
        "order_key": "000306",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "637.80",
        "note": "Tote spacers",
        "order_key": "000307",
        "owner": null,
        "reporting_cents": null
      },
      {
        "account_key": "0003",
        "kind": "sale",
        "legacy_total": "510.40",
        "note": "Cable trays",
        "order_key": "000308",
        "owner": null,
        "reporting_cents": null
      }
    ]
  },
  "summaries": {
    "after_termination": {
      "credit_rows": 7,
      "normalized_rows": 8,
      "reporting_cents": 292978,
      "row_sha256": "7e21671ed73016cc4ad0e73ce517d47592c999e29be3ea0b8925cc255e800f53",
      "rows": 25,
      "source_cents": 1004523
    },
    "checkpoint": {
      "credit_rows": 6,
      "normalized_rows": 6,
      "reporting_cents": 271430,
      "row_sha256": "4bdf631db3d8d398e728c1d2f1aab2b50277d0415a907418b67871b66682b453",
      "rows": 24,
      "source_cents": 1006152
    },
    "repeated": {
      "credit_rows": 7,
      "normalized_rows": 25,
      "reporting_cents": 1004523,
      "row_sha256": "843b15f619546bd3a9e298fa5e488025fc1921a5b805de05fb71935add3f1d68",
      "rows": 25,
      "source_cents": 1004523
    },
    "replayed": {
      "credit_rows": 7,
      "normalized_rows": 25,
      "reporting_cents": 1004523,
      "row_sha256": "843b15f619546bd3a9e298fa5e488025fc1921a5b805de05fb71935add3f1d68",
      "rows": 25,
      "source_cents": 1004523
    },
    "resumed": {
      "credit_rows": 7,
      "normalized_rows": 25,
      "reporting_cents": 1004523,
      "row_sha256": "843b15f619546bd3a9e298fa5e488025fc1921a5b805de05fb71935add3f1d68",
      "rows": 25,
      "source_cents": 1004523
    },
    "rolled_back": {
      "credit_rows": 7,
      "normalized_rows": 3,
      "reporting_cents": 153549,
      "row_sha256": "f3190c1a4c019c40055bdcd429a7eabefb366a7d3321a171f6a7a092a70e4572",
      "rows": 25,
      "source_cents": 1004523
    },
    "seeded": {
      "credit_rows": 6,
      "normalized_rows": 0,
      "reporting_cents": 0,
      "row_sha256": "f42c6f4297d0ba12cd6124470c9115fe71191f5be3dbcf1b839f5f141cc8709c",
      "rows": 24,
      "source_cents": 1006152
    }
  },
  "timing_ms": {
    "replay_to_verified_read": 314.47,
    "resume_to_verified_read": 205.33,
    "rollback_to_verified_read": 214.03,
    "run_with_container_lifecycle": 4497.39,
    "terminate_to_durable_read": 313.04
  },
  "uncommitted_step": {
    "checkpoint": 12,
    "rows_written": 6,
    "state": "active"
  },
  "worker_exit_code": 2
};
