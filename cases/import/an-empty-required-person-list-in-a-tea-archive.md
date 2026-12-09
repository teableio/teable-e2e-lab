# import/an-empty-required-person-list-in-a-tea-archive

**T8764** — fixed in `ba7f802e1`.

## What the user sees

Importing an older .tea backup fails outright when a required column that holds several people has a row recorded as an empty list. Earlier versions wrote a cleared multi-person cell that way, so the backup looks perfectly ordinary and still cannot be brought back.

## What the checkpoint asserts

The import answers with success; the imported `Owners` column is still required and still holds several people; the table has both rows, the first still owned by the test user and the second with no owner (blank or an empty list). The import request is made before the checkpoint so its routing can be checked as v2 `importBase`; its status is judged inside.

## What the fixture has to hold

A space created for the run and deleted afterwards. Its source base has a Tasks table with a required multi-person `Owners` column, created before any row, and two rows both owned by the test user. Setup exports the base with its rows, checks the archived row file holds the owner for the second row, and rewrites that one cell to `[]` - the shape an older export recorded, which nothing in the app writes today. Only that cell changes.
