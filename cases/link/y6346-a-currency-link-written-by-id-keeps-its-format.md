# link/y6346-a-currency-link-written-by-id-keeps-its-format

**T8795** — fixed in `62d275716`.

## What the user sees

A table links to rows whose primary column is a number formatted as currency ($, two decimals). Linked by title, the link shows "$1000.50" and "$2.00". Linked by record id — what scripts, integrations and API clients send — the same link shows "1000.5" and "2" until a background refresh catches up, so the titles flip between the two depending on how the link was written.

## What the checkpoint asserts

The source row's link is cleared and then written by id two ways: as id objects without typecast, and as a comma-separated id string with typecast. After each, both the write's own answer and an immediate read of the row hold the two target rows in order with titles "$1000.50" and "$2.00". The failure message names the write and the titles it got.

The case runs under the production (hybrid) computed-update strategy. There the background refresh runs after the write answers, which is when the reporter saw the bare numbers; the runner refuses to run in a sync invocation.

## What the fixture has to hold

Two tables created for the run in the seed base and dropped afterwards: a target table whose primary column is a currency number holding 1000.5 and 2 (verified before the checkpoint), and a source table with one row and a many-row link to the targets. Both amounts read differently with and without formatting — one needs a padded decimal, one needs decimals added — and the runner refuses amounts that would not.
