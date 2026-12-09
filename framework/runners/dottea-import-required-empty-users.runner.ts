import { FieldKeyType, FieldType } from "@teable/core";
import {
  createBase,
  createField,
  createRecords,
  createSpace,
  createTable,
  getFields,
  permanentDeleteSpace,
} from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  DotTeaImportRequiredEmptyUsersCaseConfig,
} from "../types";
import {
  archivedCell,
  csvPathOf,
  exportArchive,
  importArchive,
  readArchiveCsv,
  stringifyCsv,
} from "./dottea-archive";
import { describeResponse, isSuccess, rawRequest } from "./raw-api";

// A .tea archive whose required multi-person column holds an empty list in one
// row -> import it -> checkpoint: the import succeeds, the column is still
// required, and both rows are there.
//
// Archives written by earlier versions record a cleared multi-person cell as
// an empty list rather than leaving it blank, so a person importing an older
// backup meets exactly this. The import read the empty list as "no value" and
// tried to write nothing into a column that must be filled in, and the whole
// import failed. The empty list is a value the column accepts; it has to come
// through as one.
//
// The archive is the product's own export of a base built for the run, with
// that one cell rewritten to an empty list - nothing a person can do in the
// app today stores it, which is why it is edited in rather than created.

const NAME_FIELD = "Name";
const OWNERS_FIELD = "Owners";
const TABLE_NAME = "Tasks";

interface FieldVo {
  id: string;
  name: string;
  dbFieldName: string;
  notNull?: boolean;
  isMultipleCellValue?: boolean;
}

export const runDotTeaImportRequiredEmptyUsersCase = async (
  bugCase: BugCaseFor<"dottea-import-required-empty-users">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: DotTeaImportRequiredEmptyUsersCaseConfig = bugCase.config;
  const suffix = `${config.namePrefix}-${context.runId}`;
  const userId = globalThis.testConfig.userId;
  let spaceId = "";

  try {
    spaceId = (await createSpace({ name: suffix })).id;
    const sourceBase = await createBase({ spaceId, name: `${suffix}-source` });
    const table = await createTable(sourceBase.id, {
      name: TABLE_NAME,
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
      ],
      records: [],
    });
    // Created before any row exists: a column can only be made required while
    // nothing could already be violating it.
    const owners = (await createField(table.id, {
      name: OWNERS_FIELD,
      type: FieldType.User,
      notNull: true,
      options: { isMultiple: true, shouldNotify: false },
    })) as FieldVo;
    const created = await createRecords(table.id, {
      fieldKeyType: FieldKeyType.Name,
      typecast: false,
      records: [config.keptRowName, config.emptiedRowName].map((name) => ({
        fields: { [NAME_FIELD]: name, [OWNERS_FIELD]: [{ id: userId }] },
      })),
    });
    const [keptRow, emptiedRow] = created.records;
    if (!keptRow || !emptiedRow) {
      throw new Error(
        `creating the two rows returned ${JSON.stringify(created)}`,
      );
    }

    const sourceRead = await rawRequest<{
      records?: { fields: Record<string, unknown> }[];
    }>("GET", `/table/${table.id}/record?fieldKeyType=name`);
    assertServedByV2(sourceRead.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });
    const sourceMeta = (await getFields(table.id)) as FieldVo[];
    const sourceOwners = sourceMeta.find((f) => f.id === owners.id);
    if (
      sourceOwners?.notNull !== true ||
      sourceOwners.isMultipleCellValue !== true ||
      sourceRead.data.records?.length !== 2
    ) {
      throw new Error(
        `the source column reads ${JSON.stringify(sourceOwners)} over ` +
          `${sourceRead.data.records?.length ?? 0} rows - expected a required multi-person column over 2 rows`,
      );
    }

    // The archive, with one required cell rewritten to an empty list.
    const archive = await exportArchive(sourceBase.id, context);
    const csv = readArchiveCsv(archive, table.id);
    const column = csv.header.indexOf(owners.dbFieldName);
    const idColumn = csv.header.indexOf("__id");
    const before = archivedCell(csv, emptiedRow.id, owners.dbFieldName);
    if (column < 0 || idColumn < 0 || !before?.includes(userId)) {
      throw new Error(
        `the archived row file has no person in ${owners.dbFieldName} for ${emptiedRow.id} ` +
          `(header ${JSON.stringify(csv.header)}, cell ${JSON.stringify(before)}) - the fixture is not in place`,
      );
    }
    for (const row of csv.rows) {
      if (row[idColumn] === emptiedRow.id) {
        row[column] = "[]";
      }
    }
    archive.entries.set(csvPathOf(table.id), stringifyCsv(csv));
    const edited = archivedCell(
      readArchiveCsv(archive, table.id),
      emptiedRow.id,
      owners.dbFieldName,
    );
    if (edited !== "[]") {
      throw new Error(
        `the rewritten archive holds ${JSON.stringify(edited)} for the emptied row`,
      );
    }

    const imported = await importArchive(
      archive,
      spaceId,
      `e2e-lab-required-empty-users-${context.runId}.tea`,
    );
    const routing = assertServedByV2(imported.headers, {
      operation: "POST /base/import",
      feature: "importBase",
    });

    const probe = await bugCheckpoint(
      "an-archive-with-an-empty-required-person-list-imports",
      async () => {
        const importedTableId = imported.data?.tableIdMap?.[table.id];
        if (!isSuccess(imported) || !importedTableId) {
          throw new Error(
            `importing an archive whose required person column holds an empty list answered ` +
              describeResponse(imported),
          );
        }

        const fields = (await getFields(importedTableId)) as FieldVo[];
        const importedOwners = fields.find((f) => f.name === OWNERS_FIELD);
        if (
          importedOwners?.notNull !== true ||
          importedOwners.isMultipleCellValue !== true
        ) {
          throw new Error(
            `the imported ${OWNERS_FIELD} column reads ${JSON.stringify(importedOwners)} - expected it ` +
              "still required and still holding several people",
          );
        }

        const read = await rawRequest<{
          records?: { fields: Record<string, unknown> }[];
        }>("GET", `/table/${importedTableId}/record?fieldKeyType=name`);
        if (!isSuccess(read)) {
          throw new Error(
            `reading the imported table answered ${describeResponse(read)}`,
          );
        }
        const rows = read.data.records ?? [];
        const byName = (name: string) =>
          rows.find((row) => row.fields[NAME_FIELD] === name)?.fields;
        const kept = byName(config.keptRowName);
        const emptied = byName(config.emptiedRowName);
        const keptOwners = kept?.[OWNERS_FIELD] as
          | { id?: string }[]
          | undefined;
        const emptiedOwners = emptied?.[OWNERS_FIELD];
        const emptiedIsEmpty =
          emptiedOwners == null ||
          (Array.isArray(emptiedOwners) && emptiedOwners.length === 0);
        if (
          rows.length !== 2 ||
          !kept ||
          !emptied ||
          !Array.isArray(keptOwners) ||
          keptOwners.map((owner) => owner.id).join(",") !== userId ||
          !emptiedIsEmpty
        ) {
          throw new Error(
            `the imported table reads ${JSON.stringify(rows.map((row) => row.fields))} - expected ` +
              `${config.keptRowName} owned by ${userId} and ${config.emptiedRowName} with no owner`,
          );
        }
        return { importedTableId, importedRows: rows.map((row) => row.fields) };
      },
    );

    return {
      details: {
        sourceBaseId: sourceBase.id,
        importedBaseId: imported.data?.base?.id ?? null,
        routing,
        ...probe,
      },
    };
  } finally {
    if (spaceId) {
      try {
        await permanentDeleteSpace(spaceId);
      } catch (error) {
        console.warn(
          `[e2e-lab] cleanup failed for ${bugCase.id} (space ${spaceId}): ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }
  }
};
