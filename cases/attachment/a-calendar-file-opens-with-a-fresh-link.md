# attachment/a-calendar-file-opens-with-a-fresh-link

**T8895** — fixed in `a18c45df5`.

## What the user sees

In a calendar view, a row's file shows a broken thumbnail and does not open. The same row read through the grid opens its file fine. The calendar handed back the download link stored with the file, which had long expired, instead of a fresh one.

## What the checkpoint asserts

Reading the calendar's day collection from 2025-01-01 to 2025-01-03 returns the row dated 2025-01-02, and its file carries a non-empty download link that is not the expired one it was stored with.

## What the fixture has to hold

One table created for the run in the seed base and dropped afterwards: a row with a date of 2025-01-02 and one uploaded text file. Its stored cell is then rewritten with the database (setup only) so the saved link is `https://storage.invalid/expired`, because a link signed at upload does not expire within a test run. Before the checkpoint, the record read must show the row with its file (served by v2 `getRecords`), and a calendar read over an empty range in 2030 must be served by v2 `getCalendarDailyCollection`. The empty range is used for routing so the range under test is never read, and never cached, before the checkpoint.
