import { Colors, FieldType, IdPrefix } from "@teable/core";
import { createTable, permanentDeleteTable } from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import { realtimeClient } from "../realtime";
import type { RealtimeSubscription } from "../realtime";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  BulkCreateOptionRealtimeCaseConfig,
} from "../types";
import { describeResponse, isSuccess, rawRequest } from "./raw-api";

// A single select and a multiple select, each with fixed options, watched by
// an open page -> create several rows at once with typecast, writing a value
// each column does not offer yet -> checkpoint: the watching page's columns
// gain the new options.
//
// Typecast adds a missing option on the fly, and the page that is open learns
// about it from an update pushed for the column. When the rows were created in
// a batch, that update went out without the column's version, so the watching
// client discarded it as stale: the new option never appeared in the column's
// list or its filter until someone reloaded.
//
// The observation is the column document the page subscribes to. Reading the
// column over HTTP afterwards shows the new option and proves nothing.

const NAME_FIELD = "Name";
const STATUS_FIELD = "Status";
const TAGS_FIELD = "Tags";

type FieldDoc = { options?: { choices?: { name: string }[] } };

export const runBulkCreateOptionRealtimeCase = async (
  bugCase: BugCaseFor<"bulk-create-option-realtime">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: BulkCreateOptionRealtimeCaseConfig = bugCase.config;
  const baseId = globalThis.testConfig.baseId;
  const suffix = `${config.tableNamePrefix}-${context.runId}`;
  if (
    config.choices.includes(config.newStatus) ||
    config.choices.includes(config.newTag)
  ) {
    throw new Error("the written values have to be new options");
  }
  let tableId = "";
  let client: ReturnType<typeof realtimeClient> | undefined;
  const subscriptions: RealtimeSubscription<FieldDoc>[] = [];

  try {
    const choices = config.choices.map((name, index) => ({
      name,
      color: index % 2 === 0 ? Colors.Orange : Colors.Green,
    }));
    const table = await createTable(baseId, {
      name: suffix,
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
        {
          name: STATUS_FIELD,
          type: FieldType.SingleSelect,
          options: { choices },
        },
        {
          name: TAGS_FIELD,
          type: FieldType.MultipleSelect,
          options: { choices },
        },
      ],
      records: [],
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
    const statusFieldId = fieldIdOf(STATUS_FIELD);
    const tagsFieldId = fieldIdOf(TAGS_FIELD);

    const createRows = (rows: Record<string, unknown>[]) =>
      rawRequest("POST", `/table/${tableId}/record`, {
        fieldKeyType: "name",
        typecast: true,
        records: rows.map((fields) => ({ fields })),
      });

    // Setup and routing: a batch that only uses existing options goes through
    // the same create path without adding anything to either column.
    const seeded = await createRows([
      {
        [NAME_FIELD]: "seed-1",
        [STATUS_FIELD]: config.choices[0],
        [TAGS_FIELD]: [config.choices[0]],
      },
      { [NAME_FIELD]: "seed-2", [STATUS_FIELD]: config.choices[1] },
    ]);
    if (!isSuccess(seeded)) {
      throw new Error(
        `creating the seed rows answered ${describeResponse(seeded)}`,
      );
    }
    const routing = assertServedByV2(seeded.headers, {
      operation: "POST /table/{tableId}/record",
      feature: "createRecord",
    });

    client = realtimeClient(context.appUrl, context.cookie);
    const collection = `${IdPrefix.Field}_${tableId}`;
    const names = (subscription: RealtimeSubscription<FieldDoc>) =>
      (subscription.data()?.options?.choices ?? []).map(({ name }) => name);
    const watched: [string, string, RealtimeSubscription<FieldDoc>][] = [];
    for (const [label, fieldId, newValue] of [
      [STATUS_FIELD, statusFieldId, config.newStatus],
      [TAGS_FIELD, tagsFieldId, config.newTag],
    ] as const) {
      const subscription = await client.subscribe<FieldDoc>(
        collection,
        fieldId,
        { timeoutMs: config.subscribeTimeoutMs },
      );
      subscriptions.push(subscription);
      watched.push([label, newValue, subscription]);
      // Fixture verification: the watching page holds the column with only
      // its original options.
      await subscription.waitFor(
        () =>
          JSON.stringify(names(subscription)) ===
          JSON.stringify(config.choices),
        {
          timeoutMs: config.subscribeTimeoutMs,
          describe: `${label} offering ${JSON.stringify(config.choices)}`,
        },
      );
    }

    const probe = await bugCheckpoint(
      "a-batch-that-adds-options-reaches-the-open-page",
      async () => {
        const created = await createRows([
          {
            [NAME_FIELD]: "row-with-new-status",
            [STATUS_FIELD]: config.newStatus,
          },
          {
            [NAME_FIELD]: "row-with-new-tag",
            [STATUS_FIELD]: config.choices[0],
            [TAGS_FIELD]: [config.choices[1], config.newTag],
          },
        ]);
        if (!isSuccess(created)) {
          throw new Error(
            `creating the rows answered ${describeResponse(created)}`,
          );
        }
        const expected = (newValue: string) =>
          JSON.stringify([...config.choices, newValue]);
        for (const [label, newValue, subscription] of watched) {
          await subscription.waitFor(
            () => JSON.stringify(names(subscription)) === expected(newValue),
            {
              timeoutMs: config.settleTimeoutMs,
              describe: `${label} offering ${expected(newValue)} after the batch added ${JSON.stringify(newValue)}`,
            },
          );
        }
        return {
          seen: Object.fromEntries(
            watched.map(([label, , subscription]) => [
              label,
              names(subscription),
            ]),
          ),
        };
      },
    );

    return { details: { tableId, routing, seen: probe.seen } };
  } finally {
    for (const subscription of subscriptions) {
      subscription.close();
    }
    client?.close();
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
