import { FieldKeyType, FieldType } from "@teable/core";
import { GET_RECORDS_URL, urlBuilder } from "@teable/openapi";
import { createTable } from "../../../utils/init-app";
import { withRestrictedPerson } from "../authority-matrix";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import type {
  AuthorityRelativeDateScopeCaseConfig,
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
} from "../types";

// A role that may only see rows whose deadline is after today -> the person
// holding it reads the table and edits the row they can see -> checkpoint: the
// row comes back with every column filled in, the edit is accepted, and the
// row before today is still refused.
//
// "After today", "today", "this month" and the like are relative dates: the
// filter stores the word, not a day, and the day is worked out when it runs.
// Choosing which rows the person gets did that. Two later steps did not: the
// one that blanks the columns of rows outside the person's scope, and the one
// that checks an edit stays inside it. Both compared the row against a fixed
// day that a relative filter never has, decided every row was outside, and so
// the person saw their own row with its columns empty and was refused when
// editing it - while the row list itself was right.
//
// The past row is the control: it must stay invisible and refused, so "the
// scope stopped applying" cannot pass.

const NAME_FIELD = "Name";
const DEADLINE_FIELD = "Deadline";
const NOTE_FIELD = "Note";
const DAY_MS = 24 * 60 * 60 * 1000;

export const runAuthorityRelativeDateScopeCase = async (
  bugCase: BugCaseFor<"authority-relative-date-scope">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: AuthorityRelativeDateScopeCaseConfig = bugCase.config;
  const suffix = `${config.namePrefix}-${context.runId}`;
  let person: Awaited<ReturnType<typeof withRestrictedPerson>> | undefined;
  let tableId = "";
  let futureId = "";
  let pastId = "";
  let fieldIds: Record<string, string> = {};

  // Whole days away from now, so the rows sit on either side of "today" in
  // every time zone at any hour the case runs.
  const now = Date.now();
  const futureDeadline = new Date(now + config.daysAway * DAY_MS).toISOString();
  const pastDeadline = new Date(now - config.daysAway * DAY_MS).toISOString();

  try {
    person = await withRestrictedPerson({
      namePrefix: config.namePrefix,
      runId: context.runId,
      buildTables: async (baseId) => {
        const table = await createTable(baseId, {
          name: suffix,
          fields: [
            {
              name: NAME_FIELD,
              type: FieldType.SingleLineText,
              isPrimary: true,
            },
            {
              name: DEADLINE_FIELD,
              type: FieldType.Date,
              options: {
                formatting: {
                  date: "YYYY-MM-DD",
                  time: "None",
                  timeZone: config.timeZone,
                },
              },
            },
            { name: NOTE_FIELD, type: FieldType.SingleLineText },
          ],
          records: [
            {
              fields: {
                [NAME_FIELD]: "Future",
                [DEADLINE_FIELD]: futureDeadline,
                [NOTE_FIELD]: config.visibleNote,
              },
            },
            {
              fields: {
                [NAME_FIELD]: "Past",
                [DEADLINE_FIELD]: pastDeadline,
                [NOTE_FIELD]: "hidden",
              },
            },
          ],
        });
        tableId = table.id;
        fieldIds = Object.fromEntries(
          table.fields.map((field: { id: string; name: string }) => [
            field.name,
            field.id,
          ]),
        );
        futureId = table.records[0]?.id ?? "";
        pastId = table.records[1]?.id ?? "";
        const deadlineId = fieldIds[DEADLINE_FIELD];
        if (!futureId || !pastId || !deadlineId || !fieldIds[NOTE_FIELD]) {
          throw new Error("the deadline table is not in place");
        }
        return [
          {
            tableId,
            recordFilter: {
              conjunction: "and",
              filterSet: [
                {
                  fieldId: deadlineId,
                  operator: config.operator,
                  value: { mode: config.mode, timeZone: config.timeZone },
                },
              ],
            },
          },
        ];
      },
    });
    const restricted = person;
    const noteId = fieldIds[NOTE_FIELD] as string;

    const read = () =>
      restricted.axios.get(urlBuilder(GET_RECORDS_URL, { tableId }), {
        params: { fieldKeyType: FieldKeyType.Name },
        validateStatus: () => true,
      });

    // Fixture verification, outside the checkpoint: the scope picks the right
    // row. That part was right before the fix too - which rows come back is
    // decided where the relative date is worked out; what the person sees in
    // them is the question.
    const before = await read();
    const routing = assertServedByV2(before.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });
    const beforeIds = ((before.data?.records ?? []) as { id: string }[]).map(
      (record) => record.id,
    );
    if (before.status !== 200 || beforeIds.join(",") !== futureId) {
      throw new Error(
        `the restricted person's list answered ${before.status} with ${JSON.stringify(beforeIds)}, ` +
          `expected only ${futureId} - the scope is not in place`,
      );
    }

    const probe = await bugCheckpoint(
      "a-row-inside-a-relative-date-scope-is-readable-and-writable",
      async () => {
        const row = (
          (before.data?.records ?? []) as {
            id: string;
            fields: Record<string, unknown>;
          }[]
        )[0];
        const fields = row?.fields ?? {};
        if (
          fields[NAME_FIELD] !== "Future" ||
          !fields[DEADLINE_FIELD] ||
          fields[NOTE_FIELD] !== config.visibleNote
        ) {
          throw new Error(
            `the row inside the scope reads ${JSON.stringify(fields)} - expected its Name, Deadline ` +
              `and Note (${JSON.stringify(config.visibleNote)}) filled in`,
          );
        }

        const patch = (recordId: string, value: string) =>
          restricted.axios.patch(
            `/table/${tableId}/record/${recordId}`,
            {
              fieldKeyType: FieldKeyType.Id,
              record: { fields: { [noteId]: value } },
            },
            { validateStatus: () => true },
          );

        const updated = await patch(futureId, config.updatedNote);
        const updatedNote = (
          updated.data as { fields?: Record<string, unknown> } | undefined
        )?.fields?.[noteId];
        if (updated.status !== 200 || updatedNote !== config.updatedNote) {
          throw new Error(
            `editing the row inside the scope answered ${updated.status}: ${JSON.stringify(updated.data)}`,
          );
        }

        const refused = await patch(pastId, "out-of-scope");
        if (refused.status !== 403) {
          throw new Error(
            `editing the row before today answered ${refused.status}: ${JSON.stringify(refused.data)} - ` +
              "expected 403, the scope must still hold",
          );
        }
        return { visibleFields: fields, refusedStatus: refused.status };
      },
    );

    return {
      details: { tableId, futureId, pastId, routing, ...probe },
    };
  } finally {
    if (person) {
      try {
        await person.cleanUp();
      } catch (error) {
        console.warn(
          `[e2e-lab] cleanup failed for ${bugCase.id}: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }
  }
};
