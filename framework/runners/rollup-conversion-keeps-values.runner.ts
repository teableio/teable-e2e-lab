import { FieldType, Relationship } from "@teable/core";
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
  RollupConversionKeepsValuesCaseConfig,
} from "../types";
import { describeResponse, isSuccess, rawRequest } from "./raw-api";

// A row linked to one other row, with a sum rollup over its number and a
// concatenate rollup over its name -> convert the sum to a number field and the
// concatenation to a text field -> checkpoint: the row still holds the values
// it showed before.
//
// Turning a rollup into an ordinary field is how people freeze a computed
// value. The conversion created the new column empty instead of carrying the
// computed values over, so the values were gone.

const NAME_FIELD = "Name";
const SCORE_FIELD = "Score";

export const runRollupConversionKeepsValuesCase = async (
  bugCase: BugCaseFor<"rollup-conversion-keeps-values">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: RollupConversionKeepsValuesCaseConfig = bugCase.config;
  const baseId = globalThis.testConfig.baseId;
  const suffix = `${config.tableNamePrefix}-${context.runId}`;
  const createdTableIds: string[] = [];

  try {
    const peer = await createTable(baseId, {
      name: `${suffix}-peer`,
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
        { name: SCORE_FIELD, type: FieldType.Number },
      ],
      records: [
        { fields: { [NAME_FIELD]: config.name, [SCORE_FIELD]: config.score } },
      ],
    });
    createdTableIds.unshift(peer.id);
    const host = await createTable(baseId, {
      name: `${suffix}-host`,
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
      ],
      records: [{ fields: { [NAME_FIELD]: "row-1" } }],
    });
    createdTableIds.unshift(host.id);
    const hostRowId = host.records[0].id as string;
    const link = await createField(host.id, {
      type: FieldType.Link,
      options: { relationship: Relationship.ManyOne, foreignTableId: peer.id },
    });
    const linked = await rawRequest(
      "PATCH",
      `/table/${host.id}/record/${hostRowId}`,
      {
        fieldKeyType: "id",
        record: { fields: { [link.id]: { id: peer.records[0].id } } },
      },
    );
    if (!isSuccess(linked)) {
      throw new Error(`linking the row answered ${describeResponse(linked)}`);
    }
    const rollupOf = (name: string, expression: string, targetId: string) =>
      createField(host.id, {
        name,
        type: FieldType.Rollup,
        options: { expression },
        lookupOptions: {
          foreignTableId: peer.id,
          linkFieldId: link.id,
          lookupFieldId: targetId,
        },
      });
    const sum = await rollupOf("Sum", "sum({values})", peer.fields[1].id);
    const concat = await rollupOf(
      "Concat",
      "concatenate({values})",
      peer.fields[0].id,
    );

    const readRow = async () => {
      const response = await rawRequest<{
        records?: { fields: Record<string, unknown> }[];
      }>("GET", `/table/${host.id}/record?fieldKeyType=id`);
      if (!isSuccess(response)) {
        throw new Error(
          `reading the host table answered ${describeResponse(response)}`,
        );
      }
      return {
        fields: response.data.records?.[0]?.fields ?? {},
        headers: response.headers,
      };
    };

    // Fixture verification: both rollups show their values before converting.
    const before = await readRow();
    const routing = assertServedByV2(before.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });
    if (
      before.fields[sum.id] !== config.score ||
      before.fields[concat.id] !== config.name
    ) {
      throw new Error(
        `the rollups do not show their values before converting: ${JSON.stringify(before.fields)}`,
      );
    }

    const probe = await bugCheckpoint(
      "a-converted-rollup-keeps-its-values",
      async () => {
        for (const [field, type] of [
          [sum, FieldType.Number],
          [concat, FieldType.SingleLineText],
        ] as const) {
          const converted = await rawRequest(
            "PUT",
            `/table/${host.id}/field/${field.id}/convert`,
            { type },
          );
          if (!isSuccess(converted)) {
            throw new Error(
              `converting ${field.name} answered ${describeResponse(converted)}`,
            );
          }
        }
        const after = await readRow();
        if (
          after.fields[sum.id] !== config.score ||
          after.fields[concat.id] !== config.name
        ) {
          throw new Error(
            `after converting, the row reads Sum ${JSON.stringify(after.fields[sum.id])} and ` +
              `Concat ${JSON.stringify(after.fields[concat.id])}, expected ${config.score} and ` +
              `${JSON.stringify(config.name)}`,
          );
        }
        return { after: after.fields };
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
