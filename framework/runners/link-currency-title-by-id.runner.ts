import {
  FieldKeyType,
  FieldType,
  NumberFormattingType,
  Relationship,
} from "@teable/core";
import {
  createField,
  createTable,
  permanentDeleteTable,
} from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertHybridComputedRuntime, assertServedByV2 } from "../engine";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  LinkCurrencyTitleByIdCaseConfig,
} from "../types";
import { describeResponse, dropTables, isSuccess, rawRequest } from "./raw-api";

// A target table whose primary column is a currency number, and a source row
// with a many-row link to it -> write the link by record id only, once as id
// objects without typecast and once as a comma-separated id string with
// typecast -> checkpoint: the write's answer and an immediate read show each
// linked row's title in the column's currency format ("$1000.50"), in order.
//
// A link shows the linked row's primary value as its title, formatted the way
// that column is. Written by title, the link got "$1000.50"; written by id -
// what scripts, integrations and the record picker send - it got the bare
// number "1000.5" until a later background refresh replaced it. Runs under the
// production (hybrid) computed-update strategy, where that refresh happens
// after the write answers, as it did for the reporter.

const NAME = "Name";
const AMOUNT = "Amount";

type LinkItem = { id?: string; title?: string };

const describeCell = (cell: unknown) => JSON.stringify(cell ?? null);

export const runLinkCurrencyTitleByIdCase = async (
  bugCase: BugCaseFor<"link-currency-title-by-id">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: LinkCurrencyTitleByIdCaseConfig = bugCase.config;
  const baseId = globalThis.testConfig.baseId;
  const suffix = `${config.tableNamePrefix}-${context.runId}`;
  const tableIds: string[] = [];

  assertHybridComputedRuntime(bugCase.id);

  // What the column shows for each amount, worked out locally.
  const expectedTitles = config.amounts.map(
    (amount) => `${config.symbol}${amount.toFixed(config.precision)}`,
  );
  // An amount whose plain text already equals its formatted text cannot tell
  // the two apart.
  if (
    config.amounts.some(
      (amount, index) => String(amount) === expectedTitles[index],
    )
  ) {
    throw new Error(
      "an amount reads the same with and without currency formatting, so it cannot show the bug",
    );
  }

  try {
    const targets = await createTable(baseId, {
      name: `${suffix}-targets`,
      fields: [
        {
          name: AMOUNT,
          type: FieldType.Number,
          isPrimary: true,
          options: {
            formatting: {
              type: NumberFormattingType.Currency,
              precision: config.precision,
              symbol: config.symbol,
            },
          },
        },
      ],
      records: config.amounts.map((amount) => ({
        fields: { [AMOUNT]: amount },
      })),
    });
    tableIds.push(targets.id);
    const targetIds = targets.records.map((record) => record.id as string);

    const sources = await createTable(baseId, {
      name: `${suffix}-sources`,
      fields: [{ name: NAME, type: FieldType.SingleLineText, isPrimary: true }],
      records: [{ fields: { [NAME]: "source" } }],
    });
    tableIds.push(sources.id);
    const sourceRowId = sources.records[0].id as string;
    const link = await createField(sources.id, {
      name: "Amounts",
      type: FieldType.Link,
      options: {
        relationship: Relationship.ManyMany,
        foreignTableId: targets.id,
      },
    });

    const rowUrl = `/table/${sources.id}/record/${sourceRowId}`;
    const readCell = async () => {
      const response = await rawRequest<{ fields?: Record<string, unknown> }>(
        "GET",
        `${rowUrl}?fieldKeyType=${FieldKeyType.Id}`,
      );
      if (!isSuccess(response)) {
        throw new Error(
          `reading the source row answered ${describeResponse(response)}`,
        );
      }
      return response.data.fields?.[link.id];
    };

    // Fixture verification: the target rows show their amounts in the
    // currency format, and v2 answers the table read.
    const listed = await rawRequest<{
      records?: { id: string; fields: Record<string, unknown> }[];
    }>("GET", `/table/${targets.id}/record?fieldKeyType=${FieldKeyType.Id}`);
    if (!isSuccess(listed)) {
      throw new Error(
        `reading the target table answered ${describeResponse(listed)}`,
      );
    }
    const routing = assertServedByV2(listed.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });
    const storedAmounts = targetIds.map(
      (id) =>
        listed.data.records?.find((record) => record.id === id)?.fields[
          targets.fields[0].id
        ],
    );
    if (JSON.stringify(storedAmounts) !== JSON.stringify(config.amounts)) {
      throw new Error(
        `the target rows hold ${JSON.stringify(storedAmounts)}, expected ${JSON.stringify(config.amounts)}`,
      );
    }

    const expected = targetIds.map((id, index) => ({
      id,
      title: expectedTitles[index],
    }));
    const matches = (cell: unknown) => {
      const items = (Array.isArray(cell) ? cell : []) as LinkItem[];
      return (
        items.length === expected.length &&
        items.every(
          (item, index) =>
            item?.id === expected[index].id &&
            item?.title === expected[index].title,
        )
      );
    };

    const writes = [
      {
        label: "id objects without typecast",
        typecast: false,
        value: targetIds.map((id) => ({ id })),
      },
      {
        label: "a comma-separated id string with typecast",
        typecast: true,
        value: targetIds.join(","),
      },
    ];

    const probe = await bugCheckpoint(
      "a-link-written-by-id-keeps-the-currency-title",
      async () => {
        const problems: string[] = [];
        for (const write of writes) {
          // Start from an empty cell so each write is a real link change.
          const cleared = await rawRequest("PATCH", rowUrl, {
            fieldKeyType: FieldKeyType.Id,
            record: { fields: { [link.id]: null } },
          });
          if (!isSuccess(cleared)) {
            throw new Error(
              `clearing the link before writing ${write.label} answered ${describeResponse(cleared)}`,
            );
          }
          const written = await rawRequest<{
            fields?: Record<string, unknown>;
          }>("PATCH", rowUrl, {
            fieldKeyType: FieldKeyType.Id,
            typecast: write.typecast,
            record: { fields: { [link.id]: write.value } },
          });
          if (!isSuccess(written)) {
            problems.push(
              `writing ${write.label} answered ${describeResponse(written)}`,
            );
            continue;
          }
          const answered = written.data.fields?.[link.id];
          if (!matches(answered)) {
            problems.push(
              `writing ${write.label} answered the link as ${describeCell(answered)}`,
            );
          }
          const read = await readCell();
          if (!matches(read)) {
            problems.push(
              `after writing ${write.label} the link reads ${describeCell(read)}`,
            );
          }
        }
        if (problems.length > 0) {
          throw new Error(
            `a link written by id did not show the currency titles ${JSON.stringify(expected)}: ${problems.join("; ")}`,
          );
        }
        return { expected };
      },
    );

    return { details: { sourceTableId: sources.id, routing, ...probe } };
  } finally {
    await dropTables(bugCase.id, baseId, tableIds, permanentDeleteTable);
  }
};
