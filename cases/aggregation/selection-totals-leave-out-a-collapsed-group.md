# aggregation/selection-totals-leave-out-a-collapsed-group

**T8667** — fixed in `7e9d82817`.

## What the user sees

With a group collapsed in a grid grouped by a checkbox or a date, the sum and count under a selection do not match the rows on screen.

## What the checkpoint asserts

For each collapsed group, `GET /api/table/:tableId/aggregation/selection` returns the sum and the filled count of the amount column over exactly the rows the grid still shows: collapsing the 2026-11-13 date group leaves 28 over three rows, the empty date group 23 over four, the unchecked group 5 over two, and the checked group 26 over three.

## What the fixture has to hold

A table created for the run in the seed base and dropped afterwards, with five rows. The date column is shown in Asia/Shanghai, and two rows fall on 2026-11-13 there although one of them is still 2026-11-12 in UTC, so a group that is matched in the wrong time zone leaves out the wrong rows. Before the checkpoint, the grid itself must show the expected rows with each group collapsed.
