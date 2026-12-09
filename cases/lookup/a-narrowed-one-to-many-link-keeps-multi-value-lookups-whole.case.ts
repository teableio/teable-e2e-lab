import { defineBugCase } from "../../framework/types";

// T8940: Narrowing a one-to-many link to one-to-one cut the lookups of
// multi-value columns down to one value, when a single-value lookup had been
// created first on the same link.
export default defineBugCase({
  id: "lookup/a-narrowed-one-to-many-link-keeps-multi-value-lookups-whole",
  title: "Narrowing a one-to-many link keeps multi-value lookups whole",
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
    from: "oneMany",
    to: "oneOne",
    sourceName: "Source",
    tags: ["Red", "Blue"],
    formulaSuffix: "-ok",
  },
});
