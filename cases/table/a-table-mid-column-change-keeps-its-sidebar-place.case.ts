import { defineBugCase } from "../../framework/types";

// T8938: Reading the sidebar while a table was in the middle of a column
// change dropped its entry; the table came back later outside its folder.
export default defineBugCase({
  id: "table/a-table-mid-column-change-keeps-its-sidebar-place",
  title:
    "A table in the middle of a column change keeps its place in its folder",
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
    observation: "tree",
  },
});
