# table/trash-a-table-with-no-live-columns

**T8767** — fixed in `4d26642b3`.

## What the user sees

A long-lived base holds a table whose columns were all deleted long ago, under rules that no longer exist. The table still sits in the sidebar, and deleting it fails with "Invalid FieldId", so the person has no way to get rid of it.

## What the checkpoint asserts

`DELETE /api/base/{baseId}/table/{tableId}` on the column-less table succeeds; the base's table list no longer holds it and still holds its healthy neighbour; the base's trash lists it; the neighbour's row still reads back. The delete request is made before the checkpoint so its routing can be checked as v2 `deleteTable`; its status is judged inside.

## What the fixture has to hold

A base created for the run in the seed space and deleted afterwards, with version history never turned on (a base keeping history refuses this delete on purpose, which is a different question). It holds a Healthy table and a Legacy table, one row each. Every column of Legacy is then marked deleted with SQL, dated 2020-01-01, because nothing a person can do today leaves a table without a primary column; setup checks none is left live. Cleanup gives the columns back before purging the base, so the purge cannot fail for an unrelated reason.
