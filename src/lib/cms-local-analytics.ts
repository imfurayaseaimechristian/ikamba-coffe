import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { AnalyticsDevice } from "./cms-types";

const statePath = join(process.cwd(), ".local-cms", "analytics.json");
const format = "ikamba-local-analytics";
const version = 2;

export type DailyPageViews = {
  day: string;
  path: string;
  views: number;
};

export type DailyDevicePageViews = DailyPageViews & {
  device: AnalyticsDevice;
};

type AnalyticsState = {
  format: typeof format;
  version: typeof version;
  rows: DailyPageViews[];
  deviceRows: DailyDevicePageViews[];
};

type LegacyAnalyticsState = {
  format: typeof format;
  version: 1;
  rows: DailyPageViews[];
};

function isPagePath(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 180 &&
    value.startsWith("/") &&
    [...value].every(
      (character) =>
        character > " " && character !== "\u007f" && character !== "?" && character !== "#",
    ) &&
    !value.startsWith("//") &&
    !value.includes("//") &&
    !value.split("/").includes("..")
  );
}

function isAnalyticsRow(value: unknown): value is DailyPageViews {
  return (
    typeof value === "object" &&
    value !== null &&
    "day" in value &&
    typeof value.day === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.day) &&
    "path" in value &&
    isPagePath(value.path) &&
    "views" in value &&
    typeof value.views === "number" &&
    Number.isSafeInteger(value.views) &&
    value.views >= 0
  );
}

function isDeviceAnalyticsRow(value: unknown): value is DailyDevicePageViews {
  return (
    typeof value === "object" &&
    value !== null &&
    isAnalyticsRow(value) &&
    "device" in value &&
    (value.device === "phone" || value.device === "tablet" || value.device === "desktop")
  );
}

function isAnalyticsRows(value: unknown): value is DailyPageViews[] {
  return Array.isArray(value) && value.every(isAnalyticsRow);
}

function isState(value: unknown): value is AnalyticsState {
  return (
    typeof value === "object" &&
    value !== null &&
    "format" in value &&
    value.format === format &&
    "version" in value &&
    value.version === version &&
    "rows" in value &&
    isAnalyticsRows(value.rows) &&
    "deviceRows" in value &&
    Array.isArray(value.deviceRows) &&
    value.deviceRows.every(isDeviceAnalyticsRow)
  );
}

function isLegacyState(value: unknown): value is LegacyAnalyticsState {
  return (
    typeof value === "object" &&
    value !== null &&
    "format" in value &&
    value.format === format &&
    "version" in value &&
    value.version === 1 &&
    "rows" in value &&
    isAnalyticsRows(value.rows)
  );
}

async function writeState(state: AnalyticsState) {
  await mkdir(join(process.cwd(), ".local-cms"), { recursive: true });
  const temporaryPath = `${statePath}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, JSON.stringify(state, null, 2), "utf8");
  await rename(temporaryPath, statePath);
}

async function readState(): Promise<AnalyticsState> {
  let contents: string;
  try {
    contents = await readFile(statePath, "utf8");
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
      return { format, version, rows: [], deviceRows: [] };
    }
    throw error;
  }

  let value: unknown;
  try {
    value = JSON.parse(contents);
  } catch {
    throw new Error(`Local analytics at "${statePath}" is invalid JSON; it was left unchanged.`);
  }
  if (isState(value)) return value;
  if (isLegacyState(value)) {
    return { format, version, rows: value.rows, deviceRows: [] };
  }
  throw new Error(
    `Local analytics at "${statePath}" has an unsupported format or invalid rows; it was left unchanged.`,
  );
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

export function trackLocalPageView(path: string, device?: AnalyticsDevice) {
  if (!isPagePath(path)) throw new Error("Page path is not valid for analytics.");
  return serialize(async () => {
    const state = await readState();
    const day = new Date().toISOString().slice(0, 10);
    const row = state.rows.find((item) => item.day === day && item.path === path);
    if (row) row.views += 1;
    else state.rows.push({ day, path, views: 1 });
    if (device) {
      const deviceRow = state.deviceRows.find(
        (item) => item.day === day && item.path === path && item.device === device,
      );
      if (deviceRow) deviceRow.views += 1;
      else state.deviceRows.push({ day, path, device, views: 1 });
    }
    await writeState(state);
  });
}

export async function getLocalPageViews() {
  return (await readState()).rows;
}

export async function getLocalDevicePageViews() {
  return (await readState()).deviceRows;
}
