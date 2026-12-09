export type CmsBodyBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "quote"; text: string; attribution: string }
  | { type: "image"; imageUrl: string; alt: string; caption: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function getCmsBodyBlocks(value: unknown): CmsBodyBlock[] {
  if (typeof value === "string") {
    return value
      .split(/\n{2,}/)
      .filter((paragraph) => paragraph.trim().length > 0)
      .map((text) => ({ type: "paragraph", text }));
  }
  if (!Array.isArray(value)) return [];

  return value.flatMap((item): CmsBodyBlock[] => {
    if (!isRecord(item) || typeof item["type"] !== "string") return [];
    if (item["type"] === "image") {
      return [
        {
          type: "image",
          imageUrl: typeof item["imageUrl"] === "string" ? item["imageUrl"] : "",
          alt: typeof item["alt"] === "string" ? item["alt"] : "",
          caption: typeof item["caption"] === "string" ? item["caption"] : "",
        },
      ];
    }
    if (item["type"] === "quote") {
      return [
        {
          type: "quote",
          text: typeof item["text"] === "string" ? item["text"] : "",
          attribution: typeof item["attribution"] === "string" ? item["attribution"] : "",
        },
      ];
    }
    if (item["type"] === "paragraph" || item["type"] === "heading") {
      return [
        {
          type: item["type"],
          text: typeof item["text"] === "string" ? item["text"] : "",
        },
      ];
    }
    return [];
  });
}
