# undo/undoing-a-view-delete-restores-a-link-limit

**T8770** — fixed in `5b96d7821`.

## What the user sees

A link set to offer only the rows of one view offers every row after that view is deleted and the deletion is undone.

## What the checkpoint asserts

After the view is deleted and the deletion undone in the same window, the view exists again, the link is limited to it again, and the link picker (`filterLinkCellCandidate`) offers only the "Included" row. A second link with no limit still offers both rows.

## What the fixture has to hold

Two tables created for the run in the seed base and dropped afterwards. The target table has an "Included" row and an "Excluded" row and a view filtered to the first. Before the view is deleted, the limited picker must offer one row and the unrestricted picker both.
