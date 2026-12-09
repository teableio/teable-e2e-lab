import { defineBugCase } from "../../framework/types";

// T8823: importing a .tea archive with a table left out failed with a server
// error when a conditional lookup or rollup filtered, by number or by option,
// on a column that looked up into the missing table.
export default defineBugCase({
  id: "import/a-tea-archive-missing-a-filtered-table",
  title:
    "A .tea archive missing a table that summaries filter on imports and keeps their values",
  runner: "dottea-import-disconnected-conditions",
  timeoutMs: 300_000,
  bug: {
    issue: "T8823",
    status: "fixed",
    sourceCommits: ["cb56a508a"],
  },
  config: {
    baseId: "own-space",
    namePrefix: "e2e-lab-tea-disconnected",
    score: 19,
    threshold: 17,
    tag: "a",
  },
});
