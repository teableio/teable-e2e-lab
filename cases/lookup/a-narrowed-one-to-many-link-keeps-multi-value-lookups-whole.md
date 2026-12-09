# lookup/a-narrowed-one-to-many-link-keeps-multi-value-lookups-whole

**T8940** — fixed in `efe323ce6`.

## What the user sees

After a link is changed from one-to-many to one-to-one, a lookup of a multiple-select column shows only one of its options, as if the column held a single value.

## What the checkpoint asserts

After the link is narrowed, the multiple-select lookup is still a healthy multi-value field and reads both options. The lookup of a single-value text column and the lookup of a single-value formula become healthy single-value fields that read the source value.

## What the fixture has to hold

Two tables created for the run in the seed base and dropped afterwards. The source row has a name, two options in a multiple-select column and a formula over the name. The host row links to it through a one-way one-to-many link with three lookups, created with the single-value text lookup first, because the multi-value lookups after it on the same link are the ones that were cut down.
