import { FieldType } from "@teable/core";
import {
  createBase as apiCreateBase,
  permanentDeleteBase,
} from "@teable/openapi";
import { createTable } from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import { fixtureDb } from "../fixture-db";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  FieldlessTableTrashCaseConfig,
} from "../types";
import { describeResponse, isSuccess, rawRequest, sleep } from "./raw-api";

// An older table whose every column was removed long ago -> move it to the
// trash -> checkpoint: the request succeeds, the table leaves the base's list
// and shows up in the trash, and its healthy neighbour is untouched.
//
// Bases that have been around for years can hold a table with no live column
// at all: every column was deleted under rules that no longer exist, and the
// table stayed behind. Moving such a table to the trash read it as an ordinary
// table, which must have a primary column, found none, and refused with
// "Invalid FieldId" - so the person could see a broken table in their sidebar
// and had no way to get rid of it.
//
// The fieldless state is written with SQL, marking the table's columns as
// deleted, because nothing a person can do today leaves a table without a
// primary column.

const TITLE_FIELD = "Title";

interface TrashItem {
  resourceId?: string;
  resourceIds?: string[];
}

export const runFieldlessTableTrashCase = async (
  bugCase: BugCaseFor<"fieldless-table-trash">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: FieldlessTableTrashCaseConfig = bugCase.config;
  const spaceId = globalThis.testConfig.spaceId;
  const suffix = `${config.baseNamePrefix}-${context.runId}`;
  let baseId = "";
  let legacyTableId = "";

  try {
    // Its own base, with version history never turned on: a base that keeps
    // history refuses to trash a fieldless table on purpose, and that is a
    // different question.
    baseId = (await apiCreateBase({ spaceId, name: suffix })).data.id;
    const healthy = await createTable(baseId, {
      name: "Healthy",
      fields: [
        { name: TITLE_FIELD, type: FieldType.SingleLineText, isPrimary: true },
      ],
      records: [{ fields: { [TITLE_FIELD]: config.healthyTitle } }],
    });
    const legacy = await createTable(baseId, {
      name: "Legacy",
      fields: [
        { name: TITLE_FIELD, type: FieldType.SingleLineText, isPrimary: true },
      ],
      records: [{ fields: { [TITLE_FIELD]: config.legacyTitle } }],
    });
    legacyTableId = legacy.id;

    // The state an old base carries: the table is there, its columns are not.
    const db = fixtureDb(context.app);
    const archived = await db.execute(
      `UPDATE "field" SET "deleted_time" = $1 WHERE "table_id" = $2 AND "deleted_time" IS NULL`,
      new Date(config.columnsDeletedAt),
      legacy.id,
    );
    const live = await db.query<{ count: number | bigint }[]>(
      `SELECT count(*)::int AS count FROM "field" WHERE "table_id" = $1 AND "deleted_time" IS NULL`,
      legacy.id,
    );
    if (archived < 1 || Number(live[0]?.count ?? -1) !== 0) {
      throw new Error(
        `marking the legacy table's columns deleted touched ${archived} rows and left ` +
          `${String(live[0]?.count)} live - the fixture is not in place`,
      );
    }

    // The request under test. Its routing is stamped before the handler
    // runs, so a refusal still says which engine answered.
    const deleted = await rawRequest(
      "DELETE",
      `/base/${baseId}/table/${legacy.id}`,
    );
    const routing = assertServedByV2(deleted.headers, {
      operation: "DELETE /base/{baseId}/table/{tableId}",
      feature: "deleteTable",
    });

    const probe = await bugCheckpoint(
      "a-table-with-no-live-columns-can-be-trashed",
      async () => {
        if (!isSuccess(deleted)) {
          throw new Error(
            `moving a table with no live columns to the trash answered ${describeResponse(deleted)}`,
          );
        }

        const after = await rawRequest<{ id: string }[]>(
          "GET",
          `/base/${baseId}/table`,
        );
        const ids = (after.data ?? []).map((table) => table.id);
        if (
          !isSuccess(after) ||
          ids.includes(legacy.id) ||
          !ids.includes(healthy.id)
        ) {
          throw new Error(
            `after the delete the base lists ${JSON.stringify(ids)} - expected ${healthy.id} without ${legacy.id}`,
          );
        }

        let trashed: TrashItem[] = [];
        const deadline = Date.now() + config.settleTimeoutMs;
        for (;;) {
          const trash = await rawRequest<{ trashItems?: TrashItem[] }>(
            "GET",
            `/trash/items?resourceId=${baseId}&resourceType=base`,
          );
          trashed = trash.data?.trashItems ?? [];
          const found = trashed.some(
            (item) =>
              item.resourceId === legacy.id ||
              (item.resourceIds ?? []).includes(legacy.id),
          );
          if (found) {
            break;
          }
          if (Date.now() > deadline) {
            throw new Error(
              `the trash does not hold the deleted table: ${JSON.stringify(trashed)}`,
            );
          }
          await sleep(250);
        }

        const healthyRows = await rawRequest<{
          records?: { fields: Record<string, unknown> }[];
        }>("GET", `/table/${healthy.id}/record?fieldKeyType=name`);
        const titles = (healthyRows.data?.records ?? []).map(
          (record) => record.fields[TITLE_FIELD],
        );
        if (
          !isSuccess(healthyRows) ||
          titles.join(",") !== config.healthyTitle
        ) {
          throw new Error(
            `the healthy table now reads ${describeResponse(healthyRows)}`,
          );
        }
        return { remainingTableIds: ids, trashItems: trashed.length };
      },
    );

    return {
      details: {
        baseId,
        legacyTableId,
        healthyTableId: healthy.id,
        routing,
        ...probe,
      },
    };
  } finally {
    if (baseId) {
      try {
        // Give the columns back first, so the purge meets an ordinary table
        // and cannot fail for a reason this case is not about.
        if (legacyTableId) {
          await fixtureDb(context.app).execute(
            `UPDATE "field" SET "deleted_time" = NULL WHERE "table_id" = $1`,
            legacyTableId,
          );
        }
        await permanentDeleteBase(baseId);
      } catch (error) {
        console.warn(
          `[e2e-lab] cleanup failed for ${bugCase.id} (base ${baseId}): ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }
  }
};
