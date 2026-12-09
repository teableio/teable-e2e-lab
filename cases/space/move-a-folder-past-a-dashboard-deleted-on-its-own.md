# space/move-a-folder-past-a-dashboard-deleted-on-its-own

**T8918** — fixed in `c3725d662`.

## What the user sees

A folder holds a table and a dashboard. Somebody deletes the dashboard, then moves the folder to another project in the same space before the sidebar has been reloaded. The move fails with "Dashboard not found", and nothing moves. Apps, automations and routines in the same position used to move to the other project, while their trash entries stayed behind.

## What the checkpoint asserts

`PUT /api/base/{baseId}/node/{folderNodeId}/move` with `targetBaseId` succeeds. The table that was in the folder is then listed in the other project, and the deleted dashboard is still in the trash of the project it was deleted from.

## What the fixture has to hold

Two bases created for the run in the seed space and deleted afterwards. The source base has a folder made through the sidebar API, with a table and a dashboard inside it. The dashboard is deleted on its own with `DELETE /api/base/{baseId}/dashboard/{id}`, and setup checks that it is in the source project's trash. Between the delete and the move, nothing reads the sidebar. Reading it removes the deleted dashboard's leftover entry, so the move would not run into it.

This came in the same change as T8913, which removes leftovers from the trash after their project was permanently deleted. That half is not covered. Only the scheduled trash retention sweep reaches those entries: a person cannot delete them, because the project they belong to no longer exists. Building the state also takes rewriting which project an app belongs to.
