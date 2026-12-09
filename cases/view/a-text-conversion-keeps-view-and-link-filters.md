# view/a-text-conversion-keeps-view-and-link-filters

**T8817** — fixed in `49f20b02f`.

## What the user sees

A view and a link field both filter on a long text column ("Note is empty"). The column is changed to single line text, or back. Both text types accept the same conditions, yet the condition on that column disappears from the view filter and from the link filter, so the view and the link picker show rows that were filtered out.

## What the checkpoint asserts

The Note column is converted to single line text and then back to long text. After each conversion: the saved view filter and the saved link filter still hold the `Note isEmpty` condition, the view's rows are only the matching row, and the link picker (`filterLinkCellCandidate`) offers only the matching row. All problems found are reported together.

## What the fixture has to hold

Two tables created for the run in the seed base and dropped afterwards. The target table has Note (long text), Num (number) and Sel (single select Open/Closed), and four rows: one that meets `Note is empty AND Num > 0 AND Sel is Open`, and three that each fail exactly one condition (Note written, Num 0, Sel Closed). A view on it and a one-way link field from the host table carry that same three-part filter. Before converting, both filters must hold the Note condition and both must select only the matching row; the "Note written" row is what leaks in when the Note condition is dropped.
