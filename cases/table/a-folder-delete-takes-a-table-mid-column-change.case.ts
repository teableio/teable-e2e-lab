import { defineBugCase } from "../../framework/types";

// T8938: Deleting a folder skipped a table that was in the middle of a column
// change, as if it were already gone; the table stayed and moved to the top.
export default defineBugCase({
  id: "table/a-folder-delete-takes-a-table-mid-column-change",
  title:
    "Deleting a folder takes a table in the middle of a column change to the trash",
  runner: "schema-change-table-node",
  timeoutMs: 240_000,
  bug: {
    issue: "T8938",
    status: "fixed",
    sourceCommits: ["85e051600"],
  },
  config: {
    baseId: "own-space",
    baseNamePrefix: "e2e-lab-schema-change-node",
    folderName: "Projects",
    tableName: "Tasks",
    observation: "folder-delete",
  },
});
