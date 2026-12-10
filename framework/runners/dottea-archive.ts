import { createReadStream } from "node:fs";
import { unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inflateRawSync } from "node:zlib";
import {
  axios,
  exportBase as apiExportBase,
  getSignature as apiGetSignature,
  notify as apiNotify,
  uploadFile as apiUploadFile,
  UploadType,
} from "@teable/openapi";
import type { BugRunContext } from "../types";
import { rawRequest, type RawResponse } from "./raw-api";

// A base archive (.tea) taken apart and put back together, for the import
// cases.
//
// An archive is a zip holding `structure.json` (tables, fields, views) and one
// CSV of row values per table under `tables/`. Some import bugs only show on
// an archive a person really holds but the product no longer writes on its own:
// one whose referenced table was left out, or a cell recorded the way an older
// export recorded it. Those archives are produced here by exporting a base the
// case built and editing the archive before importing it back - the same thing
// the import screen receives.
//
// The zip and CSV handling is deliberately small and local: it only has to
// read what the product's own export writes and write something its importer
// reads, and depending on a zip package would tie the case to whichever one
// the app happens to ship.

export interface DotTeaArchive {
  // Every file in the archive, by its path inside the zip.
  entries: Map<string, Buffer>;
}

export interface ArchiveTable {
  id: string;
  name: string;
  fields: {
    id: string;
    name: string;
    dbFieldName: string;
    [key: string]: unknown;
  }[];
  [key: string]: unknown;
}

export interface ArchiveStructure {
  tables: ArchiveTable[];
  nodes?: { resourceId?: string; [key: string]: unknown }[];
  [key: string]: unknown;
}

// ---------------------------------------------------------------- zip ----

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

const crc32 = (bytes: Buffer) => {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
};

export const readZip = (zip: Buffer): Map<string, Buffer> => {
  // The end-of-central-directory record sits in the last 22 bytes plus an
  // optional comment of up to 64 KiB.
  let end = -1;
  for (
    let i = zip.length - 22;
    i >= Math.max(0, zip.length - 22 - 0xffff);
    i -= 1
  ) {
    if (zip.readUInt32LE(i) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) {
    throw new Error("the exported base file is not a zip archive");
  }
  const count = zip.readUInt16LE(end + 10);
  let offset = zip.readUInt32LE(end + 16);
  const entries = new Map<string, Buffer>();
  for (let index = 0; index < count; index += 1) {
    if (zip.readUInt32LE(offset) !== 0x02014b50) {
      throw new Error(`the archive's directory is malformed at entry ${index}`);
    }
    const method = zip.readUInt16LE(offset + 10);
    const compressedSize = zip.readUInt32LE(offset + 20);
    const nameLength = zip.readUInt16LE(offset + 28);
    const extraLength = zip.readUInt16LE(offset + 30);
    const commentLength = zip.readUInt16LE(offset + 32);
    const localOffset = zip.readUInt32LE(offset + 42);
    const name = zip.toString("utf8", offset + 46, offset + 46 + nameLength);
    offset += 46 + nameLength + extraLength + commentLength;
    if (compressedSize === 0xffffffff || localOffset === 0xffffffff) {
      throw new Error(`the archive entry ${name} is too large for this reader`);
    }
    if (name.endsWith("/")) {
      continue;
    }
    const localNameLength = zip.readUInt16LE(localOffset + 26);
    const localExtraLength = zip.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    const data = zip.subarray(dataStart, dataStart + compressedSize);
    if (method === 0) {
      entries.set(name, Buffer.from(data));
    } else if (method === 8) {
      entries.set(name, inflateRawSync(data));
    } else {
      throw new Error(
        `the archive entry ${name} uses compression method ${method}`,
      );
    }
  }
  return entries;
};

// Stored (uncompressed) entries: the importer reads any zip, and leaving the
// bytes as they are keeps the archive easy to inspect when a case fails.
export const writeZip = (entries: Map<string, Buffer>): Buffer => {
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const [name, data] of entries) {
    const nameBytes = Buffer.from(name, "utf8");
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt32LE(0, 10);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBytes.length, 26);
    local.writeUInt16LE(0, 28);
    locals.push(local, nameBytes, data);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt32LE(0, 12);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBytes.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, nameBytes);

    offset += local.length + nameBytes.length + data.length;
  }
  const directory = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.size, 8);
  end.writeUInt16LE(entries.size, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
};

// ---------------------------------------------------------------- csv ----

// A byte-order mark some spreadsheet tools expect at the start of a CSV.
const BOM = String.fromCharCode(0xfeff);

export interface ArchiveCsv {
  bom: boolean;
  header: string[];
  rows: string[][];
}

export const parseCsv = (bytes: Buffer): ArchiveCsv => {
  let text = bytes.toString("utf8");
  const bom = text.startsWith(BOM);
  if (bom) {
    text = text.slice(1);
  }
  const records: string[][] = [];
  let record: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      record.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") {
        i += 1;
      }
      record.push(cell);
      records.push(record);
      record = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  if (cell !== "" || record.length > 0) {
    record.push(cell);
    records.push(record);
  }
  const nonEmpty = records.filter(
    (row) => !(row.length === 1 && row[0] === ""),
  );
  const [header, ...rows] = nonEmpty;
  if (!header) {
    throw new Error("the archived table CSV has no header row");
  }
  return { bom, header, rows };
};

export const stringifyCsv = (csv: ArchiveCsv): Buffer => {
  const quote = (value: string) =>
    /[",\r\n]/.test(value) || value !== value.trim()
      ? `"${value.replace(/"/g, '""')}"`
      : value;
  const lines = [csv.header, ...csv.rows].map((row) =>
    row.map(quote).join(","),
  );
  return Buffer.from(`${csv.bom ? BOM : ""}${lines.join("\n")}\n`, "utf8");
};

export const csvPathOf = (tableId: string) => `tables/${tableId}.csv`;

export const readArchiveCsv = (
  archive: DotTeaArchive,
  tableId: string,
): ArchiveCsv => {
  const bytes = archive.entries.get(csvPathOf(tableId));
  if (!bytes) {
    throw new Error(`the archive holds no row file for ${tableId}`);
  }
  return parseCsv(bytes);
};

// The value one archived row holds in one column.
export const archivedCell = (
  csv: ArchiveCsv,
  recordId: string,
  column: string,
): string | undefined => {
  const idIndex = csv.header.indexOf("__id");
  const columnIndex = csv.header.indexOf(column);
  if (idIndex < 0 || columnIndex < 0) {
    return undefined;
  }
  return csv.rows.find((row) => row[idIndex] === recordId)?.[columnIndex];
};

export const readStructure = (archive: DotTeaArchive): ArchiveStructure => {
  const bytes = archive.entries.get("structure.json");
  if (!bytes) {
    throw new Error("the exported archive holds no structure.json");
  }
  return JSON.parse(bytes.toString("utf8")) as ArchiveStructure;
};

export const writeStructure = (
  archive: DotTeaArchive,
  structure: ArchiveStructure,
) => {
  archive.entries.set(
    "structure.json",
    Buffer.from(JSON.stringify(structure), "utf8"),
  );
};

// ------------------------------------------------------- export/import ----

export const exportArchive = async (
  baseId: string,
  context: BugRunContext,
): Promise<DotTeaArchive> => {
  const exported = await apiExportBase(baseId, { includeData: true });
  const previewUrl = (exported.data as unknown as { previewUrl?: string })
    ?.previewUrl;
  if (!previewUrl) {
    throw new Error(
      `exporting ${baseId} returned no file: ${JSON.stringify(exported.data)}`,
    );
  }
  // The preview URL comes back absolute or rooted at the app depending on the
  // storage provider; resolving against the app URL covers both.
  const downloadUrl = /^https?:\/\//.test(previewUrl)
    ? previewUrl
    : new URL(previewUrl, context.appUrl).toString();
  const downloaded = await axios.get<ArrayBuffer>(downloadUrl, {
    responseType: "arraybuffer",
    baseURL: "",
    headers: context.cookie ? { Cookie: context.cookie } : undefined,
  });
  const zip = Buffer.from(downloaded.data);
  if (zip.byteLength === 0) {
    throw new Error("the exported base file is empty");
  }
  return { entries: readZip(zip) };
};

// Uploads the archive the way the import screen does and asks for the import.
// The answer is handed back whole, status included, without throwing: a
// refused import is what several cases observe.
export const importArchive = async (
  archive: DotTeaArchive,
  spaceId: string,
  fileName: string,
): Promise<
  RawResponse<{
    base?: { id?: string };
    tableIdMap?: Record<string, string>;
    fieldIdMap?: Record<string, string>;
  }>
> => {
  const zip = writeZip(archive.entries);
  const zipPath = join(tmpdir(), fileName);
  await writeFile(zipPath, zip);
  try {
    const signature = await apiGetSignature(
      {
        type: UploadType.Import,
        contentLength: zip.byteLength,
        contentType: "application/zip",
      },
      undefined,
    );
    await apiUploadFile(
      signature.data.token,
      createReadStream(zipPath),
      signature.data.requestHeaders,
    );
    const notified = await apiNotify(signature.data.token, undefined, fileName);
    return await rawRequest("POST", "/base/import", {
      notify: notified.data,
      spaceId,
    });
  } finally {
    await unlink(zipPath).catch(() => undefined);
  }
};
