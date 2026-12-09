# table/a-folder-delete-takes-a-table-mid-column-change

**T8938** — fixed in `85e051600`.

## What the user sees

Somebody deletes a folder while a table inside it is in the middle of a column change. The folder goes to the trash, but the table does not. It stays in the project and turns up at the top level of the sidebar, and the trash entry for the folder does not hold it.

## What the checkpoint asserts

`DELETE /api/base/{baseId}/node/{folderNodeId}` succeeds, and `GET /api/trash/items?resourceType=folder&resourceId={folderId}` lists the table among what the deleted folder holds.

## What the fixture has to hold

A base created for the run in the seed space and deleted afterwards, holding a folder and a table created inside it through the sidebar API. The table is read once to prove it is served by v2. Then SQL writes the mark a column change holds while it runs. A real change holds that mark only for a moment, so the case writes it to make sure the delete lands inside that moment. The mark is cleared again before the base is deleted.
