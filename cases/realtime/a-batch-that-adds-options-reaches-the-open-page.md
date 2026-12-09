# realtime/a-batch-that-adds-options-reaches-the-open-page

**T8852** — fixed in `42acd48e4`.

## What the user sees

Someone pastes or imports several rows into a table, and a select column gains a new option on the fly. Everyone with the table open keeps seeing the old option list: the new option is missing from the column's choices and from its filter until they reload. The rows themselves arrive; only the column is stale.

## What the checkpoint asserts

After one `POST /table/{tableId}/record` with `typecast: true` creates two rows - one writing the new single select value `blocked`, the other adding the new multiple select value `urgent` - a client subscribed to each column's document sees its options become `todo, done, blocked` and `todo, done, urgent` within 20 seconds, with no client error. The update for the column used to go out without the column's version, so the client discarded it as an old op and the list never changed.

## What the fixture has to hold

One table created for the run in the seed base and dropped afterwards, with a single select and a multiple select that both offer `todo` and `done`. A first batch of two rows that uses only existing options must be served by v2 `createRecord`; it takes the same create path without adding an option. Both column subscriptions must show exactly `todo, done` before the checkpoint. The batch under test carries two rows, each adding an option to a different column, so one request has to version two columns.
