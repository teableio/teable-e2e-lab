import { defineBugCase } from "../../framework/types";

// T8763: importing a .tea file turned every lookup through a link to a single
// row into a list, so "Paris" came back as ["Paris"] and the copy behaved
// differently from the base it was exported from.
export default defineBugCase({
  id: "import/a-single-value-lookup-stays-single-after-a-tea-import",
  title:
    "A lookup through a single-row link stays one value after a .tea import",
  runner: "dottea-import-lookup-multiplicity",
  timeoutMs: 240_000,
  bug: {
    issue: "T8763",
    status: "fixed",
    sourceCommits: ["ba7f802e1"],
  },
  config: {
    baseId: "own-space",
    namePrefix: "e2e-lab-tea-lookup",
    customerName: "Acme",
    city: "Paris",
    orderName: "Order 1",
    settleTimeoutMs: 15_000,
  },
});
