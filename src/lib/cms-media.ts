export function getCmsImageUrl(value: unknown) {
  if (typeof value !== "string") return undefined;
  const url = value.trim();
  return url.startsWith("/") && !url.startsWith("//")
    ? url
    : /^https:\/\//i.test(url)
      ? url
      : undefined;
}

export function getCmsVideoUrl(value: unknown) {
  if (typeof value !== "string") return undefined;
  const url = value.trim();
  return url.startsWith("/") && !url.startsWith("//")
    ? url
    : /^https:\/\//i.test(url)
      ? url
      : undefined;
}
