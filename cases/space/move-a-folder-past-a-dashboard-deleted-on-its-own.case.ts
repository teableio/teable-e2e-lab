import { defineBugCase } from "../../framework/types";

// T8918: Moving a folder to another project failed with "Dashboard not found"
// when a dashboard in it had just been deleted on its own.
export default defineBugCase({
  id: "space/move-a-folder-past-a-dashboard-deleted-on-its-own",
  title:
    "A folder moves to another project past a dashboard that was deleted on its own",
  runner: "trashed-dashboard-folder-move",
  timeoutMs: 240_000,
  bug: {
    issue: "T8918",
    status: "fixed",
    sourceCommits: ["c3725d662"],
  },
  config: {
    baseId: "own-space",
    baseNamePrefix: "e2e-lab-move-past-trash",
    folderName: "Reports",
    tableName: "Sales",
    dashboardName: "Weekly",
  },
});
