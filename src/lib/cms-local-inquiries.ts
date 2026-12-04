import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { cmsInquiryInterests, type CmsInquiry, type CmsInquiryStatus } from "./cms-types";

const statePath = join(process.cwd(), ".local-cms", "inquiries.json");
const format = "ikamba-local-inquiries";
const version = 1;

type InquiryState = {
  format: typeof format;
  version: typeof version;
  inquiries: CmsInquiry[];
};

function isInquiry(value: unknown): value is CmsInquiry {
  if (typeof value !== "object" || value === null) return false;
  return (
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    value.name.length > 0 &&
    value.name.length <= 120 &&
    "email" in value &&
    typeof value.email === "string" &&
    value.email.length <= 254 &&
    "organization" in value &&
    typeof value.organization === "string" &&
    (!("country" in value) || (typeof value.country === "string" && value.country.length <= 100)) &&
    (!("orderVolume" in value) ||
      (typeof value.orderVolume === "string" && value.orderVolume.length <= 120)) &&
    "interest" in value &&
    cmsInquiryInterests.some((interest) => interest === value.interest) &&
    "message" in value &&
    typeof value.message === "string" &&
    value.message.length >= 10 &&
    value.message.length <= 4000 &&
    "status" in value &&
    isInquiryStatus(value.status) &&
    "createdAt" in value &&
    typeof value.createdAt === "string" &&
    Number.isFinite(Date.parse(value.createdAt)) &&
    "updatedAt" in value &&
    typeof value.updatedAt === "string" &&
    Number.isFinite(Date.parse(value.updatedAt))
  );
}

function isInquiryStatus(value: unknown): value is CmsInquiryStatus {
  return value === "new" || value === "read" || value === "responded" || value === "archived";
}

function isState(value: unknown): value is InquiryState {
  return (
    typeof value === "object" &&
    value !== null &&
    "format" in value &&
    value.format === format &&
    "version" in value &&
    value.version === version &&
    "inquiries" in value &&
    Array.isArray(value.inquiries) &&
    value.inquiries.every(isInquiry)
  );
}

async function writeState(state: InquiryState) {
  await mkdir(join(process.cwd(), ".local-cms"), { recursive: true });
  const temporaryPath = `${statePath}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, JSON.stringify(state, null, 2), "utf8");
  await rename(temporaryPath, statePath);
}

async function readState(): Promise<InquiryState> {
  let contents: string;
  try {
    contents = await readFile(statePath, "utf8");
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
      return { format, version, inquiries: [] };
    }
    throw error;
  }

  let value: unknown;
  try {
    value = JSON.parse(contents);
  } catch {
    throw new Error(
      `Local inquiries at "${statePath}" are invalid JSON; they were left unchanged.`,
    );
  }
  if (!isState(value)) {
    throw new Error(
      `Local inquiries at "${statePath}" have an unsupported format or invalid records; they were left unchanged.`,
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

export async function getLocalInquiries() {
  const state = await readState();
  return [...state.inquiries].sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export function createLocalInquiry(
  input: Omit<CmsInquiry, "id" | "status" | "createdAt" | "updatedAt">,
) {
  return serialize(async () => {
    const state = await readState();
    const now = new Date().toISOString();
    const inquiry: CmsInquiry = {
      ...input,
      id: randomUUID(),
      status: "new",
      createdAt: now,
      updatedAt: now,
    };
    state.inquiries.unshift(inquiry);
    await writeState(state);
    return inquiry;
  });
}

export function updateLocalInquiry(id: string, status: CmsInquiryStatus) {
  return serialize(async () => {
    const state = await readState();
    const inquiry = state.inquiries.find((item) => item.id === id);
    if (!inquiry) throw new Error("Inquiry was not found.");
    inquiry.status = status;
    inquiry.updatedAt = new Date().toISOString();
    await writeState(state);
    return inquiry;
  });
}
