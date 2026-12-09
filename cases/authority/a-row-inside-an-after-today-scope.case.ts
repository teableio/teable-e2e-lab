import { defineBugCase } from "../../framework/types";

// T8910: a member whose role only shows rows with a deadline after today saw
// their row with its columns blank, and was refused when editing it, because
// two checks compared the row against a fixed day a relative filter never has.
export default defineBugCase({
  id: "authority/a-row-inside-an-after-today-scope",
  title:
    "A row inside an 'after today' role scope is readable and editable by the member",
  runner: "authority-relative-date-scope",
  timeoutMs: 240_000,
  bug: {
    issue: "T8910",
    status: "fixed",
    sourceCommits: ["f359a79b3"],
  },
  config: {
    namePrefix: "e2e-lab-relative-date-scope",
    operator: "isAfter",
    mode: "today",
    timeZone: "Asia/Shanghai",
    daysAway: 2,
    visibleNote: "visible",
    updatedNote: "updated",
  },
});
