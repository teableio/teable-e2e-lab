import { defineBugCase } from "../../framework/types";

// T8852: creating several rows at once with a value a select column did not
// offer yet adds that option, but the update pushed for the column went out
// without the column's version. Every open page dropped it as stale, so the
// new option was missing from the column's list and filter until a reload.
export default defineBugCase({
  id: "realtime/a-batch-that-adds-options-reaches-the-open-page",
  title: "Options added by a batch of new rows reach the open page",
  runner: "bulk-create-option-realtime",
  timeoutMs: 180_000,
  bug: {
    issue: "T8852",
    status: "fixed",
    sourceCommits: ["42acd48e4"],
  },
  config: {
    baseId: "seed-base",
    tableNamePrefix: "e2e-lab-batch-new-option",
    choices: ["todo", "done"],
    newStatus: "blocked",
    newTag: "urgent",
    subscribeTimeoutMs: 20_000,
    settleTimeoutMs: 20_000,
  },
});
