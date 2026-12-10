import { FieldKeyType, FieldType } from "@teable/core";
import { OPERATION_UNDO, urlBuilder } from "@teable/openapi";
import {
  createField,
  createTable,
  getField,
  permanentDeleteTable,
} from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  UndoFieldDeleteRefillsConditionalLookupCaseConfig,
} from "../types";
import {
  describeResponse,
  dropTables,
  isSuccess,
  rawRequest,
  sleep,
} from "./raw-api";

// A source table with a name and a formula over it; a reader table whose
// conditional lookup returns the formula of the source rows matching a fixed
// name -> delete the formula (the lookup turns red and empties) -> undo ->
// checkpoint: the formula is back and the lookup shows its value again.
//
// Undo brought the formula back and cleared the lookup's error mark, but the
// lookup was never worked out again, so it stayed empty: a healthy-looking
// column with no value where the matching row's formula should be.
//
// The window id is load-bearing: the undo stack is keyed by it, so the delete
// and the undo carry the same one.

const NAME_FIELD = "Name";
const FORMULA_FIELD = "Upper Name";
const LABEL_FIELD = "Label";
const LOOKUP_FIELD = "Matched";

export const runUndoFieldDeleteRefillsConditionalLookupCase = async (
  bugCase: BugCaseFor<"undo-field-delete-refills-conditional-lookup">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: UndoFieldDeleteRefillsConditionalLookupCaseConfig =
    bugCase.config;
  const baseId = globalThis.testConfig.baseId;
  const suffix = `${config.tableNamePrefix}-${context.runId}`;
  const window = { "x-window-id": `e2e-lab-undo-${context.runId}` };
  const tableIds: string[] = [];
  const expected = [config.sourceName.toUpperCase()];

  try {
    const source = await createTable(baseId, {
      name: `${suffix}-source`,
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
      ],
      records: [{ fields: { [NAME_FIELD]: config.sourceName } }],
    });
    tableIds.push(source.id);
    const nameId = source.fields[0].id;
    const sourceRowId = source.records[0].id as string;
    const formula = await createField(source.id, {
      name: FORMULA_FIELD,
      type: FieldType.Formula,
      options: { expression: `UPPER({${nameId}})` },
    });

    const reader = await createTable(baseId, {
      name: `${suffix}-reader`,
      fields: [
        { name: LABEL_FIELD, type: FieldType.SingleLineText, isPrimary: true },
      ],
      records: [{ fields: { [LABEL_FIELD]: "row" } }],
    });
    tableIds.push(reader.id);
    const readerRowId = reader.records[0].id as string;
    const lookup = await createField(reader.id, {
      name: LOOKUP_FIELD,
      type: FieldType.Formula,
      isLookup: true,
      isConditionalLookup: true,
      lookupOptions: {
        foreignTableId: source.id,
        lookupFieldId: formula.id,
        filter: {
          conjunction: "and",
          filterSet: [
            { fieldId: nameId, operator: "is", value: config.sourceName },
          ],
        },
      },
    });

    const readCell = async (
      tableId: string,
      rowId: string,
      fieldId: string,
    ) => {
      const response = await rawRequest<{
        records?: { id: string; fields: Record<string, unknown> }[];
      }>("GET", `/table/${tableId}/record?fieldKeyType=${FieldKeyType.Id}`);
      if (!isSuccess(response)) {
        throw new Error(
          `reading table ${tableId} answered ${describeResponse(response)}`,
        );
      }
      const row = response.data.records?.find((record) => record.id === rowId);
      return { value: row?.fields[fieldId] ?? null, headers: response.headers };
    };
    const settledLookup = async (matches: (value: unknown) => boolean) => {
      let { value, headers } = await readCell(
        reader.id,
        readerRowId,
        lookup.id,
      );
      for (
        let attempt = 0;
        attempt < config.settleAttempts && !matches(value);
        attempt++
      ) {
        await sleep(config.settleIntervalMs);
        ({ value, headers } = await readCell(
          reader.id,
          readerRowId,
          lookup.id,
        ));
      }
      return { value, headers };
    };
    const isExpected = (value: unknown) =>
      JSON.stringify(value) === JSON.stringify(expected);

    // Fixture verification: the lookup shows the matching formula value.
    const before = await settledLookup(isExpected);
    const routing = assertServedByV2(before.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });
    if (!isExpected(before.value)) {
      throw new Error(
        `before the delete the lookup reads ${JSON.stringify(before.value)}, expected ${JSON.stringify(expected)}`,
      );
    }

    // The delete is setup: it has to empty the lookup, or the undo below
    // proves nothing about refilling it.
    const deleted = await rawRequest(
      "DELETE",
      `/table/${source.id}/field/${formula.id}`,
      undefined,
      window,
    );
    if (!isSuccess(deleted)) {
      throw new Error(
        `deleting the formula answered ${describeResponse(deleted)}`,
      );
    }
    assertServedByV2(deleted.headers, {
      operation: "DELETE /table/{tableId}/field/{fieldId}",
      feature: "deleteField",
    });
    const emptied = await settledLookup((value) => value == null);
    if (emptied.value != null) {
      throw new Error(
        `after deleting the formula the lookup reads ${JSON.stringify(emptied.value)}; ` +
          "it has to be empty before undo is asked to refill it",
      );
    }

    const probe = await bugCheckpoint(
      "undoing-the-delete-refills-the-conditional-lookup",
      async () => {
        const undone = await rawRequest<{ status?: string }>(
          "POST",
          urlBuilder(OPERATION_UNDO, { tableId: source.id }),
          undefined,
          window,
        );
        if (!isSuccess(undone) || undone.data?.status !== "fulfilled") {
          throw new Error(`undo answered ${describeResponse(undone)}`);
        }
        const restoredFormula = (
          await readCell(source.id, sourceRowId, formula.id)
        ).value;
        const restoredLookup = await getField(reader.id, lookup.id);
        const after = await settledLookup(isExpected);
        const state = {
          formula: restoredFormula,
          lookupHasError: restoredLookup.hasError ?? false,
          lookup: after.value,
        };
        if (
          restoredFormula !== expected[0] ||
          state.lookupHasError ||
          !isExpected(after.value)
        ) {
          throw new Error(
            `after undo the columns read ${JSON.stringify(state)}, expected the formula ` +
              `${JSON.stringify(expected[0])} and a healthy lookup ${JSON.stringify(expected)}`,
          );
        }
        return state;
      },
    );

    return { details: { readerTableId: reader.id, routing, after: probe } };
  } finally {
    await dropTables(bugCase.id, baseId, tableIds, permanentDeleteTable);
  }
};
