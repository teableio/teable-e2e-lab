# import/a-tea-archive-missing-a-filtered-table

**T8823** — fixed in `cb56a508a`.

## What the user sees

A person imports a .tea archive that leaves out one table - a partial export, or a pruned backup. Lookups into the missing table become plain text holding their last values, which is expected. But when another table summarises rows by filtering on such a column with a number comparison ("greater than 17") or an option pick ("has any of a"), the whole import fails with a server error and nothing is imported.

## What the checkpoint asserts

The import answers with success. In the imported Summary table, `Matching` (conditional lookup filtered by `isGreater`) and `Matches by tag` (conditional rollup filtered by `hasAnyOf`) are plain text holding exactly what the archive recorded (the Kept row, and `"1"`). `Independent` (filter on Main's own Label) and `Present score` (`isNotEmpty` on the downgraded column, which still works on text) are still conditional rollups and both compute `1`. The last two are the control: turning every summary into text fails them. The import request is made before the checkpoint so its routing can be checked as v2 `importBase`; its status is judged inside.

## What the fixture has to hold

A space created for the run and deleted afterwards. Its source base has Ref (one row: score 19, tag `a`), Main (one row labelled Kept, linked many-to-one to Ref, with lookups of the score and the tags) and Summary (one row with the four summaries over Main). Setup exports the base with its rows, checks the archive recorded the Kept row for `Matching` and `1` for `Matches by tag`, then removes Ref from the archive: its table entry, its sidebar node and its row file.
