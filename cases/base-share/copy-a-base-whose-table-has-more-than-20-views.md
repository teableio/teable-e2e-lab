# base-share/copy-a-base-whose-table-has-more-than-20-views

**T8644** — fixed in `c95edcbad`.

## What the user sees

A table that has been used for a while has collected more than 20 views. Duplicating its base, or making a template from it, fails with a bare "Internal Server Error". A brand-new table may start with at most 20 views, but a table that already exists may hold up to 100. The copy wrongly checked the copied table against the new-table limit.

## What the checkpoint asserts

`POST /api/base/duplicate` succeeds, and the copied table lists the same views, with the same names in the same order, as the source table.

## What the fixture has to hold

A base created for the run in the seed space and deleted afterwards, with one table that gets grid views added through the API one at a time until it holds 22. Setup refuses to go on unless the count is exactly 22, which is more than 20. The template path checks tables the same way. It is not driven here because it needs the template feature. The second half of the same fix, which cleans up after a failed template extract, needs a failure injected inside the server, so it is not covered.
