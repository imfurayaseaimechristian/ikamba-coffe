import type { CmsJson, CmsRecord } from "./cms-types";

/**
 * Editable website text.
 *
 * Every fixed piece of copy on the public site is either wrapped in `tx(id, text)`
 * or lives in a data object wrapped with `textData(prefix, data)`. The admin
 * dashboard ("Website text") saves replacements in the global settings record
 * under `siteText`, keyed by the same ids. The list of ids with their original
 * text is generated into `site-text-registry.ts`.
 */
const store: { overrides: Record<string, string> } = { overrides: {} };

export function getSiteTextOverrides(settings: CmsRecord | null | undefined): Record<string, string> {
  const value = settings?.data["siteText"];
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const overrides: Record<string, string> = {};
  for (const [key, text] of Object.entries(value as Record<string, CmsJson>)) {
    if (typeof text === "string" && text.trim()) overrides[key] = text;
  }
  return overrides;
}

/** Call at the top of a page component, before any text is rendered. */
export function applySiteText(settings: CmsRecord | null | undefined) {
  store.overrides = getSiteTextOverrides(settings);
}

/** A fixed piece of website copy that can be replaced from the admin dashboard. */
export function tx(id: string, text: string): string {
  return store.overrides[id] ?? text;
}

const proxies = new WeakMap<object, unknown>();

function wrap(value: unknown, path: string): unknown {
  if (typeof value !== "object" || value === null) return value;
  const cached = proxies.get(value);
  if (cached) return cached;
  const proxy = new Proxy(value, {
    get(target, prop, receiver) {
      const result: unknown = Reflect.get(target, prop, receiver);
      if (typeof prop === "symbol") return result;
      const childPath = `${path}.${prop}`;
      if (typeof result === "string") return store.overrides[childPath] ?? result;
      if (typeof result === "object" && result !== null) return wrap(result, childPath);
      return result;
    },
  });
  proxies.set(value, proxy);
  return proxy;
}

/** Wraps a data object so every text value in it can be replaced from the dashboard. */
export function textData<T>(prefix: string, data: T): T {
  return wrap(data, prefix) as T;
}
