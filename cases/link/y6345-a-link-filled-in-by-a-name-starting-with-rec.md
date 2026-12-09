# link/y6345-a-link-filled-in-by-a-name-starting-with-rec

**T8794** — fixed in `91b89615b`.

## What the user sees

A script or import fills a link column in by typing the linked row's name, with typecast on. For a row named "recipe" the write answers 400 (or, on the older engine, succeeds and leaves the link empty), while rows with ordinary names link fine. Any name that starts with "rec" is mistaken for a record id.

## What the checkpoint asserts

- Creating a row with typecast, with "recipe" typed into a one-row link and "recipe" plus "Contract A" typed into a many-row link, answers success and reads back linked to exactly those rows, in that order.
- Updating a row that already links to "Contract A" by id, typing "recipe" into both links, answers success and reads back linked to the "recipe" row only.

The failure message lists each write that was refused, with the server's answer, or each link that holds the wrong rows.

## What the fixture has to hold

Two tables created for the run in the seed base and dropped afterwards: a target table whose primary text column holds "recipe" and "Contract A", and a source table with a one-row link and a many-row link to it, both showing the target's name. One source row is seeded linked to "Contract A" by id, verified before the checkpoint, so the update has something to replace. The second name is ordinary on purpose: it shows the many-row link keeps the order of mixed names, not just the "rec" one.
