import { defineBugCase } from "../../framework/types";

// T8848: a CSV saved as GB2312 previewed correctly, but both the import that
// creates a table and the one that appends to a table read the bytes as UTF-8
// and stored replacement characters in every Chinese cell.
export default defineBugCase({
  id: "import/a-gb2312-sheet-keeps-its-chinese-text",
  title: "A GB2312 CSV imports with its Chinese text intact",
  runner: "gb2312-csv-import-text",
  timeoutMs: 180_000,
  bug: {
    issue: "T8848",
    status: "fixed",
    sourceCommits: ["7139319bf"],
  },
  config: {
    baseId: "seed-base",
    tableNamePrefix: "e2e-lab-gb2312-csv",
    // A 62-byte synthetic sheet in GB2312: a header row and two data rows,
    // with CRLF line endings. Decoded, it is exactly `headers` and `rows`.
    gb2312CsvBase64:
      "z9/Ct8P7s8Ys1MvQ0Mv+usUstdjQzg0K0Om5ubzXz98sMDAxLMa9tdgNCtDpubnS0s/fLDAwMizH8MHqDQo=",
    // Line name, tower number, terrain.
    headers: [
      "\u7EBF\u8DEF\u540D\u79F0",
      "\u8FD0\u884C\u5854\u53F7",
      "\u5730\u5F62",
    ],
    rows: [
      ["\u865A\u6784\u7532\u7EBF", "001", "\u5E73\u5730"],
      ["\u865A\u6784\u4E59\u7EBF", "002", "\u4E18\u9675"],
    ],
  },
});
