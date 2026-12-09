import { FieldType, ViewType } from "@teable/core";
import {
  createBase as apiCreateBase,
  getTableList as apiGetTableList,
  BaseNodeResourceType,
  permanentDeleteBase,
} from "@teable/openapi";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  TrashedDashboardFolderMoveCaseConfig,
} from "../types";
import { describeResponse, isSuccess, rawRequest } from "./raw-api";

// A folder holding a table and a dashboard -> the dashboard is deleted on its
// own -> the folder is moved to another project of the same space ->
// checkpoint: the move goes through, the table arrives in the other project,
// and the deleted dashboard stays in the trash of the project it was deleted
// from.
//
// A dashboard deleted on its own keeps its place in the sidebar's records
// until the sidebar is next read. A move in that window took the deleted
// dashboard along with the folder, failed to find it, and refused the whole
// move with "Dashboard not found". Apps, automations and routines in the same
// position were moved without their trash entries.
//
// The case must not read the sidebar between the delete and the move: that
// read is what tidies the deleted dashboard away and closes the window.

interface BaseNode {
  id: string;
  parentId?: string | null;
  resourceId: string;
}

interface TrashItem {
  id: string;
  resourceId: string;
  resourceType: string;
}

export const runTrashedDashboardFolderMoveCase = async (
  bugCase: BugCaseFor<"trashed-dashboard-folder-move">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: TrashedDashboardFolderMoveCaseConfig = bugCase.config;
  const spaceId = globalThis.testConfig.spaceId;
  const suffix = `${config.baseNamePrefix}-${context.runId}`;
  const baseIds: string[] = [];

  const createNode = async (baseId: string, body: Record<string, unknown>) => {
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
  const baseTrash = async (baseId: string) => {
    const response = await rawRequest<{ trashItems?: TrashItem[] }>(
      "GET",
      `/trash/items?resourceType=base&resourceId=${baseId}`,
    );
    if (!isSuccess(response)) {
      throw new Error(
        `reading the trash of ${baseId} answered ${describeResponse(response)}`,
      );
    }
    return response.data.trashItems ?? [];
  };

  try {
    const sourceId = (
      await apiCreateBase({ spaceId, name: `${suffix}-source` })
    ).data.id;
    baseIds.push(sourceId);
    const targetId = (
      await apiCreateBase({ spaceId, name: `${suffix}-target` })
    ).data.id;
    baseIds.push(targetId);

    const folder = await createNode(sourceId, {
      resourceType: BaseNodeResourceType.Folder,
      name: config.folderName,
    });
    const table = await createNode(sourceId, {
      resourceType: BaseNodeResourceType.Table,
      name: config.tableName,
      parentId: folder.id,
      fields: [{ name: "Name", type: FieldType.SingleLineText }],
      views: [{ name: "Grid view", type: ViewType.Grid }],
    });
    const dashboard = await createNode(sourceId, {
      resourceType: BaseNodeResourceType.Dashboard,
      name: config.dashboardName,
      parentId: folder.id,
    });

    const rows = await rawRequest("GET", `/table/${table.resourceId}/record`);
    if (!isSuccess(rows)) {
      throw new Error(`reading the table answered ${describeResponse(rows)}`);
    }
    const routing = assertServedByV2(rows.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });

    const deleted = await rawRequest(
      "DELETE",
      `/base/${sourceId}/dashboard/${dashboard.resourceId}`,
    );
    if (!isSuccess(deleted)) {
      throw new Error(
        `deleting the dashboard answered ${describeResponse(deleted)}`,
      );
    }
    // Fixture verification: the dashboard is in the source project's trash.
    // Only the trash is read here, never the sidebar.
    const before = await baseTrash(sourceId);
    if (!before.some((item) => item.resourceId === dashboard.resourceId)) {
      throw new Error(
        `the deleted dashboard is not in the source project's trash: ${JSON.stringify(before)}`,
      );
    }

    const probe = await bugCheckpoint(
      "a-folder-moves-past-a-dashboard-deleted-on-its-own",
      async () => {
        const moved = await rawRequest(
          "PUT",
          `/base/${sourceId}/node/${folder.id}/move`,
          { targetBaseId: targetId },
        );
        if (!isSuccess(moved)) {
          throw new Error(
            `moving the folder to the other project answered ${describeResponse(moved)}`,
          );
        }
        const targetTables = (await apiGetTableList(targetId)).data.map(
          (candidate: { id: string }) => candidate.id,
        );
        if (!targetTables.includes(table.resourceId)) {
          throw new Error(
            `after the move the other project lists the tables ${JSON.stringify(targetTables)}, ` +
              `without the table ${table.resourceId} that was in the folder`,
          );
        }
        const after = await baseTrash(sourceId);
        if (!after.some((item) => item.resourceId === dashboard.resourceId)) {
          throw new Error(
            `after the move the deleted dashboard is gone from the source project's trash: ` +
              JSON.stringify(after),
          );
        }
        return { moveStatus: moved.status, targetTables };
      },
    );

    return {
      details: {
        sourceId,
        targetId,
        folderNodeId: folder.id,
        dashboardId: dashboard.resourceId,
        routing,
        ...probe,
      },
    };
  } finally {
    for (const id of [...baseIds].reverse()) {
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
