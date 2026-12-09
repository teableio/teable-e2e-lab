import { defineBugCase } from "../../framework/types";

// T8770: Undoing the deletion of a view brought the view back but not the link
// limit that pointed at it, so the link picker kept offering every row.
export default defineBugCase({
  id: "undo/undoing-a-view-delete-restores-a-link-limit",
  title: "Undoing a view delete restores the link limited to that view",
  runner: "undo-view-delete-link-scope",
  timeoutMs: 180_000,
  bug: {
    issue: "T8770",
    status: "fixed",
    sourceCommits: ["5b96d7821"],
  },
  config: {
    baseId: "seed-base",
    tableNamePrefix: "e2e-lab-undo-view-link",
    includedTitle: "Included",
    excludedTitle: "Excluded",
  },
});
