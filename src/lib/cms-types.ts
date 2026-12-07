export const cmsCollections = [
  "pages",
  "sections",
  "products",
  "articles",
  "testimonials",
  "navigation",
  "settings",
  "media",
  "users",
] as const;

export type CmsCollection = (typeof cmsCollections)[number];
export type CmsRole = "admin" | "editor" | "seo";
export type CmsJson = string | number | boolean | null | CmsJson[] | { [key: string]: CmsJson };
export type CmsStatus = "draft" | "published" | "archived";
export const analyticsDevices = ["phone", "tablet", "desktop"] as const;
export type AnalyticsDevice = (typeof analyticsDevices)[number];

export type CmsRecord = {
  id: string;
  collection: CmsCollection;
  slug: string;
  status: CmsStatus;
  data: Record<string, CmsJson>;
  updatedAt: string;
};

export type CmsIdentity = {
  email: string;
  role: CmsRole;
};

export const cmsInquiryInterests = [
  "Wholesale & supply",
  "Retail distribution",
  "Private label",
  "General partnership",
] as const;

export type CmsInquiryInterest = (typeof cmsInquiryInterests)[number];
export type CmsInquiryStatus = "new" | "read" | "responded" | "archived";

export type CmsInquiry = {
  id: string;
  name: string;
  email: string;
  organization: string;
  country?: string;
  orderVolume?: string;
  interest: CmsInquiryInterest;
  message: string;
  status: CmsInquiryStatus;
  createdAt: string;
  updatedAt: string;
};

export type PublicCmsData = {
  pages: CmsRecord[];
  sections: CmsRecord[];
  products: CmsRecord[];
  articles: CmsRecord[];
  testimonials: CmsRecord[];
  navigation: CmsRecord | null;
  settings: CmsRecord | null;
};

export function isCmsJson(value: unknown): value is CmsJson {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return true;
  }
  if (Array.isArray(value)) return value.every(isCmsJson);
  if (typeof value !== "object") return false;
  return Object.values(value).every(isCmsJson);
}

export function getRecordText(record: CmsRecord | undefined, field: string, fallback: string) {
  const value = record?.data[field];
  return typeof value === "string" && value.trim() ? value : fallback;
}

export function getInternalRecordHref(
  record: CmsRecord | undefined,
  field: string,
  fallback: string,
) {
  const value = getRecordText(record, field, fallback).trim();
  return /^\/(?![\\/])/.test(value) ? value : fallback;
}

export function getRecordLines(record: CmsRecord | undefined, field: string, fallback: string) {
  return getRecordText(record, field, fallback).split(/\\n|\r?\n/);
}

export function getManagedSection(sections: CmsRecord[], slug: string) {
  return sections.find((section) => section.slug === slug && section.data["managed"] === true);
}

export function getManagedSectionGroup(sections: CmsRecord[], pageSlug: string, groupKey: string) {
  return sections
    .filter(
      (section) =>
        section.data["managed"] === true &&
        section.data["pageSlug"] === pageSlug &&
        section.data["groupKey"] === groupKey,
    )
    .sort((left, right) => {
      const leftPosition =
        typeof left.data["position"] === "number" ? left.data["position"] : Number.MAX_SAFE_INTEGER;
      const rightPosition =
        typeof right.data["position"] === "number"
          ? right.data["position"]
          : Number.MAX_SAFE_INTEGER;
      return leftPosition - rightPosition || left.slug.localeCompare(right.slug);
    });
}
