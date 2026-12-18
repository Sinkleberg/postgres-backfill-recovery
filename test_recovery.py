"""Independent fixture checks and tamper controls for the saved live database run."""

from copy import deepcopy
import json
import re
import unittest

from controls import business_hashes, compare_rows, summarize, verify
from demo import ROOT


def read_result():
    return json.loads((ROOT / "evidence/result.json").read_bytes())


class RecoveryEvidence(unittest.TestCase):
    def test_saved_postgres_receipt_against_independent_stage_expectations(self):
        verify(read_result(), ROOT)

    def test_literal_counts_and_cents_and_three_application_owned_amounts(self):
        report = read_result()
        self.assertEqual((24, 0, 6), tuple(report["summaries"]["seeded"][key] for key in
                         ("rows", "normalized_rows", "credit_rows")))
        self.assertEqual((25, 25, 7, 1004523, 1004523), tuple(report["summaries"]["replayed"][key] for key in
                         ("rows", "normalized_rows", "credit_rows", "source_cents", "reporting_cents")))
        rolled_back = report["stages"]["rolled_back"]
        self.assertEqual(
            [("0001", "000099", -1003), ("0001", "000102", 129999), ("0003", "000306", 24553)],
            [(row["account_key"], row["order_key"], row["reporting_cents"]) for row in rolled_back if row["reporting_cents"] is not None],
        )
        self.assertEqual(22, sum(row["reporting_cents"] is None for row in rolled_back))
        self.assertEqual("Delivery window corrected", rolled_back[1]["note"])

    def test_same_total_mutation_identifies_both_wrong_keys(self):
        records = read_result()["stages"]["replayed"]
        altered = deepcopy(records)
        altered[1]["reporting_cents"], altered[3]["reporting_cents"] = altered[3]["reporting_cents"], altered[1]["reporting_cents"]
        self.assertEqual(summarize(records)["reporting_cents"], summarize(altered)["reporting_cents"])
        self.assertEqual(["0001/000101", "0001/000103"], compare_rows(records, altered))
        self.assertNotEqual(business_hashes(records), business_hashes(altered))

    def test_tampered_data_and_a_checkpoint_jump_fail_verification(self):
        report = read_result()
        report["stages"]["replayed"][0]["reporting_cents"] = 1003
        with self.assertRaisesRegex(ValueError, "replayed matches independent source truth"):
            verify(report, ROOT)
        report = read_result()
        report["durable_after_termination"]["checkpoint"] = 12
        with self.assertRaisesRegex(ValueError, "checkpoint and journal survive termination"):
            verify(report, ROOT)

    def test_lost_application_write_and_duplicate_order_fail_verification(self):
        report = read_result()
        report["stages"]["rolled_back"][0]["reporting_cents"] = None
        with self.assertRaisesRegex(ValueError, "rolled_back matches independent source truth"):
            verify(report, ROOT)
        report = read_result()
        report["stages"]["replayed"].append(report["stages"]["replayed"][0])
        with self.assertRaisesRegex(ValueError, "Duplicate order key"):
            verify(report, ROOT)

    def test_falsified_writer_overlap_fails_verification(self):
        report = read_result()
        report["independent_writers"][0]["backfill_open_transaction"] = False
        with self.assertRaisesRegex(ValueError, "both writer commits completed while the backfill was open"):
            verify(report, ROOT)

    def test_browser_evidence_matches_actual_report_and_isolation(self):
        report = read_result()
        wrapped = (ROOT / "evidence/result.js").read_text(encoding="utf-8")
        self.assertRegex(wrapped, r"^window\.BACKFILL_RESULT = \{")
        self.assertEqual(report, json.loads(re.sub(r"^window\.BACKFILL_RESULT = |;\n\Z", "", wrapped)))
        self.assertEqual((1, 384, 64, "none", 0, 0, True, True), tuple(report["runtime"][key] for key in
                         ("cpu_limit", "memory_limit_mib", "pid_limit", "network",
                          "host_mounts", "published_ports", "unix_socket_only", "read_only_root")))
        self.assertTrue(report["owned_container_removed"])


if __name__ == "__main__":
    unittest.main()
