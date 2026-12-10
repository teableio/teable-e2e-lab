import { defineBugCase } from "../../framework/types";

// T8794: filling a link in by name failed when the name started with "rec"
// (such as "recipe"): the name was taken for a record id, so the write answered
// 400 and the row could not be linked by name.
export default defineBugCase({
  id: "link/y6345-a-link-filled-in-by-a-name-starting-with-rec",
  title: 'A link filled in by a name starting with "rec" holds that row',
  runner: "link-title-rec-prefix-typecast",
  timeoutMs: 180_000,
  bug: {
    issue: "T8794",
    status: "fixed",
    sourceCommits: ["91b89615b"],
  },
  config: {
    baseId: "seed-base",
    tableNamePrefix: "e2e-lab-link-rec-title",
    recPrefixedTitle: "recipe",
    plainTitle: "Contract A",
  },
});
