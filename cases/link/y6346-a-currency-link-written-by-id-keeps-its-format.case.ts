import { defineBugCase } from "../../framework/types";

// T8795: a link to rows whose primary column is a currency number showed
// "$1000.50" when written by title but the bare "1000.5" when written by id,
// until a background refresh caught up. Under the production (hybrid)
// computed-update strategy, where that refresh runs after the write answers.
export default defineBugCase({
  id: "link/y6346-a-currency-link-written-by-id-keeps-its-format",
  title: "A link written by id shows currency titles in their format",
  runner: "link-currency-title-by-id",
  timeoutMs: 180_000,
  computedUpdateMode: "hybrid",
  bug: {
    issue: "T8795",
    status: "fixed",
    sourceCommits: ["62d275716"],
  },
  config: {
    baseId: "seed-base",
    tableNamePrefix: "e2e-lab-currency-link-title",
    symbol: "$",
    precision: 2,
    // The report's amounts: one needs a padded decimal, one needs decimals added.
    amounts: [1000.5, 2],
  },
});
