import { defineBugCase } from "../../framework/types";

// T8940: Narrowing a many-to-many link to many-to-one cut the lookups of
// multi-value columns down to one value, when a single-value lookup had been
// created first on the same link.
export default defineBugCase({
  id: "lookup/y7298-a-narrowed-link-keeps-multi-value-lookups-whole",
  title: "Narrowing a many-to-many link keeps multi-value lookups whole",
  runner: "multi-value-lookup-narrowing",
  timeoutMs: 180_000,
  bug: {
    issue: "T8940",
    status: "fixed",
    sourceCommits: ["efe323ce6"],
  },
  config: {
    baseId: "seed-base",
    tableNamePrefix: "e2e-lab-narrowed-lookups",
    from: "manyMany",
    to: "manyOne",
    sourceName: "Source",
    tags: ["Red", "Blue"],
    formulaSuffix: "-ok",
  },
});
