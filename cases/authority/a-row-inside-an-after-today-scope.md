# authority/a-row-inside-an-after-today-scope

**T8910** — fixed in `f359a79b3`.

## What the user sees

A base owner limits a role to rows whose deadline is after today. The member holding that role sees the right row in their list, but every column of it is blank, and editing it is refused with "Record write target includes rows outside the allowed scope". Relative dates ("today", "tomorrow", "this month", ...) store the word rather than a day; choosing the rows worked the day out, but blanking columns and checking edits did not, and treated every row as outside the scope.

## What the checkpoint asserts

The member's list row for the future deadline has its Name, Deadline and Note filled in; editing its Note answers 200 with the new value; editing the row whose deadline was two days ago still answers 403. The last one is the control: a scope that stopped applying fails it.

## What the fixture has to hold

A space and base built for the run with the authority matrix on, and the shared restricted person invited as an editor and given one role whose row filter is `Deadline isAfter today` (Asia/Shanghai). The table has two rows, deadlines two days after and two days before the moment the case runs, so they sit on either side of today in every time zone. Setup checks, as the member, that the list returns exactly the future row and was served by v2 `getRecords`; that part was right before the fix too. Everything is torn down with the space.
