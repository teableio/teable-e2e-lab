import { defineBugCase } from "../../framework/types";

// T8767: an older table whose columns had all been deleted could not be moved
// to the trash - the request was refused with "Invalid FieldId", leaving a
// broken table in the sidebar with no way to remove it.
export default defineBugCase({
  id: "table/trash-a-table-with-no-live-columns",
  title: "A table with no live columns can be moved to the trash",
  runner: "fieldless-table-trash",
  timeoutMs: 180_000,
  bug: {
    issue: "T8767",
    status: "fixed",
    sourceCommits: ["4d26642b3"],
  },
  config: {
    baseId: "own-space",
    baseNamePrefix: "e2e-lab-fieldless-trash",
    healthyTitle: "Still here",
    legacyTitle: "Retain this title",
    columnsDeletedAt: "2020-01-01T00:00:00.000Z",
    settleTimeoutMs: 15_000,
  },
});
