# field/a-rollup-converted-to-a-plain-field-keeps-its-values

**T8831** — fixed in `fb1754f4d`.

## What the user sees

Turning a rollup into a number or text field, usually to freeze its values, leaves the column empty.

## What the checkpoint asserts

A `sum({values})` rollup converted to a number field still reads 30, and a `concatenate({values})` rollup converted to a single line text field still reads "seed".

## What the fixture has to hold

Two tables created for the run in the seed base and dropped afterwards: a host row linked many-to-one to a row with the name "seed" and the score 30. Both rollups must show their values before they are converted.
