import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ensureDefaultNavigationItems, getDefaultRecords } from "./cms-defaults";
import { cmsCollections, isCmsJson, type CmsCollection, type CmsRecord } from "./cms-types";

const stateFormat = "ikamba-local-cms";
const stateVersion = 1;
const statePath = join(process.cwd(), ".local-cms", "records.json");

type LocalState = {
  format: typeof stateFormat;
  version: typeof stateVersion;
  records: CmsRecord[];
};

function isRecord(value: unknown): value is CmsRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "collection" in value &&
    typeof value.collection === "string" &&
    cmsCollections.includes(value.collection as CmsCollection) &&
    "slug" in value &&
    typeof value.slug === "string" &&
    "status" in value &&
    (value.status === "draft" || value.status === "published" || value.status === "archived") &&
    "updatedAt" in value &&
    typeof value.updatedAt === "string" &&
    "data" in value &&
    typeof value.data === "object" &&
    value.data !== null &&
    !Array.isArray(value.data) &&
    isCmsJson(value.data)
  );
}

function isState(value: unknown): value is LocalState {
  return (
    typeof value === "object" &&
    value !== null &&
    "format" in value &&
    value.format === stateFormat &&
    "version" in value &&
    value.version === stateVersion &&
    "records" in value &&
    Array.isArray(value.records) &&
    value.records.every(isRecord)
  );
}

async function writeState(state: LocalState) {
  await mkdir(join(process.cwd(), ".local-cms"), { recursive: true });
  const temporaryPath = `${statePath}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, JSON.stringify(state, null, 2), "utf8");
  await rename(temporaryPath, statePath);
}

async function readState(): Promise<LocalState> {
  let contents: string;
  try {
    contents = await readFile(statePath, "utf8");
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
      const state: LocalState = {
        format: stateFormat,
        version: stateVersion,
        records: [
          ...getDefaultRecords(),
          {
            id: "user-local-admin",
            collection: "users",
            slug: "local-admin@ikambacoffee.local",
            status: "published",
            updatedAt: new Date().toISOString(),
            data: {
              email: "local-admin@ikambacoffee.local",
              name: "Local administrator",
              role: "admin",
            },
          },
        ],
      };
      await writeState(state);
      return state;
    }
    throw error;
  }

  let value: unknown;
  try {
    value = JSON.parse(contents);
  } catch {
    throw new Error(`Local CMS data at "${statePath}" is not valid JSON; it was left unchanged.`);
  }
  if (!isState(value)) {
    throw new Error(
      `Local CMS data at "${statePath}" has an unsupported format or invalid records; it was left unchanged.`,
    );
  }
  return value;
}

let writeQueue: Promise<void> = Promise.resolve();

function serialize<T>(operation: () => Promise<T>) {
  const result = writeQueue.then(operation, operation);
  writeQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

export async function getLocalCmsRecords() {
  return serialize(async () => {
    const state = await readState();
    const defaults = getDefaultRecords();
    let updated = false;
    const defaultsToSync = defaults.filter(
      (record) =>
        record.collection === "sections" ||
        record.collection === "articles" ||
        (record.collection === "pages" &&
          ["/about", "/services", "/media"].includes(record.slug)) ||
        record.collection === "settings",
    );
    for (const defaultRecord of defaultsToSync) {
      const index = state.records.findIndex(
        (record) =>
          record.collection === defaultRecord.collection && record.slug === defaultRecord.slug,
      );
      if (index < 0) {
        state.records.push(defaultRecord);
        updated = true;
        continue;
      }
      const existing = state.records[index]!;
      if (
        existing.updatedAt === defaultRecord.updatedAt &&
        JSON.stringify(existing.data) !== JSON.stringify(defaultRecord.data)
      ) {
        state.records[index] = defaultRecord;
        updated = true;
      }
    }
    const navigationIndex = state.records.findIndex(
      (record) => record.collection === "navigation" && record.slug === "main",
    );
    if (navigationIndex >= 0) {
      const currentNavigation = state.records[navigationIndex]!;
      const navigation = ensureDefaultNavigationItems(currentNavigation);
      if (navigation !== currentNavigation) {
        state.records[navigationIndex] = navigation;
        updated = true;
      }
    }
    if (updated) await writeState(state);
    return state.records;
  });
}

export function saveLocalCmsRecord(record: CmsRecord) {
  return serialize(async () => {
    const state = await readState();
    const duplicate = state.records.find(
      (item) =>
        item.collection === record.collection && item.slug === record.slug && item.id !== record.id,
    );
    if (duplicate) {
      throw new Error(`An item in ${record.collection} already uses "${record.slug}".`);
    }
    const saved = { ...record, updatedAt: new Date().toISOString() };
    const index = state.records.findIndex((item) => item.id === record.id);
    state.records =
      index < 0
        ? [...state.records, saved]
        : state.records.map((item) => (item.id === record.id ? saved : item));
    await writeState(state);
    return saved;
  });
}

export function deleteLocalCmsRecord(id: string, collection: CmsCollection) {
  return serialize(async () => {
    const state = await readState();
    state.records = state.records.filter(
      (record) => record.id !== id || record.collection !== collection,
    );
    await writeState(state);
    return { deleted: id };
  });
}
