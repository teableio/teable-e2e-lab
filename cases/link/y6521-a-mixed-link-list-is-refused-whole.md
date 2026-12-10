# link/y6521-a-mixed-link-list-is-refused-whole

**T8810** — fixed in `e63e9460e`.

## What the user sees

An API client writes a link column with a list whose entries are not all the same kind — a name followed by a link object, a link object followed by a name — or with a link object whose id is empty. Instead of refusing the write, the product looked only at the first entry: a list starting with a name dropped the object and replaced the link with whatever the names matched, and a list starting with an object let the rest through unchecked, which is how a self-hosted database ended up holding links that point at nothing.

## What the checkpoint asserts

Starting from a row linked to "Beta" then "Alpha", three writes are sent to the link:

- `["Alpha", {id: Beta}]` with typecast,
- `[{id: Alpha}, "Beta"]` without typecast,
- `[{id: Alpha}, {id: ""}]` without typecast.

Each must answer 400, and after each the row must still read "Beta" then "Alpha", with their ids and titles. The failure message names the write, the server's answer and what the link held afterwards.

## What the fixture has to hold

Two tables created for the run in the seed base and dropped afterwards: a target table with rows "Alpha" and "Beta", and a source table with a many-row link to it showing the target's name. One source row is created linked to Beta then Alpha — the reverse of the target table's order, so a kept order is not an accident — and verified before the checkpoint. The names are ordinary on purpose: names starting with "rec" are read differently (T8794).
