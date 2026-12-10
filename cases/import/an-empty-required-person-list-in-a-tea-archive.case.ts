import { defineBugCase } from "../../framework/types";

// T8764: a .tea archive whose required multi-person column held an empty list
// in a row could not be imported - the empty list was read as "no value" and
// written into a column that must be filled in.
export default defineBugCase({
  id: "import/an-empty-required-person-list-in-a-tea-archive",
  title:
    "A .tea archive with an empty list in a required person column imports",
  runner: "dottea-import-required-empty-users",
  timeoutMs: 240_000,
  bug: {
    issue: "T8764",
    status: "fixed",
    sourceCommits: ["ba7f802e1"],
  },
  config: {
    baseId: "own-space",
    namePrefix: "e2e-lab-tea-empty-users",
    keptRowName: "Task with an owner",
    emptiedRowName: "Task with an empty list",
  },
});
