# import/a-gb2312-sheet-keeps-its-chinese-text

**T8848** — fixed in `7139319bf`.

## What the user sees

A CSV exported by a spreadsheet tool on a Chinese-language system is saved as GB2312. The import dialog previews it correctly, column names and all, but after importing, every Chinese cell is a row of replacement characters. It happens both when the import creates a new table and when it appends to an existing one, and the broken text is what gets stored.

## What the checkpoint asserts

The sheet is imported twice from the same upload: once creating a new table (`POST /import/{baseId}`, first row as header, every column single line text) and once appended to an existing table (`PATCH /import/{baseId}/{tableId}`, first row excluded). Both tables then read exactly two rows, in order, whose cells equal the decoded text of the file - the Chinese line names and terrains, and the tower numbers `001` and `002` unchanged. After the checkpoint, both import responses must have been served by v2 (`importCsv` and `importRecords`); an import served elsewhere would decode the file correctly and pass for the wrong reason.

## What the fixture has to hold

A 62-byte synthetic GB2312 file, held in the case as base64, that does not decode cleanly as UTF-8. Its expected text is held as `\u` escapes because this repository is English-only. The analyzer's preview must already show the three Chinese headers, since the preview was never broken and is what the import has to match. One table created for the run with the same three column names receives the append; it must be empty and read through v2 `getRecords` before the checkpoint. Both tables are dropped afterwards.
