import { Colors, FieldType, Relationship } from "@teable/core";
import {
  createField,
  createTable,
  permanentDeleteTable,
} from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  MultiValueLookupNarrowingCaseConfig,
} from "../types";
import { describeResponse, isSuccess, rawRequest } from "./raw-api";

// A host table linked to one source row, with three lookups through that link:
// first a lookup of a single-value text column, then a lookup of a
// multiple-select column, then a lookup of a single-value formula -> narrow the
// link so each host row points at one source row -> checkpoint: the
// multiple-select lookup still holds every option and is still a multi-value
// field, while the two single-value lookups become single values.
//
// Narrowing the link recomputed whether each lookup holds a list. A lookup of a
// multi-value column was treated like a lookup of a single value, so it was cut
// down to one value. The order the lookups were created in mattered: with a
// single-value lookup created first on the same link, the later multi-value
// lookups were the ones that lost their values.

const NAME_FIELD = "Name";
const TAGS_FIELD = "Tags";
const FORMULA_FIELD = "Label";

type FieldVo = {
  id: string;
  isMultipleCellValue?: boolean;
  hasError?: boolean;
};

export const runMultiValueLookupNarrowingCase = async (
  bugCase: BugCaseFor<"multi-value-lookup-narrowing">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: MultiValueLookupNarrowingCaseConfig = bugCase.config;
  const baseId = globalThis.testConfig.baseId;
  const suffix = `${config.tableNamePrefix}-${context.runId}`;
  const createdTableIds: string[] = [];

  if (config.tags.length < 2) {
    throw new Error(
      "two tags at least - a list of one cannot show being cut to one",
    );
  }

  try {
    const source = await createTable(baseId, {
      name: `${suffix}-source`,
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
        {
          name: TAGS_FIELD,
          type: FieldType.MultipleSelect,
          options: {
            choices: config.tags.map((name) => ({ name, color: Colors.Blue })),
          },
        },
      ],
      records: [
        {
          fields: {
            [NAME_FIELD]: config.sourceName,
            [TAGS_FIELD]: config.tags,
          },
        },
      ],
    });
    createdTableIds.unshift(source.id);
    const sourceRowId = source.records[0].id as string;
    const nameId = source.fields[0].id as string;
    const tagsId = source.fields[1].id as string;
    const formula = await createField(source.id, {
      name: FORMULA_FIELD,
      type: FieldType.Formula,
      options: { expression: `{${nameId}} & "${config.formulaSuffix}"` },
    });

    const host = await createTable(baseId, {
      name: `${suffix}-host`,
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
      ],
      records: [{ fields: { [NAME_FIELD]: "Host" } }],
    });
    createdTableIds.unshift(host.id);
    const hostRowId = host.records[0].id as string;
    const linkOptions = { foreignTableId: source.id, isOneWay: true };
    const link = await createField(host.id, {
      type: FieldType.Link,
      options: { ...linkOptions, relationship: config.from as Relationship },
    });
    const linked = await rawRequest(
      "PATCH",
      `/table/${host.id}/record/${hostRowId}`,
      {
        fieldKeyType: "id",
        record: { fields: { [link.id]: [{ id: sourceRowId }] } },
      },
    );
    if (!isSuccess(linked)) {
      throw new Error(
        `linking the host row answered ${describeResponse(linked)}`,
      );
    }

    // Created in this order on purpose: the single-value lookup comes first.
    const lookupOf = (type: FieldType, targetId: string) =>
      createField(host.id, {
        type,
        isLookup: true,
        lookupOptions: {
          foreignTableId: source.id,
          linkFieldId: link.id,
          lookupFieldId: targetId,
        },
      });
    const nameLookup = await lookupOf(FieldType.SingleLineText, nameId);
    const tagsLookup = await lookupOf(FieldType.MultipleSelect, tagsId);
    const formulaLookup = await lookupOf(FieldType.Formula, formula.id);

    const readRow = async () => {
      const response = await rawRequest<{ fields?: Record<string, unknown> }>(
        "GET",
        `/table/${host.id}/record/${hostRowId}?fieldKeyType=id`,
      );
      if (!isSuccess(response)) {
        throw new Error(
          `reading the host row answered ${describeResponse(response)}`,
        );
      }
      return response.data.fields ?? {};
    };
    const readFields = async () => {
      const response = await rawRequest<FieldVo[]>(
        "GET",
        `/table/${host.id}/field`,
      );
      if (!isSuccess(response)) {
        throw new Error(
          `reading the host fields answered ${describeResponse(response)}`,
        );
      }
      return new Map(response.data.map((field) => [field.id, field]));
    };

    // Fixture verification: before narrowing, every lookup holds a list.
    const listed = await rawRequest(
      "GET",
      `/table/${host.id}/record?fieldKeyType=id&take=1`,
    );
    if (!isSuccess(listed)) {
      throw new Error(
        `reading the host table answered ${describeResponse(listed)}`,
      );
    }
    const routing = assertServedByV2(listed.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });
    const before = await readRow();
    const expectedLabel = `${config.sourceName}${config.formulaSuffix}`;
    if (
      JSON.stringify(before[nameLookup.id]) !==
        JSON.stringify([config.sourceName]) ||
      JSON.stringify(before[tagsLookup.id]) !== JSON.stringify(config.tags) ||
      JSON.stringify(before[formulaLookup.id]) !==
        JSON.stringify([expectedLabel])
    ) {
      throw new Error(
        `the lookups do not read the source row before narrowing: ${JSON.stringify(before)}`,
      );
    }

    const probe = await bugCheckpoint(
      "a-narrowed-link-keeps-multi-value-lookups-whole",
      async () => {
        const narrowed = await rawRequest(
          "PUT",
          `/table/${host.id}/field/${link.id}/convert`,
          {
            type: FieldType.Link,
            options: { ...linkOptions, relationship: config.to },
          },
        );
        if (!isSuccess(narrowed)) {
          throw new Error(
            `narrowing the link answered ${describeResponse(narrowed)}`,
          );
        }
        const fields = await readFields();
        const row = await readRow();
        const problems: string[] = [];
        const tags = fields.get(tagsLookup.id);
        if (tags?.isMultipleCellValue !== true || tags?.hasError) {
          problems.push(
            `the multiple-select lookup is ${JSON.stringify(tags)}, expected a healthy multi-value field`,
          );
        }
        if (
          JSON.stringify(row[tagsLookup.id]) !== JSON.stringify(config.tags)
        ) {
          problems.push(
            `the multiple-select lookup reads ${JSON.stringify(row[tagsLookup.id])}, expected ${JSON.stringify(config.tags)}`,
          );
        }
        for (const [label, lookup, expected] of [
          ["text", nameLookup, config.sourceName],
          ["formula", formulaLookup, expectedLabel],
        ] as const) {
          const field = fields.get(lookup.id);
          if (!field || field.isMultipleCellValue === true || field?.hasError) {
            problems.push(
              `the ${label} lookup is ${JSON.stringify(field)}, expected a healthy single-value field`,
            );
          }
          if (row[lookup.id] !== expected) {
            problems.push(
              `the ${label} lookup reads ${JSON.stringify(row[lookup.id])}, expected ${JSON.stringify(expected)}`,
            );
          }
        }
        if (problems.length > 0) {
          throw new Error(problems.join("; "));
        }
        return { row };
      },
    );

    return { details: { hostTableId: host.id, routing, ...probe } };
  } finally {
    for (const tableId of createdTableIds) {
      try {
        await permanentDeleteTable(baseId, tableId);
      } catch (error) {
        console.warn(
          `[e2e-lab] cleanup failed for ${bugCase.id} (table ${tableId}): ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }
  }
};
