import {
  DateFormattingPreset,
  FieldKeyType,
  FieldType,
  SortFunc,
  StatisticsFunc,
  TimeFormatting,
} from "@teable/core";
import {
  getRecords as apiGetRecords,
  getSelectionAggregation as apiGetSelectionAggregation,
} from "@teable/openapi";
import { createTable, permanentDeleteTable } from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  CollapsedGroupSelectionAggregationCaseConfig,
} from "../types";

// A grouped view with one group collapsed -> select everything and ask for the
// selection's sum and filled count -> checkpoint: both match the rows that are
// still visible.
//
// The status bar under a selection reports totals for what is selected. With a
// group collapsed by a checkbox or a date, the total was taken over the wrong
// rows: the filter that leaves out the collapsed group did not match those
// groups the way the grid does, so the numbers disagreed with the rows on
// screen.

const TITLE_FIELD = "Title";
const AMOUNT_FIELD = "Amount";
const CHECK_FIELD = "Done";
const DATE_FIELD = "Due";

type GroupPoint = { type: number; id: string; value: unknown };

export const runCollapsedGroupSelectionAggregationCase = async (
  bugCase: BugCaseFor<"collapsed-group-selection-aggregation">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: CollapsedGroupSelectionAggregationCaseConfig = bugCase.config;
  const baseId = globalThis.testConfig.baseId;
  const createdTableIds: string[] = [];

  try {
    const table = await createTable(baseId, {
      name: `${config.tableNamePrefix}-${context.runId}`,
      fields: [
        { name: TITLE_FIELD, type: FieldType.SingleLineText, isPrimary: true },
        { name: AMOUNT_FIELD, type: FieldType.Number },
        { name: CHECK_FIELD, type: FieldType.Checkbox },
        {
          name: DATE_FIELD,
          type: FieldType.Date,
          options: {
            formatting: {
              date: DateFormattingPreset.ISO,
              time: TimeFormatting.None,
              timeZone: config.timeZone,
            },
          },
        },
      ],
      records: config.rows.map((row) => ({
        fields: {
          [TITLE_FIELD]: row.title,
          [AMOUNT_FIELD]: row.amount,
          ...(row.done ? { [CHECK_FIELD]: true } : {}),
          ...(row.due ? { [DATE_FIELD]: row.due } : {}),
        },
      })),
    });
    createdTableIds.push(table.id);
    const viewId = table.views[0].id as string;
    const fieldId = (name: string) =>
      table.fields.find((field: { name: string }) => field.name === name)
        ?.id as string;
    const amountId = fieldId(AMOUNT_FIELD);

    // Setup, per scenario: find the group header to collapse and check that the
    // grid shows the rows the scenario expects with it collapsed.
    const scenarios = [];
    let routing;
    for (const scenario of config.scenarios) {
      const groupBy = [
        { fieldId: fieldId(scenario.groupBy), order: SortFunc.Asc },
      ];
      const grouped = await apiGetRecords(table.id, { viewId, groupBy });
      routing ??= assertServedByV2(grouped.headers, {
        operation: "GET /table/{tableId}/record",
        feature: "getRecords",
      });
      const points = (grouped.data.extra?.groupPoints ?? []) as GroupPoint[];
      const header = points.find(
        (point) => point.type === 0 && point.value === scenario.collapsedValue,
      );
      if (!header) {
        throw new Error(
          `no group for ${scenario.groupBy} = ${JSON.stringify(scenario.collapsedValue)} in ` +
            JSON.stringify(points),
        );
      }
      const selection = {
        viewId,
        groupBy,
        collapsedGroupIds: [header.id],
        skip: 0,
        take: config.rows.length,
      };
      const visible = await apiGetRecords(table.id, {
        ...selection,
        fieldKeyType: FieldKeyType.Name,
      });
      const titles = visible.data.records
        .map((record) => String(record.fields[TITLE_FIELD]))
        .sort();
      if (
        JSON.stringify(titles) !==
        JSON.stringify([...scenario.visibleTitles].sort())
      ) {
        throw new Error(
          `with ${scenario.groupBy} = ${JSON.stringify(scenario.collapsedValue)} collapsed the grid ` +
            `shows ${JSON.stringify(titles)}, expected ${JSON.stringify(scenario.visibleTitles)}`,
        );
      }
      scenarios.push({ scenario, selection });
    }

    const probe = await bugCheckpoint(
      "selection-totals-match-the-visible-rows",
      async () => {
        const wrong: string[] = [];
        for (const { scenario, selection } of scenarios) {
          let aggregated;
          try {
            aggregated = await apiGetSelectionAggregation(table.id, {
              ...selection,
              field: {
                [StatisticsFunc.Sum]: [amountId],
                [StatisticsFunc.Filled]: [amountId],
              },
            });
          } catch (error) {
            wrong.push(
              `collapsing ${scenario.groupBy} = ${JSON.stringify(scenario.collapsedValue)}: ` +
                `the selection totals failed: ${error instanceof Error ? error.message : String(error)}`,
            );
            continue;
          }
          const totals = Object.fromEntries(
            (aggregated.data.aggregations ?? [])
              .filter((entry) => entry.fieldId === amountId && entry.total)
              .map((entry) => [entry.total?.aggFunc, entry.total?.value]),
          );
          if (
            Number(totals[StatisticsFunc.Sum]) !== scenario.sum ||
            Number(totals[StatisticsFunc.Filled]) !==
              scenario.visibleTitles.length
          ) {
            wrong.push(
              `collapsing ${scenario.groupBy} = ${JSON.stringify(scenario.collapsedValue)}: ` +
                `totals ${JSON.stringify(totals)}, expected sum ${scenario.sum} over ` +
                `${scenario.visibleTitles.length} visible rows`,
            );
          }
        }
        if (wrong.length > 0) {
          throw new Error(wrong.join("; "));
        }
        return { scenarios: scenarios.length };
      },
    );

    return { details: { tableId: table.id, routing, ...probe } };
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
