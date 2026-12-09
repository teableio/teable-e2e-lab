# table/a-table-mid-column-change-keeps-its-sidebar-place

**T8938** — fixed in `85e051600`.

## What the user sees

A table sits in a folder in the sidebar. While somebody, or an assistant, adds or converts its columns, the project changes in some other way and the sidebar is read again. The table disappears from its folder. A moment later it shows up again at the top level with a new entry, out of its folder and its place. Shares that pointed at its old entry stop working.

## What the checkpoint asserts

`GET /api/base/{baseId}/node/tree` still lists the table under the same entry id, inside its folder.

## What the fixture has to hold

A base created for the run in the seed space and deleted afterwards, holding a folder and a table created inside it through the sidebar API. The table is read once to prove it is served by v2. Then SQL writes the mark a column change holds while it runs. A real change holds that mark only for a moment, so the case writes it to look inside that moment every time. A second folder is created after the mark so the next sidebar read is built from scratch and not served from an earlier read. The mark is cleared again before the base is deleted.
