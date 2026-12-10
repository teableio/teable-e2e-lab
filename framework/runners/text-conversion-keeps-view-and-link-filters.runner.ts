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
  TextConversionKeepsViewAndLinkFiltersCaseConfig,
} from "../types";
import { describeResponse, dropTables, isSuccess, rawRequest } from "./raw-api";

// A view and a link picker share one filter: Note is empty, Num > 0, Sel is
// Open -> convert Note from long text to single line text and back ->
// checkpoint: after each conversion the view and the link still carry the
// Note condition, and both still offer only the one row that meets all three.
//
// Long text and single line text accept the same text conditions, yet any
// type change dropped every condition on the converted column. The view and
// the picker then quietly offered rows the user had filtered out.

const NAME_FIELD = "Name";
const NOTE_FIELD = "Note";
const NUM_FIELD = "Num";
const SEL_FIELD = "Sel";

type FilterItem = { fieldId?: string; operator?: string };
type Filter = { filterSet?: FilterItem[] } | null | undefined;

export const runTextConversionKeepsViewAndLinkFiltersCase = async (
  bugCase: BugCaseFor<"text-conversion-keeps-view-and-link-filters">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: TextConversionKeepsViewAndLinkFiltersCaseConfig =
    bugCase.config;
  const baseId = globalThis.testConfig.baseId;
  const suffix = `${config.tableNamePrefix}-${context.runId}`;
  const tableIds: string[] = [];

  try {
    const row = (
      name: string,
      fields: { note?: string; num: number; sel: string },
    ) => ({
      fields: {
        [NAME_FIELD]: name,
        ...(fields.note ? { [NOTE_FIELD]: fields.note } : {}),
        [NUM_FIELD]: fields.num,
        [SEL_FIELD]: fields.sel,
      },
    });
    const target = await createTable(baseId, {
      name: `${suffix}-target`,
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
        { name: NOTE_FIELD, type: FieldType.LongText },
        { name: NUM_FIELD, type: FieldType.Number },
        {
          name: SEL_FIELD,
          type: FieldType.SingleSelect,
          options: { choices: [{ name: "Open" }, { name: "Closed" }] },
        },
      ],
      records: [
        row(config.matchName, { num: 1, sel: "Open" }),
        row("has-a-note", { note: "written", num: 1, sel: "Open" }),
        row("zero", { num: 0, sel: "Open" }),
        row("closed", { num: 1, sel: "Closed" }),
      ],
    });
    tableIds.push(target.id);
    const fieldId = (name: string) => {
      const id = target.fields.find(
        (field: { name: string }) => field.name === name,
      )?.id;
      if (!id) throw new Error(`table ${target.id} has no ${name} column`);
      return id as string;
    };
    const noteId = fieldId(NOTE_FIELD);
    // Rows come back in the order they were sent; the first is the match.
    const matchId = target.records[0]?.id as string | undefined;
    if (!matchId) throw new Error("the matching row did not land");
    const filter = {
      conjunction: "and",
      filterSet: [
        { fieldId: noteId, operator: "isEmpty", value: null },
        { fieldId: fieldId(NUM_FIELD), operator: "isGreater", value: 0 },
        { fieldId: fieldId(SEL_FIELD), operator: "is", value: "Open" },
      ],
    };

    const view = await rawRequest<{ id?: string }>(
      "POST",
      `/table/${target.id}/view`,
      { type: "grid", name: "Filtered" },
    );
    if (!isSuccess(view) || !view.data.id) {
      throw new Error(`creating the view answered ${describeResponse(view)}`);
    }
    const viewId = view.data.id;
    const filtered = await rawRequest(
      "PUT",
      `/table/${target.id}/view/${viewId}/filter`,
      { filter },
    );
    if (!isSuccess(filtered)) {
      throw new Error(
        `filtering the view answered ${describeResponse(filtered)}`,
      );
    }
    const filterRouting = assertServedByV2(filtered.headers, {
      operation: "PUT /table/{tableId}/view/{viewId}/filter",
      feature: "updateViewFilter",
    });

    const host = await createTable(baseId, {
      name: `${suffix}-host`,
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
      ],
      records: [],
    });
    tableIds.push(host.id);
    const link = await createField(host.id, {
      name: "Candidate",
      type: FieldType.Link,
      options: {
        relationship: Relationship.ManyMany,
        foreignTableId: target.id,
        isOneWay: true,
        filter,
      },
    });

    const readIds = async (query: string, what: string) => {
      const response = await rawRequest<{ records?: { id: string }[] }>(
        "GET",
        `/table/${target.id}/record?${query}`,
      );
      if (!isSuccess(response)) {
        throw new Error(
          `reading ${what} answered ${describeResponse(response)}`,
        );
      }
      return {
        ids: (response.data.records ?? []).map((record) => record.id).sort(),
        headers: response.headers,
      };
    };
    const hasNoteCondition = (saved: Filter) =>
      (saved?.filterSet ?? []).some(
        (item) => item.fieldId === noteId && item.operator === "isEmpty",
      );
    // Every way the filter shows up: as saved on the view and on the link,
    // and as applied by the view and by the link picker.
    const observe = async () => {
      const savedView = await rawRequest<{ filter?: Filter }>(
        "GET",
        `/table/${target.id}/view/${viewId}`,
      );
      if (!isSuccess(savedView)) {
        throw new Error(
          `reading the view answered ${describeResponse(savedView)}`,
        );
      }
      const savedLink = await rawRequest<{ options?: { filter?: Filter } }>(
        "GET",
        `/table/${host.id}/field/${link.id}`,
      );
      if (!isSuccess(savedLink)) {
        throw new Error(
          `reading the link answered ${describeResponse(savedLink)}`,
        );
      }
      const viewRows = await readIds(`viewId=${viewId}`, "the view");
      const candidates = await readIds(
        `filterLinkCellCandidate=${link.id}`,
        "the link picker",
      );
      return {
        viewKeepsNote: hasNoteCondition(savedView.data.filter),
        linkKeepsNote: hasNoteCondition(savedLink.data.options?.filter),
        viewRows: viewRows.ids,
        candidates: candidates.ids,
        headers: viewRows.headers,
      };
    };
    const problemsIn = (
      state: Awaited<ReturnType<typeof observe>>,
      stage: string,
    ) => {
      const problems: string[] = [];
      if (!state.viewKeepsNote) {
        problems.push(`${stage}: the view filter lost its Note condition`);
      }
      if (!state.linkKeepsNote) {
        problems.push(`${stage}: the link filter lost its Note condition`);
      }
      if (JSON.stringify(state.viewRows) !== JSON.stringify([matchId])) {
        problems.push(
          `${stage}: the view shows ${JSON.stringify(state.viewRows)}, expected only ${matchId}`,
        );
      }
      if (JSON.stringify(state.candidates) !== JSON.stringify([matchId])) {
        problems.push(
          `${stage}: the link picker offers ${JSON.stringify(state.candidates)}, expected only ${matchId}`,
        );
      }
      return problems;
    };

    // Fixture verification: both filters hold and both select the one row.
    const before = await observe();
    const routing = assertServedByV2(before.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });
    const setupProblems = problemsIn(before, "before converting");
    if (setupProblems.length > 0) {
      throw new Error(setupProblems.join("; "));
    }

    const probe = await bugCheckpoint(
      "a-text-conversion-keeps-view-and-link-filters",
      async () => {
        const problems: string[] = [];
        const conversions: unknown[] = [];
        for (const type of [FieldType.SingleLineText, FieldType.LongText]) {
          const converted = await rawRequest(
            "PUT",
            `/table/${target.id}/field/${noteId}/convert`,
            { type },
          );
          if (!isSuccess(converted)) {
            throw new Error(
              `converting Note to ${type} answered ${describeResponse(converted)}`,
            );
          }
          conversions.push(
            assertServedByV2(converted.headers, {
              operation: "PUT /table/{tableId}/field/{fieldId}/convert",
              feature: "convertField",
            }),
          );
          problems.push(...problemsIn(await observe(), `after ${type}`));
        }
        if (problems.length > 0) {
          throw new Error(problems.join("; "));
        }
        return { conversions };
      },
    );

    return {
      details: {
        targetTableId: target.id,
        viewId,
        routing,
        filterRouting,
        ...probe,
      },
    };
  } finally {
    await dropTables(bugCase.id, baseId, tableIds, permanentDeleteTable);
  }
};
