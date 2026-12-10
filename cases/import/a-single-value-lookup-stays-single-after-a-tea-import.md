# import/a-single-value-lookup-stays-single-after-a-tea-import

**T8763** — fixed in `ba7f802e1`.

## What the user sees

After importing a .tea file, a lookup that showed one value in the original base (a customer's city, looked up through a link that points at a single customer) shows a list in the copy: `["Paris"]` instead of `Paris`. Formulas, filters and sorts built on that column then treat it as a list, so the copy quietly behaves differently from the base it was exported from.

## What the checkpoint asserts

The import answers with success. In the imported Orders table, `Customer City` (through a many-to-one link) is a lookup that is not marked as holding several values and reads `"Paris"`, and `Supplier Cities` (through a many-to-many link to the same customer) is still marked as holding several values and reads `["Paris"]`. The import request itself is made before the checkpoint so its routing can be checked as v2 `importBase`; its status is judged inside.

## What the fixture has to hold

A space created for the run and deleted afterwards. Its source base has Customers (one row, Acme in Paris) and Orders (one row) with two one-way links to Customers - one many-to-one, one many-to-many - and a lookup of City through each, both linked to Acme. Setup checks the source already reads one value and one list, then exports the base with its rows and imports the unmodified archive into the same space. The many-to-many lookup is the control: "every lookup became single" fails it.
