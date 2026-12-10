import { defineBugCase } from "../../framework/types";

// T8895: the calendar read returned each row's files exactly as stored, so a
// file saved a while ago came back with a download link that had expired - a
// broken thumbnail and a file that would not open - while the ordinary record
// read hands out a fresh link.
export default defineBugCase({
  id: "attachment/a-calendar-file-opens-with-a-fresh-link",
  title: "A file read through the calendar comes back with a fresh link",
  runner: "calendar-attachment-resigned",
  timeoutMs: 180_000,
  bug: {
    issue: "T8895",
    status: "fixed",
    sourceCommits: ["a18c45df5"],
  },
  config: {
    baseId: "seed-base",
    tableNamePrefix: "e2e-lab-calendar-file-link",
    due: "2025-01-02T00:00:00.000Z",
    rangeStart: "2025-01-01T00:00:00.000Z",
    rangeEnd: "2025-01-03T00:00:00.000Z",
    emptyRangeStart: "2030-01-01T00:00:00.000Z",
    emptyRangeEnd: "2030-01-03T00:00:00.000Z",
    expiredUrl: "https://storage.invalid/expired",
  },
});
