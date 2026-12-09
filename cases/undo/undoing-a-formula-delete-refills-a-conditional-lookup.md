# undo/undoing-a-formula-delete-refills-a-conditional-lookup

**T8887** — fixed in `8c0ca32f9`.

## What the user sees

A conditional lookup reads a formula column of another table. The formula column is deleted, so the lookup turns red and goes empty. Undo brings the formula column back and the lookup's error mark goes away, but the lookup stays empty instead of showing the value it showed before the delete.

## What the checkpoint asserts

After the delete is undone in the same window (`x-window-id` on both requests), undo answers `fulfilled`, the source row's formula reads `OMEGA_TAIL` again, the lookup carries no error mark, and the reader row's lookup reads `["OMEGA_TAIL"]` (polled for a short settle window).

## What the fixture has to hold

Two tables created for the run in the seed base and dropped afterwards. The source table has one row named `omega_tail` and a formula `UPPER(Name)`. The reader table has one row and a conditional lookup of that formula, filtered to source rows whose name is `omega_tail`. Before the delete the lookup must read `["OMEGA_TAIL"]`, and after the delete it must read empty — otherwise the undo would not prove a refill.
