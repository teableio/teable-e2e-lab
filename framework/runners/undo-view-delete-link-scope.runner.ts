import { FieldType, Relationship } from "@teable/core";
import {
  createField,
  createTable,
  permanentDeleteTable,
} from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  UndoViewDeleteLinkScopeCaseConfig,
} from "../types";
import { describeResponse, isSuccess, rawRequest } from "./raw-api";

// A link whose picker only offers the rows of one view -> delete that view,
// then undo -> checkpoint: the view is back, the link is limited to it again,
// and the picker offers only that view's rows.
//
// Deleting a view clears it from every link that was limited to it, so the
// picker offers every row. Undo brought the view back but not the limit, so
// the picker kept offering rows the view had been chosen to leave out.

const TITLE_FIELD = "Title";

export const runUndoViewDeleteLinkScopeCase = async (
  bugCase: BugCaseFor<"undo-view-delete-link-scope">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: UndoViewDeleteLinkScopeCaseConfig = bugCase.config;
  const baseId = globalThis.testConfig.baseId;
  const suffix = `${config.tableNamePrefix}-${context.runId}`;
  const windowId = `e2e-lab-undo-${context.runId}`;
  const window = { "x-window-id": windowId };
  const createdTableIds: string[] = [];

  try {
    const target = await createTable(baseId, {
      name: `${suffix}-target`,
      fields: [
        { name: TITLE_FIELD, type: FieldType.SingleLineText, isPrimary: true },
      ],
      records: [
        { fields: { [TITLE_FIELD]: config.includedTitle } },
        { fields: { [TITLE_FIELD]: config.excludedTitle } },
      ],
    });
    createdTableIds.unshift(target.id);
    const host = await createTable(baseId, {
      name: `${suffix}-host`,
      fields: [
        { name: TITLE_FIELD, type: FieldType.SingleLineText, isPrimary: true },
      ],
      records: [],
    });
    createdTableIds.unshift(host.id);
    const allIds = target.records
      .map((record: { id: string }) => record.id)
      .sort();
    const includedIds = [target.records[0].id as string];

    const view = await rawRequest<{ id?: string }>(
      "POST",
      `/table/${target.id}/view`,
      {
        type: "grid",
        name: "Included only",
      },
    );
    if (!isSuccess(view) || !view.data.id) {
      throw new Error(`creating the view answered ${describeResponse(view)}`);
    }
    const viewId = view.data.id;
    const filtered = await rawRequest(
      "PUT",
      `/table/${target.id}/view/${viewId}/filter`,
      {
        filter: {
          conjunction: "and",
          filterSet: [
            {
              fieldId: target.fields[0].id,
              operator: "is",
              value: config.includedTitle,
            },
          ],
        },
      },
    );
    if (!isSuccess(filtered)) {
      throw new Error(
        `filtering the view answered ${describeResponse(filtered)}`,
      );
    }
    const linkOptions = {
      relationship: Relationship.ManyMany,
      foreignTableId: target.id,
    };
    const scoped = await createField(host.id, {
      name: "Scoped",
      type: FieldType.Link,
      options: { ...linkOptions, filterByViewId: viewId },
    });
    const unrestricted = await createField(host.id, {
      name: "Unrestricted",
      type: FieldType.Link,
      options: linkOptions,
    });

    const candidates = async (fieldId: string) => {
      const response = await rawRequest<{ records?: { id: string }[] }>(
        "GET",
        `/table/${target.id}/record?filterLinkCellCandidate=${fieldId}`,
      );
      if (!isSuccess(response)) {
        throw new Error(
          `reading the picker answered ${describeResponse(response)}`,
        );
      }
      return {
        ids: (response.data.records ?? []).map((record) => record.id).sort(),
        headers: response.headers,
      };
    };
    const scopeOf = async () => {
      const response = await rawRequest<{
        options?: { filterByViewId?: string | null };
      }>("GET", `/table/${host.id}/field/${scoped.id}`);
      if (!isSuccess(response)) {
        throw new Error(
          `reading the link answered ${describeResponse(response)}`,
        );
      }
      return response.data.options?.filterByViewId ?? null;
    };
    const same = (a: string[], b: string[]) =>
      JSON.stringify(a) === JSON.stringify(b);

    // Fixture verification: the limited picker offers one row, the other all.
    const limited = await candidates(scoped.id);
    const routing = assertServedByV2(limited.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });
    const open = await candidates(unrestricted.id);
    if (!same(limited.ids, includedIds) || !same(open.ids, allIds)) {
      throw new Error(
        `the pickers offer ${JSON.stringify(limited.ids)} and ${JSON.stringify(open.ids)} before ` +
          `the view is deleted, expected ${JSON.stringify(includedIds)} and ${JSON.stringify(allIds)}`,
      );
    }

    const probe = await bugCheckpoint(
      "undoing-a-view-delete-restores-the-link-limit",
      async () => {
        const deleted = await rawRequest(
          "DELETE",
          `/table/${target.id}/view/${viewId}`,
          undefined,
          window,
        );
        if (!isSuccess(deleted)) {
          throw new Error(
            `deleting the view answered ${describeResponse(deleted)}`,
          );
        }
        const undone = await rawRequest<{ status?: string }>(
          "POST",
          `/table/${target.id}/undo-redo/undo`,
          undefined,
          window,
        );
        if (!isSuccess(undone) || undone.data?.status !== "fulfilled") {
          throw new Error(`undo answered ${describeResponse(undone)}`);
        }
        const problems: string[] = [];
        const restoredView = await rawRequest(
          "GET",
          `/table/${target.id}/view/${viewId}`,
        );
        if (!isSuccess(restoredView)) {
          problems.push(
            `the view is not back: ${describeResponse(restoredView)}`,
          );
        }
        const scope = await scopeOf();
        if (scope !== viewId) {
          problems.push(
            `the link is limited to ${JSON.stringify(scope)}, expected ${viewId}`,
          );
        }
        const after = await candidates(scoped.id);
        if (!same(after.ids, includedIds)) {
          problems.push(
            `the limited picker offers ${JSON.stringify(after.ids)}, expected ${JSON.stringify(includedIds)}`,
          );
        }
        const control = await candidates(unrestricted.id);
        if (!same(control.ids, allIds)) {
          problems.push(
            `the unrestricted picker offers ${JSON.stringify(control.ids)}, expected ${JSON.stringify(allIds)}`,
          );
        }
        if (problems.length > 0) {
          throw new Error(problems.join("; "));
        }
        return { undoStatus: undone.data.status };
      },
    );

    return { details: { targetTableId: target.id, viewId, routing, ...probe } };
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
