import { FieldType } from "@teable/core";
import { uploadAttachment as apiUploadAttachment } from "@teable/openapi";
import { createTable, permanentDeleteTable } from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import { fixtureDb } from "../fixture-db";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  CalendarAttachmentResignedCaseConfig,
} from "../types";
import { describeResponse, isSuccess, rawRequest } from "./raw-api";

// A row with a date and an uploaded file, whose stored cell still carries the
// download link it was saved with, long expired -> read the calendar's day
// collection over the row's date -> checkpoint: the file in that row comes back
// with a fresh download link, not the expired one.
//
// A calendar view shows each day's rows with their files. The ordinary record
// read hands out a fresh link for every file, but the calendar read returned
// the cell exactly as stored, so an old row's file came back with a link that
// no longer opens: the thumbnail was broken and clicking the file failed.
//
// The stored link is aged with the database (setup only), because a link
// signed at upload does not expire within a test run.

const NAME_FIELD = "Name";
const DUE_FIELD = "Due";
const FILE_FIELD = "File";

type AttachmentItem = Record<string, unknown> & {
  id?: string;
  presignedUrl?: string;
};

export const runCalendarAttachmentResignedCase = async (
  bugCase: BugCaseFor<"calendar-attachment-resigned">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: CalendarAttachmentResignedCaseConfig = bugCase.config;
  const baseId = globalThis.testConfig.baseId;
  const suffix = `${config.tableNamePrefix}-${context.runId}`;
  let tableId = "";

  try {
    const table = await createTable(baseId, {
      name: suffix,
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
        { name: DUE_FIELD, type: FieldType.Date },
        { name: FILE_FIELD, type: FieldType.Attachment },
      ],
      records: [
        { fields: { [NAME_FIELD]: "with a file", [DUE_FIELD]: config.due } },
      ],
    });
    tableId = table.id;
    const fieldIdOf = (name: string) => {
      const id = table.fields.find(
        (field: { name: string }) => field.name === name,
      )?.id;
      if (!id) {
        throw new Error(`no ${name} column`);
      }
      return id;
    };
    const dueFieldId = fieldIdOf(DUE_FIELD);
    const fileFieldId = fieldIdOf(FILE_FIELD);
    const recordId = table.records[0]?.id as string | undefined;
    if (!recordId) {
      throw new Error(`Table ${tableId} has no row`);
    }

    const uploaded = await apiUploadAttachment(
      tableId,
      recordId,
      fileFieldId,
      Buffer.from(`file-${context.runId}`),
      { filename: "file.txt", contentType: "text/plain" },
    );
    const uploadedCell = uploaded.data.fields[fileFieldId] as
      | AttachmentItem[]
      | undefined;
    if (!uploadedCell?.[0]?.id) {
      throw new Error(
        `the upload landed as ${JSON.stringify(uploadedCell)}, expected one file`,
      );
    }

    // Fixture: the stored cell keeps the file, but its saved link is one that
    // has long stopped opening.
    const db = fixtureDb(context.app);
    const { schema, table: physical } = await db.physicalTable(tableId);
    const column = await db.physicalColumn(fileFieldId);
    const aged = JSON.stringify([
      {
        ...uploadedCell[0],
        presignedUrl: config.expiredUrl,
        smThumbnailUrl: undefined,
        lgThumbnailUrl: undefined,
      },
    ]);
    const written = await db.execute(
      `UPDATE "${schema}"."${physical}" SET "${column}" = $1::jsonb WHERE "__id" = $2`,
      aged,
      recordId,
    );
    if (written !== 1) {
      throw new Error(`aging the stored link touched ${written} rows`);
    }

    // Fixture verification and routing, on the record read the calendar is
    // compared against: the row is there with its file.
    const listed = await rawRequest<{
      records?: { id: string; fields: Record<string, unknown> }[];
    }>("GET", `/table/${tableId}/record?fieldKeyType=id`);
    if (!isSuccess(listed)) {
      throw new Error(`reading the table answered ${describeResponse(listed)}`);
    }
    const routing = assertServedByV2(listed.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });
    const listedCell = listed.data.records?.[0]?.fields[fileFieldId] as
      | AttachmentItem[]
      | undefined;
    if (listedCell?.[0]?.id !== uploadedCell[0].id) {
      throw new Error(
        `the row does not hold its file before the calendar read: ${JSON.stringify(listedCell)}`,
      );
    }

    const calendarUrl = (startDate: string, endDate: string) =>
      `/table/${tableId}/aggregation/calendar-daily-collection?${new URLSearchParams(
        {
          startDate,
          endDate,
          startDateFieldId: dueFieldId,
          endDateFieldId: dueFieldId,
        },
      ).toString()}`;

    // Routing for the calendar read itself, over a range with no rows, so the
    // range under test has never been read (and cached) before the checkpoint.
    const emptyRange = await rawRequest(
      "GET",
      calendarUrl(config.emptyRangeStart, config.emptyRangeEnd),
    );
    if (!isSuccess(emptyRange)) {
      throw new Error(
        `reading an empty calendar range answered ${describeResponse(emptyRange)}`,
      );
    }
    const calendarRouting = assertServedByV2(emptyRange.headers, {
      operation: "GET /table/{tableId}/aggregation/calendar-daily-collection",
      feature: "getCalendarDailyCollection",
    });

    const probe = await bugCheckpoint(
      "a-calendar-file-comes-back-with-a-fresh-link",
      async () => {
        const read = await rawRequest<{
          records?: { id: string; fields: Record<string, unknown> }[];
        }>("GET", calendarUrl(config.rangeStart, config.rangeEnd));
        if (!isSuccess(read)) {
          throw new Error(
            `reading the calendar answered ${describeResponse(read)}`,
          );
        }
        const row = read.data.records?.find((record) => record.id === recordId);
        if (!row) {
          throw new Error(
            `the calendar read does not include the row dated ${config.due}: ${describeResponse(read)}`,
          );
        }
        const cell = row.fields[fileFieldId] as AttachmentItem[] | undefined;
        const link = cell?.[0]?.presignedUrl;
        if (typeof link !== "string" || link.length === 0) {
          throw new Error(
            `the calendar returned the file with no download link: ${JSON.stringify(cell)}`,
          );
        }
        if (link === config.expiredUrl) {
          throw new Error(
            `the calendar returned the file with the expired link it was stored with (${link}); ` +
              "the record read hands out a fresh one",
          );
        }
        return { link };
      },
    );

    return {
      details: {
        tableId,
        routing,
        calendarRouting,
        freshLink: probe.link !== config.expiredUrl,
      },
    };
  } finally {
    if (tableId) {
      try {
        await permanentDeleteTable(baseId, tableId);
      } catch (error) {
        // Cleanup is the case's own housekeeping - the product did not fail.
        console.warn(
          `[e2e-lab] cleanup failed for ${bugCase.id} (table ${tableId}): ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }
  }
};
