import { FieldType, Relationship } from "@teable/core";
import {
  createBase as apiCreateBase,
  getTableList as apiGetTableList,
  permanentDeleteBase,
} from "@teable/openapi";
import { createField, createTable } from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import { fixtureDb } from "../fixture-db";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  LegacyTextOrderColumnDuplicateCaseConfig,
} from "../types";
import { describeResponse, isSuccess, rawRequest } from "./raw-api";

// A base with a link whose order column is stored as text, the way older bases
// still carry it -> duplicate the base with its rows -> checkpoint: the copy is
// made, and its rows keep their link and their other values.
//
// Current bases store a link's order column as a number. The copy created the
// number column on the new table and inserted the source values as they were,
// so a source column stored as text was refused by the database and the whole
// duplicate failed with a server error.
//
// The text column is written with SQL because nothing a person can do today
// produces it; it is what an old base still holds.

const NAME_FIELD = "Name";
const STATUS_FIELD = "Status";
const LINK_FIELD = "Customer";

export const runLegacyTextOrderColumnDuplicateCase = async (
  bugCase: BugCaseFor<"legacy-text-order-column-duplicate">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: LegacyTextOrderColumnDuplicateCaseConfig = bugCase.config;
  const spaceId = globalThis.testConfig.spaceId;
  const suffix = `${config.baseNamePrefix}-${context.runId}`;
  let sourceBaseId = "";
  let copyId = "";

  try {
    sourceBaseId = (await apiCreateBase({ spaceId, name: `${suffix}-source` }))
      .data.id;
    const customers = await createTable(sourceBaseId, {
      name: "Customers",
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
      ],
      records: [{ fields: { [NAME_FIELD]: config.customerName } }],
    });
    const orders = await createTable(sourceBaseId, {
      name: "Orders",
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
        { name: STATUS_FIELD, type: FieldType.SingleLineText },
      ],
      records: [
        { fields: { [NAME_FIELD]: "Order 1", [STATUS_FIELD]: config.status } },
      ],
    });
    const link = await createField(orders.id, {
      name: LINK_FIELD,
      type: FieldType.Link,
      options: {
        relationship: Relationship.ManyOne,
        foreignTableId: customers.id,
      },
    });
    const linked = await rawRequest(
      "PATCH",
      `/table/${orders.id}/record/${orders.records[0].id}`,
      {
        fieldKeyType: "id",
        record: { fields: { [link.id]: { id: customers.records[0].id } } },
      },
    );
    if (!isSuccess(linked)) {
      throw new Error(`linking the order answered ${describeResponse(linked)}`);
    }

    // The state an old base carries: the link's order column stored as text.
    const db = fixtureDb(context.app);
    const physical = await db.physicalTable(orders.id);
    const tableRef = `"${physical.schema}"."${physical.table}"`;
    const orderColumn = `__fk_${link.id}_order`;
    const existing = await db.query<{ type: string }[]>(
      `SELECT data_type AS type FROM information_schema.columns
        WHERE table_schema = $1 AND table_name = $2 AND column_name = $3`,
      physical.schema,
      physical.table,
      orderColumn,
    );
    const columnType =
      config.columnType === "varchar" ? "varchar(255)" : "text";
    if (existing.length > 0) {
      await db.execute(
        `ALTER TABLE ${tableRef} ALTER COLUMN "${orderColumn}" TYPE ${columnType} USING "${orderColumn}"::text`,
      );
    } else {
      await db.execute(
        `ALTER TABLE ${tableRef} ADD COLUMN "${orderColumn}" ${columnType}`,
      );
    }
    await db.execute(
      `UPDATE ${tableRef} SET "${orderColumn}" = $1`,
      config.orderValue,
    );

    // Fixture verification: the column is there, stored as text.
    const placed = await db.query<{ type: string }[]>(
      `SELECT data_type AS type FROM information_schema.columns
        WHERE table_schema = $1 AND table_name = $2 AND column_name = $3`,
      physical.schema,
      physical.table,
      orderColumn,
    );
    const placedType = placed[0]?.type;
    if (placedType !== "text" && placedType !== "character varying") {
      throw new Error(
        `the order column is ${JSON.stringify(placedType)} - the fixture is not in place`,
      );
    }

    const probe = await bugCheckpoint(
      "a-base-with-a-text-order-column-can-be-copied",
      async () => {
        const duplicated = await rawRequest<{ id?: string }>(
          "POST",
          "/base/duplicate",
          {
            fromBaseId: sourceBaseId,
            spaceId,
            name: `${suffix}-copy`,
            withRecords: true,
          },
        );
        if (!isSuccess(duplicated) || !duplicated.data?.id) {
          throw new Error(
            `duplicating the base answered ${describeResponse(duplicated)}`,
          );
        }
        copyId = duplicated.data.id;
        const routing = assertServedByV2(duplicated.headers, {
          operation: "POST /base/duplicate",
          feature: "duplicateBase",
        });

        const copied = await apiGetTableList(copyId);
        const copiedOrders = copied.data.find(
          (table: { name: string }) => table.name === "Orders",
        );
        if (!copiedOrders) {
          throw new Error(
            `the copy has no Orders table: ${JSON.stringify(copied.data.map((t: { name: string }) => t.name))}`,
          );
        }
        const rows = await rawRequest<{
          records?: { fields: Record<string, unknown> }[];
        }>("GET", `/table/${copiedOrders.id}/record?fieldKeyType=name`);
        if (!isSuccess(rows)) {
          throw new Error(
            `reading the copied orders answered ${describeResponse(rows)}`,
          );
        }
        const fields = rows.data.records?.[0]?.fields ?? {};
        const customer = fields[LINK_FIELD] as { title?: string } | undefined;
        if (
          fields[STATUS_FIELD] !== config.status ||
          customer?.title !== config.customerName
        ) {
          throw new Error(
            `the copied order reads ${JSON.stringify(fields)}, expected ${STATUS_FIELD} ` +
              `${JSON.stringify(config.status)} linked to ${JSON.stringify(config.customerName)}`,
          );
        }
        return { routing, copiedFields: fields };
      },
    );

    return {
      details: { sourceBaseId, copyId, orderColumnType: placedType, ...probe },
    };
  } finally {
    for (const id of [copyId, sourceBaseId]) {
      if (!id) {
        continue;
      }
      try {
        await permanentDeleteBase(id);
      } catch (error) {
        console.warn(
          `[e2e-lab] cleanup failed for ${bugCase.id} (base ${id}): ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }
  }
};
