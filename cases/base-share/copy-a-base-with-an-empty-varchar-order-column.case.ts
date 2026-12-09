import { defineBugCase } from "../../framework/types";

// T8948: Duplicating a base failed with a server error when a link's order
// column was stored as text, as older bases still have it.
export default defineBugCase({
  id: "base-share/copy-a-base-with-an-empty-varchar-order-column",
  title: "A base whose link order column is an empty varchar can be duplicated",
  runner: "legacy-text-order-column-duplicate",
  timeoutMs: 240_000,
  bug: {
    issue: "T8948",
    status: "fixed",
    sourceCommits: ["2280cfc3d"],
  },
  config: {
    baseId: "own-space",
    baseNamePrefix: "e2e-lab-varchar-order",
    columnType: "varchar",
    orderValue: null,
    customerName: "Acme",
    status: "Pending",
  },
});
