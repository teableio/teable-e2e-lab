import { FieldKeyType, FieldType, Relationship } from "@teable/core";
import { createTable, permanentDeleteTable } from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  LinkTitleRecPrefixTypecastCaseConfig,
} from "../types";
import { describeResponse, dropTables, isSuccess, rawRequest } from "./raw-api";

// A target table with a row named "recipe" and a row with an ordinary name,
// and a source table with a one-row link and a many-row link to it -> create
// and update source rows with typecast, filling the links in by name ->
// checkpoint: every write succeeds and each link holds the row that carries
// that name.
//
// Filling a link in by typing the other row's name is what imports, pasted
// columns and scripts do. A name that merely starts with "rec" was taken for a
// record id, so the write either answered 400 or saved an empty link, and the
// row named "recipe" could not be linked by name at all.

const NAME = "Name";
const SINGLE = "Single";
const MULTIPLE = "Multiple";

type LinkCell = { id?: string; title?: string } | null | undefined;

const describeCell = (cell: unknown) => JSON.stringify(cell ?? null);

const idsOf = (cell: unknown): string[] => {
  if (cell == null) return [];
  const items = Array.isArray(cell) ? cell : [cell];
  return items.map((item) => (item as { id?: string })?.id ?? "(no id)");
};

export const runLinkTitleRecPrefixTypecastCase = async (
  bugCase: BugCaseFor<"link-title-rec-prefix-typecast">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: LinkTitleRecPrefixTypecastCaseConfig = bugCase.config;
  const baseId = globalThis.testConfig.baseId;
  const suffix = `${config.tableNamePrefix}-${context.runId}`;
  const tableIds: string[] = [];

  if (!config.recPrefixedTitle.startsWith("rec")) {
    throw new Error(
      `recPrefixedTitle ${JSON.stringify(config.recPrefixedTitle)} does not start with "rec", so it cannot show the bug`,
    );
  }

  try {
    const targets = await createTable(baseId, {
      name: `${suffix}-targets`,
      fields: [{ name: NAME, type: FieldType.SingleLineText, isPrimary: true }],
      records: [
        { fields: { [NAME]: config.recPrefixedTitle } },
        { fields: { [NAME]: config.plainTitle } },
      ],
    });
    tableIds.push(targets.id);
    const recPrefixedId = targets.records[0].id as string;
    const plainId = targets.records[1].id as string;

    const sources = await createTable(baseId, {
      name: `${suffix}-sources`,
      fields: [
        { name: NAME, type: FieldType.SingleLineText, isPrimary: true },
        ...[
          { name: SINGLE, relationship: Relationship.ManyOne },
          { name: MULTIPLE, relationship: Relationship.ManyMany },
        ].map(({ name, relationship }) => ({
          name,
          type: FieldType.Link,
          options: {
            relationship,
            foreignTableId: targets.id,
            lookupFieldId: targets.fields[0].id,
            isOneWay: true,
          },
        })),
      ],
      records: [],
    });
    tableIds.push(sources.id);

    const readRow = async (recordId: string) => {
      const response = await rawRequest<{ fields?: Record<string, unknown> }>(
        "GET",
        `/table/${sources.id}/record/${recordId}?fieldKeyType=${FieldKeyType.Name}`,
      );
      if (!isSuccess(response)) {
        throw new Error(
          `reading row ${recordId} answered ${describeResponse(response)}`,
        );
      }
      return response.data.fields ?? {};
    };

    // Fixture verification: a row linked by id to the plain-named target
    // stands, and v2 answers the table read.
    const seeded = await rawRequest<{ records?: { id: string }[] }>(
      "POST",
      `/table/${sources.id}/record`,
      {
        fieldKeyType: FieldKeyType.Name,
        records: [
          {
            fields: {
              [NAME]: "linked-by-id",
              [SINGLE]: { id: plainId },
              [MULTIPLE]: [{ id: plainId }],
            },
          },
        ],
      },
    );
    if (!isSuccess(seeded) || !seeded.data.records?.[0]?.id) {
      throw new Error(
        `seeding a row linked by id answered ${describeResponse(seeded)}`,
      );
    }
    const seededRowId = seeded.data.records[0].id;
    const listed = await rawRequest<{
      records?: { id: string; fields: Record<string, unknown> }[];
    }>("GET", `/table/${sources.id}/record?fieldKeyType=${FieldKeyType.Name}`);
    if (!isSuccess(listed)) {
      throw new Error(
        `reading the source table answered ${describeResponse(listed)}`,
      );
    }
    const routing = assertServedByV2(listed.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });
    const seededRow = listed.data.records?.find((r) => r.id === seededRowId);
    if (
      (seededRow?.fields[SINGLE] as LinkCell)?.id !== plainId ||
      idsOf(seededRow?.fields[MULTIPLE]).join() !== plainId
    ) {
      throw new Error(
        `the row linked by id does not hold ${plainId}: ${describeCell(seededRow?.fields)}`,
      );
    }

    const probe = await bugCheckpoint(
      "a-rec-prefixed-title-links-by-name",
      async () => {
        const problems: string[] = [];
        const expectLinks = (
          label: string,
          fields: Record<string, unknown>,
          single: string,
          multiple: string[],
        ) => {
          const gotSingle = idsOf(fields[SINGLE]);
          if (gotSingle.join() !== single) {
            problems.push(
              `${label}: ${SINGLE} holds ${describeCell(fields[SINGLE])}, expected the row ${single}`,
            );
          }
          const gotMultiple = idsOf(fields[MULTIPLE]);
          if (gotMultiple.join() !== multiple.join()) {
            problems.push(
              `${label}: ${MULTIPLE} holds ${describeCell(fields[MULTIPLE])}, expected the rows ${JSON.stringify(multiple)}`,
            );
          }
        };

        // Create by name.
        const created = await rawRequest<{ records?: { id: string }[] }>(
          "POST",
          `/table/${sources.id}/record`,
          {
            fieldKeyType: FieldKeyType.Name,
            typecast: true,
            records: [
              {
                fields: {
                  [NAME]: "created-by-name",
                  [SINGLE]: config.recPrefixedTitle,
                  [MULTIPLE]: [config.recPrefixedTitle, config.plainTitle],
                },
              },
            ],
          },
        );
        const createdId = created.data.records?.[0]?.id;
        if (!isSuccess(created) || !createdId) {
          problems.push(
            `creating a row with ${JSON.stringify(config.recPrefixedTitle)} typed into the links answered ${describeResponse(created)}`,
          );
        } else {
          expectLinks("created row", await readRow(createdId), recPrefixedId, [
            recPrefixedId,
            plainId,
          ]);
        }

        // Update by name, over a row that already links somewhere else.
        const updated = await rawRequest(
          "PATCH",
          `/table/${sources.id}/record/${seededRowId}`,
          {
            fieldKeyType: FieldKeyType.Name,
            typecast: true,
            record: {
              fields: {
                [SINGLE]: config.recPrefixedTitle,
                [MULTIPLE]: config.recPrefixedTitle,
              },
            },
          },
        );
        if (!isSuccess(updated)) {
          problems.push(
            `updating a row with ${JSON.stringify(config.recPrefixedTitle)} typed into the links answered ${describeResponse(updated)}`,
          );
        } else {
          expectLinks(
            "updated row",
            await readRow(seededRowId),
            recPrefixedId,
            [recPrefixedId],
          );
        }

        if (problems.length > 0) {
          throw new Error(
            `a link filled in by a name starting with "rec" did not hold that row: ${problems.join("; ")}`,
          );
        }
        return { createdId };
      },
    );

    return {
      details: { sourceTableId: sources.id, routing, ...probe },
    };
  } finally {
    await dropTables(bugCase.id, baseId, tableIds, permanentDeleteTable);
  }
};
