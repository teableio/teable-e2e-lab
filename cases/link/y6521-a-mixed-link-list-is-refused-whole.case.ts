import { defineBugCase } from "../../framework/types";

// T8810: a link list was judged by its first entry, so a list mixing names and
// link objects, or carrying an empty id, was half-applied or stored as links
// pointing at nothing instead of being refused.
export default defineBugCase({
  id: "link/y6521-a-mixed-link-list-is-refused-whole",
  title: "A malformed link list is refused and the link keeps its rows",
  runner: "link-mixed-entries-rejected",
  timeoutMs: 180_000,
  bug: {
    issue: "T8810",
    status: "fixed",
    sourceCommits: ["e63e9460e"],
  },
  config: {
    baseId: "seed-base",
    tableNamePrefix: "e2e-lab-link-mixed-list",
    // Ordinary names: a name starting with "rec" is read differently (T8794).
    firstTitle: "Alpha",
    secondTitle: "Beta",
  },
});
