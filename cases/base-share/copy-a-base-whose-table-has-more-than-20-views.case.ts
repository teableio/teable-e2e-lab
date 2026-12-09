import { defineBugCase } from "../../framework/types";

// T8644: Copying a base, or making a template from it, failed with a server
// error when one of its tables had grown past 20 views.
export default defineBugCase({
  id: "base-share/copy-a-base-whose-table-has-more-than-20-views",
  title: "A base whose table has more than 20 views can be duplicated",
  runner: "many-view-table-base-copy",
  timeoutMs: 300_000,
  bug: {
    issue: "T8644",
    status: "fixed",
    sourceCommits: ["c95edcbad"],
  },
  config: {
    baseId: "own-space",
    baseNamePrefix: "e2e-lab-many-views",
    viewCount: 22,
  },
});
