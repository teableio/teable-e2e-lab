import { defineBugCase } from "../../framework/types";

// T8817: converting a column between long text and single line text dropped
// every view filter and link filter condition on it, so views and link
// pickers offered rows the user had filtered out.
export default defineBugCase({
  id: "view/a-text-conversion-keeps-view-and-link-filters",
  title:
    "Converting between long and single line text keeps view and link filters",
  runner: "text-conversion-keeps-view-and-link-filters",
  timeoutMs: 180_000,
  bug: {
    issue: "T8817",
    status: "fixed",
    sourceCommits: ["49f20b02f"],
  },
  config: {
    baseId: "seed-base",
    tableNamePrefix: "e2e-lab-text-convert-filters",
    matchName: "match",
  },
});
