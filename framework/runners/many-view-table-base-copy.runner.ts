import { FieldType, ViewType } from "@teable/core";
import {
  createBase as apiCreateBase,
  getTableList as apiGetTableList,
  permanentDeleteBase,
} from "@teable/openapi";
import { createTable } from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  ManyViewTableBaseCopyCaseConfig,
} from "../types";
import { describeResponse, isSuccess, rawRequest } from "./raw-api";

// A base with one table that has grown past 20 views -> duplicate the base ->
// checkpoint: the copy is made and its table has every view, in order.
//
// A brand-new table may start with at most 20 views; a table that already
// exists may hold up to 100. Copying a whole base (duplicating it, making a
// template from it, importing it from a file) checked every copied table
// against the new-table budget, so a table that had grown past 20 views
// could not be copied, and the user got a bare "Internal Server Error".

const NAME_FIELD = "Name";
const TABLE_NAME = "Tasks";

interface ViewRead {
  id: string;
  name: string;
}

export const runManyViewTableBaseCopyCase = async (
  bugCase: BugCaseFor<"many-view-table-base-copy">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: ManyViewTableBaseCopyCaseConfig = bugCase.config;
  const spaceId = globalThis.testConfig.spaceId;
  const suffix = `${config.baseNamePrefix}-${context.runId}`;
  let sourceBaseId = "";
  let copyId = "";

  const listViews = async (tableId: string) => {
    const response = await rawRequest<ViewRead[]>(
      "GET",
      `/table/${tableId}/view`,
    );
    if (!isSuccess(response) || !Array.isArray(response.data)) {
      throw new Error(
        `listing the views of ${tableId} answered ${describeResponse(response)}`,
      );
    }
    return response.data.map((view) => view.name);
  };

  try {
    sourceBaseId = (await apiCreateBase({ spaceId, name: `${suffix}-source` }))
      .data.id;
    const table = await createTable(sourceBaseId, {
      name: TABLE_NAME,
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
      ],
      records: [{ fields: { [NAME_FIELD]: "row-1" } }],
    });

    const rows = await rawRequest("GET", `/table/${table.id}/record`);
    if (!isSuccess(rows)) {
      throw new Error(`reading the table answered ${describeResponse(rows)}`);
    }
    const routing = assertServedByV2(rows.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });

    // Views are added one at a time, the way a table grows past the budget a
    // new table starts with.
    const startingViews = (await listViews(table.id)).length;
    for (let index = 1; index <= config.viewCount - startingViews; index++) {
      const created = await rawRequest("POST", `/table/${table.id}/view`, {
        type: ViewType.Grid,
        name: `View ${index}`,
      });
      if (!isSuccess(created)) {
        throw new Error(
          `adding view ${index} answered ${describeResponse(created)}`,
        );
      }
    }
    // Fixture verification: the table holds more views than a new one may.
    const sourceViews = await listViews(table.id);
    if (sourceViews.length !== config.viewCount || sourceViews.length <= 20) {
      throw new Error(
        `the source table holds ${sourceViews.length} views, expected ${config.viewCount} (more than 20)`,
      );
    }

    const probe = await bugCheckpoint(
      "a-base-whose-table-has-more-than-20-views-can-be-copied",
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
            `duplicating a base whose table has ${sourceViews.length} views answered ` +
              describeResponse(duplicated),
          );
        }
        copyId = duplicated.data.id;
        const duplicateRouting = assertServedByV2(duplicated.headers, {
          operation: "POST /base/duplicate",
          feature: "duplicateBase",
        });

        const copied = (await apiGetTableList(copyId)).data.find(
          (candidate: { name: string }) => candidate.name === TABLE_NAME,
        );
        if (!copied) {
          throw new Error(`the copy has no ${TABLE_NAME} table`);
        }
        const copiedViews = await listViews(copied.id);
        if (JSON.stringify(copiedViews) !== JSON.stringify(sourceViews)) {
          throw new Error(
            `the copied table has the views ${JSON.stringify(copiedViews)}, expected ` +
              JSON.stringify(sourceViews),
          );
        }
        return { duplicateRouting, copiedViewCount: copiedViews.length };
      },
    );

    return {
      details: { sourceBaseId, copyId, routing, ...probe },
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
