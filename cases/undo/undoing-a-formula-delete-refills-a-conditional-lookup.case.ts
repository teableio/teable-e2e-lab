import { defineBugCase } from "../../framework/types";

// T8887: undoing the delete of a formula brought the formula back and cleared
// the error on the conditional lookup reading it, but the lookup stayed empty.
export default defineBugCase({
  id: "undo/undoing-a-formula-delete-refills-a-conditional-lookup",
  title:
    "Undoing a formula delete refills the conditional lookup that reads it",
  runner: "undo-field-delete-refills-conditional-lookup",
  timeoutMs: 180_000,
  bug: {
    issue: "T8887",
    status: "fixed",
    sourceCommits: ["8c0ca32f9"],
  },
  config: {
    baseId: "seed-base",
    tableNamePrefix: "e2e-lab-undo-cond-lookup",
    sourceName: "omega_tail",
    settleAttempts: 20,
    settleIntervalMs: 500,
  },
});
