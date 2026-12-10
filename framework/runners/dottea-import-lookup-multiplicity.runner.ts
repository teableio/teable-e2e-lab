import { FieldType, Relationship } from "@teable/core";
import {
  createBase,
  createField,
  createSpace,
  createTable,
  getFields,
  permanentDeleteSpace,
} from "../../../utils/init-app";
import { bugCheckpoint } from "../checkpoint";
import { assertServedByV2 } from "../engine";
import type {
  BugCaseFor,
  BugProbeResult,
  BugRunContext,
  DotTeaImportLookupMultiplicityCaseConfig,
} from "../types";
import { exportArchive, importArchive } from "./dottea-archive";
import { describeResponse, isSuccess, rawRequest, sleep } from "./raw-api";

// A base whose orders look up their one customer's city -> export it as a
// .tea file and import it back -> checkpoint: in the copy, the city looked up
// through a single-customer link is still one value, and the one looked up
// through a many-customer link is still a list.
//
// The archive records whether every looked-up column holds one value or a
// list. The import ignored that and rebuilt the column without it, and a
// column rebuilt without knowing defaulted to "a list". So every lookup
// through a link that points at a single row came back as a list in the copy:
// "Paris" became ["Paris"], formulas and filters built on the column saw an
// array, and the copy quietly behaved differently from the base it came from.
//
// The many-row lookup is the control: it must stay a list, so "everything is
// a single value now" cannot pass either.

const NAME_FIELD = "Name";
const CITY_FIELD = "City";
const ORDERS_TABLE = "Orders";
const SINGLE_LINK = "Customer";
const MULTI_LINK = "Suppliers";
const SINGLE_LOOKUP = "Customer City";
const MULTI_LOOKUP = "Supplier Cities";

interface FieldVo {
  id: string;
  name: string;
  type: string;
  isLookup?: boolean;
  isMultipleCellValue?: boolean;
}

export const runDotTeaImportLookupMultiplicityCase = async (
  bugCase: BugCaseFor<"dottea-import-lookup-multiplicity">,
  context: BugRunContext,
): Promise<BugProbeResult> => {
  const config: DotTeaImportLookupMultiplicityCaseConfig = bugCase.config;
  const suffix = `${config.namePrefix}-${context.runId}`;
  let spaceId = "";

  try {
    // Its own space: importing a base creates one there, and the whole space
    // is dropped afterwards.
    spaceId = (await createSpace({ name: suffix })).id;
    const sourceBase = await createBase({ spaceId, name: `${suffix}-source` });

    const customers = await createTable(sourceBase.id, {
      name: "Customers",
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
        { name: CITY_FIELD, type: FieldType.SingleLineText },
      ],
      records: [
        {
          fields: {
            [NAME_FIELD]: config.customerName,
            [CITY_FIELD]: config.city,
          },
        },
      ],
    });
    const cityField = customers.fields.find(
      (field: { name: string }) => field.name === CITY_FIELD,
    );
    const customerId = customers.records[0]?.id;
    if (!cityField || !customerId) {
      throw new Error("the customers table is not in place");
    }
    const orders = await createTable(sourceBase.id, {
      name: ORDERS_TABLE,
      fields: [
        { name: NAME_FIELD, type: FieldType.SingleLineText, isPrimary: true },
      ],
      records: [{ fields: { [NAME_FIELD]: config.orderName } }],
    });
    const orderId = orders.records[0]?.id;
    if (!orderId) {
      throw new Error("the orders table is not in place");
    }

    const singleLink = await createField(orders.id, {
      name: SINGLE_LINK,
      type: FieldType.Link,
      options: {
        relationship: Relationship.ManyOne,
        foreignTableId: customers.id,
        isOneWay: true,
      },
    });
    const multiLink = await createField(orders.id, {
      name: MULTI_LINK,
      type: FieldType.Link,
      options: {
        relationship: Relationship.ManyMany,
        foreignTableId: customers.id,
        isOneWay: true,
      },
    });
    for (const link of [singleLink, multiLink]) {
      await createField(orders.id, {
        name: link.id === singleLink.id ? SINGLE_LOOKUP : MULTI_LOOKUP,
        type: FieldType.SingleLineText,
        isLookup: true,
        lookupOptions: {
          foreignTableId: customers.id,
          linkFieldId: link.id,
          lookupFieldId: cityField.id,
        },
      });
    }
    const linked = await rawRequest(
      "PATCH",
      `/table/${orders.id}/record/${orderId}`,
      {
        fieldKeyType: "id",
        record: {
          fields: {
            [singleLink.id]: { id: customerId },
            [multiLink.id]: [{ id: customerId }],
          },
        },
      },
    );
    if (!isSuccess(linked)) {
      throw new Error(`linking the order answered ${describeResponse(linked)}`);
    }

    // Fixture verification, outside the checkpoint: the source itself holds
    // one single-value and one list lookup, with their values in place. If
    // the source were already wrong, every commit would answer the same.
    const sourceRead = await rawRequest<{
      records?: { fields: Record<string, unknown> }[];
    }>("GET", `/table/${orders.id}/record?fieldKeyType=name`);
    assertServedByV2(sourceRead.headers, {
      operation: "GET /table/{tableId}/record",
      feature: "getRecords",
    });
    const sourceFields = sourceRead.data.records?.[0]?.fields ?? {};
    const sourceMeta = (await getFields(orders.id)) as FieldVo[];
    const sourceSingle = sourceMeta.find((f) => f.name === SINGLE_LOOKUP);
    const sourceMulti = sourceMeta.find((f) => f.name === MULTI_LOOKUP);
    if (
      sourceSingle?.isMultipleCellValue === true ||
      sourceMulti?.isMultipleCellValue !== true ||
      sourceFields[SINGLE_LOOKUP] !== config.city ||
      JSON.stringify(sourceFields[MULTI_LOOKUP]) !==
        JSON.stringify([config.city])
    ) {
      throw new Error(
        `the source order reads ${JSON.stringify(sourceFields)} with lookups ` +
          `${JSON.stringify({ single: sourceSingle, multi: sourceMulti })} - the fixture is not in place`,
      );
    }

    const archive = await exportArchive(sourceBase.id, context);
    const imported = await importArchive(
      archive,
      spaceId,
      `e2e-lab-lookup-multiplicity-${context.runId}.tea`,
    );
    // The import route is the operation under test. Its routing is stamped
    // before the handler runs, so a refused import still says who answered.
    const routing = assertServedByV2(imported.headers, {
      operation: "POST /base/import",
      feature: "importBase",
    });

    const probe = await bugCheckpoint(
      "an-imported-single-value-lookup-stays-single",
      async () => {
        const importedOrdersId = imported.data?.tableIdMap?.[orders.id];
        if (!isSuccess(imported) || !importedOrdersId) {
          throw new Error(
            `importing the archive answered ${describeResponse(imported)}`,
          );
        }

        const fields = (await getFields(importedOrdersId)) as FieldVo[];
        const single = fields.find((f) => f.name === SINGLE_LOOKUP);
        const multi = fields.find((f) => f.name === MULTI_LOOKUP);
        if (
          !single?.isLookup ||
          single.isMultipleCellValue === true ||
          !multi?.isLookup ||
          multi.isMultipleCellValue !== true
        ) {
          throw new Error(
            `the imported lookups read ${JSON.stringify({
              [SINGLE_LOOKUP]: single
                ? {
                    isLookup: single.isLookup,
                    isMultipleCellValue: single.isMultipleCellValue,
                  }
                : null,
              [MULTI_LOOKUP]: multi
                ? {
                    isLookup: multi.isLookup,
                    isMultipleCellValue: multi.isMultipleCellValue,
                  }
                : null,
            })} - expected ${SINGLE_LOOKUP} to hold one value (it looks up through a link to a ` +
              `single customer) and ${MULTI_LOOKUP} to hold a list`,
          );
        }

        // The values, once the copy has computed them.
        let values: Record<string, unknown> = {};
        const deadline = Date.now() + config.settleTimeoutMs;
        for (;;) {
          const read = await rawRequest<{
            records?: { fields: Record<string, unknown> }[];
          }>("GET", `/table/${importedOrdersId}/record?fieldKeyType=name`);
          if (!isSuccess(read)) {
            throw new Error(
              `reading the imported orders answered ${describeResponse(read)}`,
            );
          }
          values = read.data.records?.[0]?.fields ?? {};
          const settled =
            values[SINGLE_LOOKUP] !== undefined &&
            values[MULTI_LOOKUP] !== undefined;
          if (settled || Date.now() > deadline) {
            break;
          }
          await sleep(250);
        }
        if (
          values[SINGLE_LOOKUP] !== config.city ||
          JSON.stringify(values[MULTI_LOOKUP]) !== JSON.stringify([config.city])
        ) {
          throw new Error(
            `the imported order reads ${JSON.stringify({
              [SINGLE_LOOKUP]: values[SINGLE_LOOKUP],
              [MULTI_LOOKUP]: values[MULTI_LOOKUP],
            })}, expected ${JSON.stringify(config.city)} and ${JSON.stringify([config.city])}`,
          );
        }
        return { importedOrdersId, importedValues: values };
      },
    );

    return {
      details: {
        sourceBaseId: sourceBase.id,
        importedBaseId: imported.data?.base?.id ?? null,
        routing,
        ...probe,
      },
    };
  } finally {
    if (spaceId) {
      try {
        await permanentDeleteSpace(spaceId);
      } catch (error) {
        console.warn(
          `[e2e-lab] cleanup failed for ${bugCase.id} (space ${spaceId}): ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }
  }
};
