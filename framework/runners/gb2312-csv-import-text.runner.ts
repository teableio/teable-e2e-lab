import { createReadStream } from "node:fs";
import { unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { FieldKeyType, FieldType } from "@teable/core";
import {
  analyzeFile as apiAnalyzeFile,
  importTableFromFile as apiImportTableFromFile,
  getRecords as apiGetRecords,
  getSignature as apiGetSignature,
  inplaceImportTableFromFile as apiInplaceImport,
  notify as apiNotify,
  uploadFile as apiUploadFile,
  SUPPORTEDTYPE,
  UploadType,
} from "@teable/openapi";
import { createTable, permanentDeleteTable } from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  Gb2312CsvImportTextCaseConfig,
} from "../types";

// A CSV saved in the GB2312 encoding, as spreadsheet tools on Chinese-language
// systems still write it -> import it, both as a new table and appended to an
// existing one -> checkpoint: every cell reads the text the import preview
// showed.
//
// The preview already decoded the file correctly, so the column names looked
// right. The import itself read the same bytes as UTF-8 and wrote replacement
// characters into every Chinese cell, in both entry points. The damage was
// persisted: re-reading the file later could not bring the text back.

type Row = Record<string, string>;

const readRows = async (tableId: string, take: number): Promise<Row[]> => {
  const response = await apiGetRecords(tableId, {
    fieldKeyType: FieldKeyType.Name,
    take,
  });
  return response.data.records.map(
    (record: { fields: Record<string, unknown> }) =>
      Object.fromEntries(
        Object.entries(record.fields).map(([key, value]) => [
          key,
          String(value),
        ]),
      ),
  );
};

export const runGb2312CsvImportTextCase = async (
  bugCase: BugCaseFor<"gb2312-csv-import-text">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: Gb2312CsvImportTextCaseConfig = bugCase.config;
  const baseId = globalThis.testConfig.baseId;
  const suffix = `${config.tableNamePrefix}-${context.runId}`;
  const csvPath = join(tmpdir(), `e2e-lab-gb2312-${context.runId}.csv`);
  const createdTableIds: string[] = [];

  try {
    const bytes = Buffer.from(config.gb2312CsvBase64, "base64");
    // The bytes are not valid UTF-8; if they were, the case could not tell a
    // decoder that sniffs the encoding from one that assumes UTF-8.
    if (!new TextDecoder("utf-8").decode(bytes).includes("\uFFFD")) {
      throw new Error("the fixture bytes decode cleanly as UTF-8");
    }
    const expected: Row[] = config.rows.map((row) =>
      Object.fromEntries(
        config.headers.map((header, index) => [header, row[index]]),
      ),
    );

    await writeFile(csvPath, bytes);
    const signature = await apiGetSignature(
      {
        type: UploadType.Import,
        contentLength: bytes.length,
        contentType: "text/csv",
      },
      undefined,
    );
    await apiUploadFile(
      signature.data.token,
      createReadStream(csvPath),
      signature.data.requestHeaders,
    );
    const notified = await apiNotify(
      signature.data.token,
      undefined,
      `e2e-lab-gb2312-${context.runId}.csv`,
    );
    const attachmentUrl = notified.data.presignedUrl;
    if (!attachmentUrl) {
      throw new Error("the uploaded sheet has no presigned URL");
    }

    // Fixture verification: the preview reads the header row correctly. That
    // part was never broken, and it is what the import is asked to keep.
    const analyzed = await apiAnalyzeFile({
      attachmentUrl,
      fileType: SUPPORTEDTYPE.CSV,
    });
    const worksheetKey = Object.keys(analyzed.data.worksheets)[0];
    if (!worksheetKey) {
      throw new Error("the analyzer found no worksheet in the uploaded CSV");
    }
    const previewHeaders = analyzed.data.worksheets[worksheetKey].columns.map(
      (column: { name: string }) => column.name,
    );
    if (JSON.stringify(previewHeaders) !== JSON.stringify(config.headers)) {
      throw new Error(
        `the preview shows the headers ${JSON.stringify(previewHeaders)}, expected ${JSON.stringify(config.headers)}`,
      );
    }

    // The table the rows are appended to, with the same column names.
    const existing = await createTable(baseId, {
      name: `${suffix}-append`,
      fields: config.headers.map((name, index) => ({
        name,
        type: FieldType.SingleLineText,
        ...(index === 0 ? { isPrimary: true } : {}),
      })),
      records: [],
    });
    createdTableIds.unshift(existing.id);
    const sourceColumnMap = Object.fromEntries(
      existing.fields.map((field: { id: string; name: string }) => [
        field.id,
        config.headers.indexOf(field.name),
      ]),
    );
    if (Object.values(sourceColumnMap).some((index) => index < 0)) {
      throw new Error(
        `the append table's columns do not match the headers: ${JSON.stringify(existing.fields.map((field: { name: string }) => field.name))}`,
      );
    }

    // Routing, on a read of the table the append lands in.
    const empty = await apiGetRecords(existing.id, {
      fieldKeyType: FieldKeyType.Name,
      take: 1,
    });
    const routing = assertServedByV2(empty.headers as Record<string, unknown>, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });
    if (empty.data.records.length !== 0) {
      throw new Error("the append table is not empty before the import");
    }

    const probe = await bugCheckpoint(
      "an-imported-gb2312-sheet-keeps-its-text",
      async () => {
        const created = await apiImportTableFromFile(baseId, {
          attachmentUrl,
          fileType: SUPPORTEDTYPE.CSV,
          worksheets: {
            [worksheetKey]: {
              name: `${suffix}-created`,
              columns: config.headers.map((name, sourceColumnIndex) => ({
                name,
                type: FieldType.SingleLineText,
                sourceColumnIndex,
              })),
              useFirstRowAsHeader: true,
              importData: true,
            },
          },
          tz: "UTC",
        });
        const createdId = created.data?.[0]?.id;
        if (!createdId) {
          throw new Error(
            `the import created no table: ${JSON.stringify(created.data)}`,
          );
        }
        createdTableIds.unshift(createdId);

        const appended = await apiInplaceImport(baseId, existing.id, {
          attachmentUrl,
          fileType: SUPPORTEDTYPE.CSV,
          insertConfig: {
            sourceWorkSheetKey: worksheetKey,
            excludeFirstRow: true,
            sourceColumnMap,
          },
        });

        const landed: Record<string, Row[]> = {};
        for (const [entry, tableId] of [
          ["new table", createdId],
          ["append", existing.id],
        ] as const) {
          const rows = await readRows(tableId, config.rows.length + 5);
          landed[entry] = rows;
          if (JSON.stringify(rows) !== JSON.stringify(expected)) {
            throw new Error(
              `the ${entry} import holds ${JSON.stringify(rows)}, expected ${JSON.stringify(expected)}` +
                (JSON.stringify(rows).includes("\uFFFD")
                  ? " - the text was decoded as UTF-8 and replaced"
                  : ""),
            );
          }
        }
        return {
          landed,
          createHeaders: created.headers as Record<string, unknown>,
          appendHeaders: appended.headers as Record<string, unknown>,
        };
      },
    );

    // Both imports must have been answered by v2. Checked after the
    // checkpoint: an import served elsewhere would have decoded the file
    // correctly and passed, so this is where that has to be caught.
    const createRouting = assertServedByV2(probe.createHeaders, {
      operation: "POST /import/{baseId}",
      feature: "importCsv",
    });
    const appendRouting = assertServedByV2(probe.appendHeaders, {
      operation: "PATCH /import/{baseId}/{tableId}",
      feature: "importRecords",
    });

    return {
      details: {
        routing,
        createRouting,
        appendRouting,
        landed: probe.landed,
      },
    };
  } finally {
    await unlink(csvPath).catch(() => undefined);
    for (const tableId of createdTableIds) {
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
