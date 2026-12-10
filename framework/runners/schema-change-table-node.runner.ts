import { FieldType, ViewType } from "@teable/core";
import {
  createBase as apiCreateBase,
  BaseNodeResourceType,
  permanentDeleteBase,
} from "@teable/openapi";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import { fixtureDb } from "../fixture-db";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  SchemaChangeTableNodeCaseConfig,
} from "../types";
import { describeResponse, isSuccess, rawRequest } from "./raw-api";

// A table inside a folder of the sidebar, caught in the middle of a column
// change -> either the sidebar is read again after a change elsewhere in the
// project, or the folder is deleted -> checkpoint: the table keeps its place
// in its folder, or goes to the trash with the folder.
//
// While a column is being added, deleted or converted, the table is briefly
// marked as being worked on. The sidebar counted a table in that state as
// gone. Reading the sidebar after any other change in the project dropped the
// table's entry, and it came back later at the top level, out of its folder.
// Deleting the folder skipped the table entirely, so the table stayed and
// reappeared at the top level instead of going to the trash with its folder.
//
// The "being worked on" mark is written with SQL. A real column change holds
// it only for a moment, and the case has to look at the sidebar inside that
// moment every time, not by chance.

interface BaseNode {
  id: string;
  parentId?: string | null;
  resourceType: string;
  resourceId: string;
}

export const runSchemaChangeTableNodeCase = async (
  bugCase: BugCaseFor<"schema-change-table-node">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: SchemaChangeTableNodeCaseConfig = bugCase.config;
  const spaceId = globalThis.testConfig.spaceId;
  const suffix = `${config.baseNamePrefix}-${context.runId}`;
  let baseId = "";
  let tableId = "";

  const createNode = async (body: Record<string, unknown>) => {
    const response = await rawRequest<BaseNode>(
      "POST",
      `/base/${baseId}/node`,
      body,
    );
    if (!isSuccess(response) || !response.data?.id) {
      throw new Error(
        `creating the ${String(body.resourceType)} node answered ${describeResponse(response)}`,
      );
    }
    return response.data;
  };

  try {
    baseId = (await apiCreateBase({ spaceId, name: suffix })).data.id;
    const folder = await createNode({
      resourceType: BaseNodeResourceType.Folder,
      name: config.folderName,
    });
    const table = await createNode({
      resourceType: BaseNodeResourceType.Table,
      name: config.tableName,
      parentId: folder.id,
      fields: [{ name: "Name", type: FieldType.SingleLineText }],
      views: [{ name: "Grid view", type: ViewType.Grid }],
    });
    tableId = table.resourceId;
    if (table.parentId !== folder.id) {
      throw new Error(
        `the table node was created under ${JSON.stringify(table.parentId)}, expected the folder ${folder.id}`,
      );
    }

    // The table answers reads before it is marked; this also proves the
    // table is served by v2, whose column changes set the mark.
    const rows = await rawRequest("GET", `/table/${tableId}/record`);
    if (!isSuccess(rows)) {
      throw new Error(`reading the table answered ${describeResponse(rows)}`);
    }
    const routing = assertServedByV2(rows.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });

    // Setup: the mark a column change holds while it runs.
    const db = fixtureDb(context.app);
    await db.execute(
      `UPDATE "table_meta" SET "provision_state" = 'pending' WHERE "id" = $1`,
      tableId,
    );
    const marked = await db.query<{ state: string }[]>(
      `SELECT "provision_state"::text AS state FROM "table_meta" WHERE "id" = $1`,
      tableId,
    );
    if (marked[0]?.state !== "pending") {
      throw new Error(
        `the table reads provision state ${JSON.stringify(marked[0]?.state)} - the fixture is not in place`,
      );
    }

    // A change elsewhere in the project, so the next sidebar read is built
    // afresh and not served from what was read before the mark.
    await createNode({
      resourceType: BaseNodeResourceType.Folder,
      name: `${config.folderName} (other)`,
    });

    const probe =
      config.observation === "tree"
        ? await bugCheckpoint(
            "a-table-mid-column-change-keeps-its-place-in-the-sidebar",
            async () => {
              const tree = await rawRequest<{ nodes?: BaseNode[] }>(
                "GET",
                `/base/${baseId}/node/tree`,
              );
              if (!isSuccess(tree)) {
                throw new Error(
                  `reading the sidebar answered ${describeResponse(tree)}`,
                );
              }
              const nodes = tree.data.nodes ?? [];
              const entry = nodes.find((node) => node.resourceId === tableId);
              if (!entry) {
                throw new Error(
                  `the sidebar has no entry for the table while a column change is running; it lists ` +
                    JSON.stringify(
                      nodes.map((node) => `${node.resourceType}:${node.id}`),
                    ),
                );
              }
              if (entry.id !== table.id || entry.parentId !== folder.id) {
                throw new Error(
                  `the table's sidebar entry is ${entry.id} under ${JSON.stringify(entry.parentId)}, ` +
                    `expected ${table.id} under the folder ${folder.id}`,
                );
              }
              return { entry };
            },
          )
        : await bugCheckpoint(
            "a-folder-delete-takes-a-table-mid-column-change-to-the-trash",
            async () => {
              const deleted = await rawRequest(
                "DELETE",
                `/base/${baseId}/node/${folder.id}`,
              );
              if (!isSuccess(deleted)) {
                throw new Error(
                  `deleting the folder answered ${describeResponse(deleted)}`,
                );
              }
              const items = await rawRequest<{
                trashItems?: { resourceId: string; resourceType: string }[];
              }>(
                "GET",
                `/trash/items?resourceType=folder&resourceId=${folder.resourceId}`,
              );
              if (!isSuccess(items)) {
                throw new Error(
                  `reading what the deleted folder holds answered ${describeResponse(items)}`,
                );
              }
              const held = items.data.trashItems ?? [];
              if (!held.some((item) => item.resourceId === tableId)) {
                throw new Error(
                  `the deleted folder's trash does not hold the table that was in it; it holds ` +
                    `${JSON.stringify(held.map((item) => `${item.resourceType}:${item.resourceId}`))} - ` +
                    "the table was left out of the delete and stays in the project",
                );
              }
              return { trashed: held.map((item) => item.resourceId) };
            },
          );

    return {
      details: {
        baseId,
        tableId,
        tableNodeId: table.id,
        folderNodeId: folder.id,
        routing,
        ...probe,
      },
    };
  } finally {
    if (tableId) {
      try {
        const db = fixtureDb(context.app);
        await db.execute(
          `UPDATE "table_meta" SET "provision_state" = 'ready'
            WHERE "id" = $1 AND "provision_state" = 'pending'`,
          tableId,
        );
      } catch (error) {
        console.warn(
          `[e2e-lab] resetting the table state failed for ${bugCase.id} (table ${tableId}): ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }
    if (baseId) {
      try {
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
