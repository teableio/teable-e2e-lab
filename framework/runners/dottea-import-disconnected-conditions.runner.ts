import { FieldType, Relationship } from "@teable/core";
import {
  createBase,
  createField,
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
  DotTeaImportDisconnectedConditionsCaseConfig,
} from "../types";
import {
  archivedCell,
  csvPathOf,
  exportArchive,
  importArchive,
  readArchiveCsv,
  readStructure,
  writeStructure,
} from "./dottea-archive";
import { describeResponse, isSuccess, rawRequest } from "./raw-api";

// Three tables - Ref holds a score and tags, Main looks them up through a
// link, Summary filters Main by them -> export the base, leave Ref out of the
// archive -> import it -> checkpoint: the import succeeds, the two summaries
// whose filter can no longer be evaluated keep the values they had, and the
// summaries whose filter still makes sense keep computing.
//
// An archive with a table left out is what a person gets when they export
// part of a workspace or prune a backup. The lookups pointing at the missing
// table are turned into plain text holding their last values. A filter on
// such a column that compares numbers ("greater than 17") or picks options
// ("has any of a") cannot run on text, and the import refused the whole
// archive with a server error instead of keeping what those summaries last
// showed. A filter that still makes sense on text ("is not empty") and one
// that never touched the missing table ("Label is Kept") must keep computing,
// so "turn every summary into text" cannot pass either.

const LABEL_FIELD = "Label";
const SCORE_FIELD = "Score";
const TAGS_FIELD = "Tags";
const MATCHING = "Matching";
const MATCHES_BY_TAG = "Matches by tag";
const INDEPENDENT = "Independent";
const PRESENT_SCORE = "Present score";
const KEPT_LABEL = "Kept";

interface FieldVo {
  id: string;
  name: string;
  type: string;
  dbFieldName: string;
  isLookup?: boolean;
  isConditionalLookup?: boolean;
}

export const runDotTeaImportDisconnectedConditionsCase = async (
  bugCase: BugCaseFor<"dottea-import-disconnected-conditions">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: DotTeaImportDisconnectedConditionsCaseConfig = bugCase.config;
  const suffix = `${config.namePrefix}-${context.runId}`;
  let spaceId = "";

  try {
    spaceId = (await createSpace({ name: suffix })).id;
    const sourceBase = await createBase({ spaceId, name: `${suffix}-source` });

    const ref = await createTable(sourceBase.id, {
      name: "Ref",
      fields: [
        { name: LABEL_FIELD, type: FieldType.SingleLineText },
        { name: SCORE_FIELD, type: FieldType.Number },
        {
          name: TAGS_FIELD,
          type: FieldType.MultipleSelect,
          options: { choices: [{ name: config.tag, color: "blue" }] },
        },
      ],
      records: [
        {
          fields: {
            [LABEL_FIELD]: "Match",
            [SCORE_FIELD]: config.score,
            [TAGS_FIELD]: [config.tag],
          },
        },
      ],
    });
    const main = await createTable(sourceBase.id, {
      name: "Main",
      fields: [{ name: LABEL_FIELD, type: FieldType.SingleLineText }],
      records: [{ fields: { [LABEL_FIELD]: KEPT_LABEL } }],
    });
    const refField = (name: string) =>
      ref.fields.find((field: { name: string }) => field.name === name);
    const mainLabel = main.fields.find(
      (field: { name: string }) => field.name === LABEL_FIELD,
    );
    const scoreField = refField(SCORE_FIELD);
    const tagsField = refField(TAGS_FIELD);
    const refRow = ref.records[0];
    const mainRow = main.records[0];
    if (!mainLabel || !scoreField || !tagsField || !refRow || !mainRow) {
      throw new Error("the Ref and Main tables are not in place");
    }

    const link = await createField(main.id, {
      name: "Reference",
      type: FieldType.Link,
      options: { foreignTableId: ref.id, relationship: Relationship.ManyOne },
    });
    const linked = await rawRequest(
      "PATCH",
      `/table/${main.id}/record/${mainRow.id}`,
      {
        fieldKeyType: "id",
        record: { fields: { [link.id]: { id: refRow.id } } },
      },
    );
    if (!isSuccess(linked)) {
      throw new Error(
        `linking Main to Ref answered ${describeResponse(linked)}`,
      );
    }
    const scoreLookup = await createField(main.id, {
      name: "Imported score",
      type: FieldType.Number,
      isLookup: true,
      lookupOptions: {
        foreignTableId: ref.id,
        linkFieldId: link.id,
        lookupFieldId: scoreField.id,
      },
    });
    const tagsLookup = await createField(main.id, {
      name: "Imported tags",
      type: FieldType.MultipleSelect,
      isLookup: true,
      lookupOptions: {
        foreignTableId: ref.id,
        linkFieldId: link.id,
        lookupFieldId: tagsField.id,
      },
    });

    const summary = await createTable(sourceBase.id, {
      name: "Summary",
      fields: [{ name: LABEL_FIELD, type: FieldType.SingleLineText }],
      records: [{ fields: { [LABEL_FIELD]: "Counts" } }],
    });
    const summaryRow = summary.records[0];
    if (!summaryRow) {
      throw new Error("the Summary table is not in place");
    }
    const target = { foreignTableId: main.id, lookupFieldId: mainLabel.id };
    const only = (fieldId: string, operator: string, value: unknown) => ({
      conjunction: "and",
      filterSet: [{ fieldId, operator, value }],
    });
    // Numbers compared against a column that will be text after the import.
    await createField(summary.id, {
      name: MATCHING,
      type: FieldType.SingleLineText,
      isLookup: true,
      isConditionalLookup: true,
      lookupOptions: {
        ...target,
        filter: only(scoreLookup.id, "isGreater", config.threshold),
      },
    });
    // Options picked from a column that will be text after the import.
    await createField(summary.id, {
      name: MATCHES_BY_TAG,
      type: FieldType.ConditionalRollup,
      options: {
        ...target,
        expression: "countall({values})",
        filter: only(tagsLookup.id, "hasAnyOf", [config.tag]),
      },
    });
    // Never touches Ref: must keep computing.
    await createField(summary.id, {
      name: INDEPENDENT,
      type: FieldType.ConditionalRollup,
      options: {
        ...target,
        expression: "countall({values})",
        filter: only(mainLabel.id, "is", KEPT_LABEL),
      },
    });
    // Touches the downgraded column with a check that still works on text.
    await createField(summary.id, {
      name: PRESENT_SCORE,
      type: FieldType.ConditionalRollup,
      options: {
        ...target,
        expression: "countall({values})",
        filter: only(scoreLookup.id, "isNotEmpty", null),
      },
    });

    const sourceRead = await rawRequest<{
      records?: { fields: Record<string, unknown> }[];
    }>("GET", `/table/${summary.id}/record?fieldKeyType=name`);
    assertServedByV2(sourceRead.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });

    // The archive, with Ref left out: its table, its place in the base's
    // sidebar, and its rows.
    const archive = await exportArchive(sourceBase.id, context);
    const structure = readStructure(archive);
    const summaryFields = (await getFields(summary.id)) as FieldVo[];
    const columnOf = (name: string) =>
      summaryFields.find((field) => field.name === name)?.dbFieldName ?? "";
    const summaryCsv = readArchiveCsv(archive, summary.id);
    const archivedMatching = archivedCell(
      summaryCsv,
      summaryRow.id,
      columnOf(MATCHING),
    );
    const archivedByTag = archivedCell(
      summaryCsv,
      summaryRow.id,
      columnOf(MATCHES_BY_TAG),
    );
    // Fixture verification: before Ref is cut out, both filters matched the
    // one Main row, and that is what the archive recorded.
    if (!archivedMatching?.includes(KEPT_LABEL) || archivedByTag !== "1") {
      throw new Error(
        `the archive recorded ${MATCHING}=${JSON.stringify(archivedMatching)} and ` +
          `${MATCHES_BY_TAG}=${JSON.stringify(archivedByTag)}, expected the Kept row and 1 - the fixture is not in place`,
      );
    }
    if (!structure.tables.some((table) => table.id === ref.id)) {
      throw new Error("the exported archive does not hold the Ref table");
    }
    structure.tables = structure.tables.filter((table) => table.id !== ref.id);
    structure.nodes = structure.nodes?.filter(
      (node) => node.resourceId !== ref.id,
    );
    writeStructure(archive, structure);
    archive.entries.delete(csvPathOf(ref.id));

    const imported = await importArchive(
      archive,
      spaceId,
      `e2e-lab-disconnected-conditions-${context.runId}.tea`,
    );
    const routing = assertServedByV2(imported.headers, {
      operation: "POST /base/import",
      feature: "importBase",
    });

    const probe = await bugCheckpoint(
      "an-archive-missing-a-filtered-table-imports-and-keeps-summaries",
      async () => {
        const importedSummaryId = imported.data?.tableIdMap?.[summary.id];
        if (!isSuccess(imported) || !importedSummaryId) {
          throw new Error(
            `importing the archive without Ref answered ${describeResponse(imported)}`,
          );
        }

        const fields = (await getFields(importedSummaryId)) as FieldVo[];
        const shape = (name: string) => {
          const field = fields.find((candidate) => candidate.name === name);
          return field
            ? {
                type: field.type,
                isLookup: field.isLookup ?? false,
                isConditionalLookup: field.isConditionalLookup ?? false,
              }
            : null;
        };
        const shapes = {
          [MATCHING]: shape(MATCHING),
          [MATCHES_BY_TAG]: shape(MATCHES_BY_TAG),
          [INDEPENDENT]: shape(INDEPENDENT),
          [PRESENT_SCORE]: shape(PRESENT_SCORE),
        };
        if (
          shapes[MATCHING]?.type !== FieldType.SingleLineText ||
          shapes[MATCHING].isLookup ||
          shapes[MATCHING].isConditionalLookup ||
          shapes[MATCHES_BY_TAG]?.type !== FieldType.SingleLineText ||
          shapes[INDEPENDENT]?.type !== FieldType.ConditionalRollup ||
          shapes[PRESENT_SCORE]?.type !== FieldType.ConditionalRollup
        ) {
          throw new Error(
            `the imported Summary columns read ${JSON.stringify(shapes)} - expected ${MATCHING} and ` +
              `${MATCHES_BY_TAG} kept as plain text, ${INDEPENDENT} and ${PRESENT_SCORE} still summaries`,
          );
        }

        const read = await rawRequest<{
          records?: { fields: Record<string, unknown> }[];
        }>("GET", `/table/${importedSummaryId}/record?fieldKeyType=name`);
        if (!isSuccess(read)) {
          throw new Error(
            `reading the imported Summary answered ${describeResponse(read)}`,
          );
        }
        const values = read.data.records?.[0]?.fields ?? {};
        const observed = {
          [MATCHING]: values[MATCHING],
          [MATCHES_BY_TAG]: values[MATCHES_BY_TAG],
          [INDEPENDENT]: values[INDEPENDENT],
          [PRESENT_SCORE]: values[PRESENT_SCORE],
        };
        if (
          observed[MATCHING] !== archivedMatching ||
          observed[MATCHES_BY_TAG] !== "1" ||
          observed[INDEPENDENT] !== 1 ||
          observed[PRESENT_SCORE] !== 1
        ) {
          throw new Error(
            `the imported Summary row reads ${JSON.stringify(observed)}, expected ` +
              `${JSON.stringify({
                [MATCHING]: archivedMatching,
                [MATCHES_BY_TAG]: "1",
                [INDEPENDENT]: 1,
                [PRESENT_SCORE]: 1,
              })}`,
          );
        }
        return { importedSummaryId, shapes, observed };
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
