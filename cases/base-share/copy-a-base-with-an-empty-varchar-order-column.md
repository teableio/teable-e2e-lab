# base-share/copy-a-base-with-an-empty-varchar-order-column

**T8948** — fixed in `2280cfc3d`.

## What the user sees

Duplicating an older base, or installing a template made from one, fails with a server error.

## What the checkpoint asserts

`POST /api/base/duplicate` with rows succeeds, and the copied order row still reads its text value and its link to the customer.

## What the fixture has to hold

A base created for the run in the seed space and deleted afterwards, with a Customers table and an Orders table linked many-to-one. The order column of that link is changed with SQL to varchar(255) holding only NULL, the way older bases still store it. Current bases store it as a number and nothing a person can do today produces the text column.
