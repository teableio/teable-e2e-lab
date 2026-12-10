import { FieldKeyType, FieldType, Relationship } from "@teable/core";
import { createTable, permanentDeleteTable } from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  LinkMixedEntriesRejectedCaseConfig,
} from "../types";
import { describeResponse, dropTables, isSuccess, rawRequest } from "./raw-api";

// A source row linked to two target rows in a set order -> write the link
// with lists that mix link objects and names, or carry an empty id ->
// checkpoint: every such write is refused with 400 and the row still holds the
// two rows it had, in the same order.
//
// A link list was judged by its first entry only. A list starting with a name
// was treated as names, so an object after it was silently dropped and the
// link replaced; a list starting with an object passed every later entry
// through unchecked, and an entry with no usable id could be stored as a link
// that points at nothing.

const NAME = "Name";
const LINKS = "Links";

type LinkItem = { id?: string; title?: string };

const describeCell = (cell: unknown) => JSON.stringify(cell ?? null);

export const runLinkMixedEntriesRejectedCase = async (
  bugCase: BugCaseFor<"link-mixed-entries-rejected">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: LinkMixedEntriesRejectedCaseConfig = bugCase.config;
  const baseId = globalThis.testConfig.baseId;
  const suffix = `${config.tableNamePrefix}-${context.runId}`;
  const tableIds: string[] = [];

  try {
    const targets = await createTable(baseId, {
      name: `${suffix}-targets`,
      fields: [{ name: NAME, type: FieldType.SingleLineText, isPrimary: true }],
      records: [
        { fields: { [NAME]: config.firstTitle } },
        { fields: { [NAME]: config.secondTitle } },
      ],
    });
    tableIds.push(targets.id);
    const firstId = targets.records[0].id as string;
    const secondId = targets.records[1].id as string;

    const sources = await createTable(baseId, {
      name: `${suffix}-sources`,
      fields: [
        { name: NAME, type: FieldType.SingleLineText, isPrimary: true },
        {
          name: LINKS,
          type: FieldType.Link,
          options: {
            relationship: Relationship.ManyMany,
            foreignTableId: targets.id,
            lookupFieldId: targets.fields[0].id,
            isOneWay: true,
          },
        },
      ],
      records: [],
    });
    tableIds.push(sources.id);

    // Second row first, so "kept its order" cannot be the target table's
    // natural order.
    const expected = [
      { id: secondId, title: config.secondTitle },
      { id: firstId, title: config.firstTitle },
    ];
    const created = await rawRequest<{ records?: { id: string }[] }>(
      "POST",
      `/table/${sources.id}/record`,
      {
        fieldKeyType: FieldKeyType.Name,
        records: [
          {
            fields: {
              [NAME]: "linked",
              [LINKS]: expected.map(({ id }) => ({ id })),
            },
          },
        ],
      },
    );
    const rowId = created.data.records?.[0]?.id;
    if (!isSuccess(created) || !rowId) {
      throw new Error(
        `creating the linked row answered ${describeResponse(created)}`,
      );
    }
    const rowUrl = `/table/${sources.id}/record/${rowId}`;

    const readCell = async () => {
      const response = await rawRequest<{ fields?: Record<string, unknown> }>(
        "GET",
        `${rowUrl}?fieldKeyType=${FieldKeyType.Name}`,
      );
      if (!isSuccess(response)) {
        throw new Error(
          `reading the linked row answered ${describeResponse(response)}`,
        );
      }
      return response.data.fields?.[LINKS];
    };
    const holdsExpected = (cell: unknown) => {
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

    // Fixture verification: the row holds both links in the order written,
    // and v2 answers the table read.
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
    const seeded = listed.data.records?.find((record) => record.id === rowId)
      ?.fields[LINKS];
    if (!holdsExpected(seeded)) {
      throw new Error(
        `the linked row holds ${describeCell(seeded)}, expected ${describeCell(expected)}`,
      );
    }

    const writes = [
      {
        label: "a name followed by a link object, with typecast",
        typecast: true,
        value: [config.firstTitle, { id: secondId }],
      },
      {
        label: "a link object followed by a name, without typecast",
        typecast: false,
        value: [{ id: firstId }, config.secondTitle],
      },
      {
        label: "a link object with an empty id, without typecast",
        typecast: false,
        value: [{ id: firstId }, { id: "" }],
      },
    ];

    const probe = await bugCheckpoint(
      "a-mixed-link-list-is-refused-whole",
      async () => {
        const problems: string[] = [];
        for (const write of writes) {
          const response = await rawRequest("PATCH", rowUrl, {
            fieldKeyType: FieldKeyType.Name,
            typecast: write.typecast,
            record: { fields: { [LINKS]: write.value } },
          });
          if (response.status !== 400) {
            problems.push(
              `writing ${write.label} (${JSON.stringify(write.value)}) answered ${describeResponse(response)}, expected 400`,
            );
          }
          const after = await readCell();
          if (!holdsExpected(after)) {
            problems.push(
              `after writing ${write.label} the link reads ${describeCell(after)}`,
            );
          }
        }
        if (problems.length > 0) {
          throw new Error(
            `a malformed link list was not refused whole, expected the row to keep ${describeCell(expected)}: ${problems.join("; ")}`,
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
