import postgres from "postgres";
import schemaSql from "../../migrations/postgres/0001_init.sql?raw";

/**
 * PostgreSQL connection for the CMS.
 *
 * It exposes the same small prepare/bind/first/all/run interface as a
 * Cloudflare D1 binding, so the CMS server code runs unchanged on either
 * database. Queries use `?` placeholders, which are rewritten to PostgreSQL's
 * `$1, $2, ...` form.
 */

export type CmsStatement = {
  bind(...values: unknown[]): CmsStatement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
};

export type CmsDatabase = {
  prepare(query: string): CmsStatement;
};

type Sql = ReturnType<typeof postgres>;
type Parameter = string | number | boolean | null;

/** Rewrites `?` placeholders to `$n`, leaving quoted text untouched. */
export function toPostgresPlaceholders(query: string) {
  let index = 0;
  let output = "";
  let quote: "'" | '"' | null = null;
  for (const character of query) {
    if (quote) {
      if (character === quote) quote = null;
      output += character;
    } else if (character === "'" || character === '"') {
      quote = character;
      output += character;
    } else if (character === "?") {
      index += 1;
      output += `$${index}`;
    } else {
      output += character;
    }
  }
  return output;
}

function toParameter(value: unknown): Parameter {
  if (value === undefined || value === null) return null;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  return JSON.stringify(value);
}

function createStatement(sql: Sql, ready: Promise<void>, query: string, values: Parameter[]) {
  const text = toPostgresPlaceholders(query);
  const execute = async () => {
    await ready;
    return sql.unsafe(text, values);
  };
  const statement: CmsStatement = {
    bind: (...next) => createStatement(sql, ready, query, next.map(toParameter)),
    first: async <T>() => ((await execute())[0] as T | undefined) ?? null,
    all: async <T>() => ({ results: [...(await execute())] as T[] }),
    run: execute,
  };
  return statement;
}

// Cloudflare Workers cannot share a socket between requests, so there each
// request gets its own small connection. Node (local development and
// self-hosting) keeps one pool for the whole process.
const runsOnWorkers =
  typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
const processPools = new Map<string, Sql>();
const requestClients = new WeakMap<object, Sql>();
const schemaApplied = new Map<string, Promise<void>>();

/** `?max=N` on the connection string caps the pool (for small hosted plans). */
function poolSizeFrom(url: string) {
  try {
    const size = Number(new URL(url).searchParams.get("max"));
    return Number.isInteger(size) && size > 0 ? size : null;
  } catch {
    return null;
  }
}

function connect(url: string) {
  return postgres(url, {
    max: poolSizeFrom(url) ?? (runsOnWorkers ? 1 : 5),
    idle_timeout: runsOnWorkers ? 5 : 30,
    connect_timeout: 10,
    // Transaction-mode poolers (Supabase, Neon, PgBouncer) do not support
    // named prepared statements.
    prepare: false,
    onnotice: () => undefined,
  });
}

function getClient(url: string, requestScope: object | undefined) {
  if (runsOnWorkers && requestScope) {
    const existing = requestClients.get(requestScope);
    if (existing) return existing;
    const client = connect(url);
    requestClients.set(requestScope, client);
    return client;
  }
  let pool = processPools.get(url);
  if (!pool) {
    pool = connect(url);
    processPools.set(url, pool);
  }
  return pool;
}

/** Creates the CMS tables once per running instance if they are missing. */
function ensureSchema(url: string, sql: Sql) {
  let applied = schemaApplied.get(url);
  if (!applied) {
    // The simple protocol allows the several statements in the schema file.
    applied = sql
      .unsafe(schemaSql)
      .simple()
      .then(() => undefined)
      .catch((error: unknown) => {
        schemaApplied.delete(url);
        throw error;
      });
    schemaApplied.set(url, applied);
  }
  return applied;
}

export function getPostgresDatabase(url: string, requestScope?: object): CmsDatabase {
  const sql = getClient(url, requestScope);
  const ready = ensureSchema(url, sql);
  return {
    prepare: (query) => createStatement(sql, ready, query, []),
  };
}
