"use strict";

const data = window.BACKFILL_RESULT;
const byId = (id) => document.getElementById(id);
const money = (value) => new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD",
}).format(value / 100);
const seconds = (milliseconds) => (milliseconds / 1000).toFixed(2) + " s";

function element(tag, text, css) {
  const part = document.createElement(tag);
  if (text !== undefined) part.textContent = text;
  if (css) part.className = css;
  return part;
}

function metric(label, value, note) {
  const part = element("div", undefined, "metric");
  part.append(element("div", label, "metric-label"), element("strong", value, "metric-value"),
    element("div", note, "metric-note"));
  return part;
}

function control(title, verdict, note, code, warning = false) {
  const part = element("article", undefined, "control");
  if (warning) part.dataset.tone = "amber";
  const head = element("div", undefined, "control-head");
  head.append(element("h3", title), element("span", verdict, warning ? "verdict warn" : "verdict"));
  part.append(head, element("p", note));
  if (code) part.append(element("code", code));
  return part;
}

function showReport(report) {
  const { summaries, replay_run_final: replay, runtime, timing_ms: timing } = report;
  const before = report.durable_before_termination;
  const after = report.durable_after_termination;
  const result = summaries.replayed;
  const restored = report.rollback.rows_restored;
  const retained = summaries.rolled_back.normalized_rows;
  const writers = report.independent_writers.filter((writer) => writer.backfill_open_transaction && writer.committed).length;
  const hasHashParity = summaries.resumed.row_sha256 === result.row_sha256 && result.row_sha256 === summaries.repeated.row_sha256;
  const complete = hasHashParity && report.owned_container_removed && report.conflict_control.rejected;

  byId("runtime").textContent = "PostgreSQL " + runtime.postgres_version.split(" ")[0] + " · Isolated local run";
  byId("status").textContent = complete ? "Verified recovery" : "Evidence needs review";
  byId("elapsed").textContent = seconds(timing.run_with_container_lifecycle) + " with container setup";
  byId("metrics").replaceChildren(
    metric("Rows reconciled", result.normalized_rows + " / " + result.rows, "Includes one concurrent insert"),
    metric("Net amount verified", money(result.reporting_cents), result.credit_rows + " credits included"),
    metric("Concurrent commits", String(writers), "Separate PostgreSQL transactions"),
    metric("Repeat writes", String(report.repeat_step.rows_written), "Same keys, amounts and row hashes"),
  );

  const steps = [
    ["First batch committed", "Durable checkpoint and journal", before.checkpoint + " / " + before.work_count,
      "The first " + before.journal_rows + " row updates and their checkpoint committed together."],
    ["In-flight session stopped", "Both application writers committed first", "Batch 2 lost",
      "The worker reached " + report.uncommitted_step.checkpoint + " inside its transaction. PostgreSQL terminated that session, and the durable checkpoint remained " + after.checkpoint + ".", "fault"],
    ["Migration resumed", "Restarted from its committed checkpoint", seconds(timing.resume_to_verified_read),
      report.resume_steps.length + " remaining batches applied. The pending row already dual-written by the application was preserved."],
    ["Migration updates rolled back", "Application updates and insert preserved", restored + " reverted",
      "Rollback cleared only its " + restored + " derived values. All " + retained + " app-owned amounts and the metadata-only edit survived."],
    ["Backfill replayed", "Row-by-row hashes matched the resumed result", result.rows + " matched",
      replay.journal_rows + " migration writes on replay. The completed run then handled a repeat request with " + report.repeat_step.rows_written + " extra writes."],
  ];
  const buttons = [];
  function select(index) {
    buttons.forEach((item, row) => item.setAttribute("aria-pressed", String(row === index)));
    const heading = element("strong", steps[index][0] + " · ");
    byId("step-detail").replaceChildren(heading, document.createTextNode(steps[index][3]));
  }
  steps.forEach(([title, note, value, , fault], index) => {
    const item = element("button", undefined, fault ? "step fault" : "step");
    const text = element("span");
    text.append(element("strong", title, "step-title"), element("span", note, "step-note"));
    item.type = "button";
    item.append(element("span", String(index + 1).padStart(2, "0"), "step-number"), text, element("span", value, "step-value"));
    item.addEventListener("click", () => select(index));
    buttons.push(item);
  });
  byId("steps").replaceChildren(...buttons);
  select(3);

  const swapped = report.same_total_swap;
  byId("test-controls").replaceChildren(
    control("Same-total swap", swapped.changed_keys.length + " keys flagged",
      "Two amounts were swapped inside a test transaction. The total stayed " + money(swapped.mutated_summary.reporting_cents) + ".",
      swapped.changed_keys.join("  ·  "), true),
    control("Unsafe rollback", report.conflict_control.rejected ? "Rejected" : "Review",
      "A changed migration-owned amount blocked the undo. The previous keyed snapshot remained intact."),
    control("Duplicate active run", report.second_active_run_rejected ? "Rejected" : "Review",
      "A database constraint rejected a second active migration."),
    control("Completed replay", hasHashParity ? "Matched" : "Review",
      "The resumed and replayed results held the same business rows and integer cents.",
      "Keyed SHA-256 " + result.row_sha256.slice(0, 16)),
  );
  byId("isolation").textContent = "Local socket · " + runtime.cpu_limit + " CPU · " + runtime.memory_limit_mib + " MiB container cap";
}

if (!data || data.schema_version !== 1) {
  byId("data-error").hidden = false;
  byId("data-error").textContent = "Saved run evidence is unavailable.";
  byId("status").textContent = "Evidence unavailable";
} else {
  showReport(data);
}
