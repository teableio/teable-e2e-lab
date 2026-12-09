import { defineBugCase } from "../../framework/types";

// T8831: Converting a rollup to an ordinary number or text field emptied the
// values the rollup had shown.
export default defineBugCase({
  id: "field/a-rollup-converted-to-a-plain-field-keeps-its-values",
  title: "A rollup converted to a plain field keeps its values",
  runner: "rollup-conversion-keeps-values",
  timeoutMs: 180_000,
  bug: {
    issue: "T8831",
    status: "fixed",
    sourceCommits: ["fb1754f4d"],
  },
  config: {
    baseId: "seed-base",
    tableNamePrefix: "e2e-lab-rollup-to-plain",
    name: "seed",
    score: 30,
  },
});
