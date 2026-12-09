import { defineBugCase } from "../../framework/types";

// T8667: With a checkbox or date group collapsed, the totals under a selection
// were taken over different rows from the ones the grid showed.
export default defineBugCase({
  id: "aggregation/selection-totals-leave-out-a-collapsed-group",
  title: "Selection totals leave out a collapsed checkbox or date group",
  runner: "collapsed-group-selection-aggregation",
  timeoutMs: 180_000,
  bug: {
    issue: "T8667",
    status: "fixed",
    sourceCommits: ["7e9d82817"],
  },
  config: {
    baseId: "seed-base",
    tableNamePrefix: "e2e-lab-collapsed-totals",
    timeZone: "Asia/Shanghai",
    rows: [
      { title: "a1", amount: 1, done: true, due: "2026-11-12T16:30:00.000Z" },
      { title: "a2", amount: 2, due: "2026-11-13T15:30:00.000Z" },
      { title: "b1", amount: 4, done: true, due: "2026-11-13T16:30:00.000Z" },
      { title: "b2", amount: 8 },
      { title: "c1", amount: 16, due: "2026-11-14T16:30:00.000Z" },
    ],
    scenarios: [
      {
        groupBy: "Due",
        collapsedValue: "2026-11-12T16:00:00.000Z",
        visibleTitles: ["b1", "b2", "c1"],
        sum: 28,
      },
      {
        groupBy: "Due",
        collapsedValue: null,
        visibleTitles: ["a1", "a2", "b1", "c1"],
        sum: 23,
      },
      {
        groupBy: "Done",
        collapsedValue: null,
        visibleTitles: ["a1", "b1"],
        sum: 5,
      },
      {
        groupBy: "Done",
        collapsedValue: true,
        visibleTitles: ["a2", "b2", "c1"],
        sum: 26,
      },
    ],
  },
});
