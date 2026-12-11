#!/usr/bin/env node
// Copies Ikamba CMS content into PostgreSQL.
//
//   DATABASE_URL=postgres://... node scripts/migrate-to-postgres.mjs
//       Imports the local development store (.local-cms/*.json).
//
//   DATABASE_URL=postgres://... node scripts/migrate-to-postgres.mjs --from-d1 <folder>
//       Imports tables exported from Cloudflare D1, one JSON file per table:
//         npx wrangler d1 execute <DB> --remote --json --command "SELECT * FROM cms_records" > <folder>/cms_records.json
//       (repeat for cms_inquiries, cms_analytics_daily and cms_analytics_devices_daily)
//
// The schema is created if missing. Existing rows with the same key are
// updated, so the script can be run again safely.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Set DATABASE_URL to your PostgreSQL connection string first.");
  process.exit(1);
}

const root = process.cwd();
const d1Index = process.argv.indexOf("--from-d1");
const d1Folder = d1Index > -1 ? process.argv[d1Index + 1] : null;
if (d1Index > -1 && !d1Folder) {
  console.error("Give the folder that holds the D1 JSON exports after --from-d1.");
  process.exit(1);
}

function readJson(path) {
  if (!existsSync(path)) return null;
  const bytes = readFileSync(path);
  // Windows PowerShell's `>` writes UTF-16; strip any byte-order mark too.
  const text =
    bytes[0] === 0xff && bytes[1] === 0xfe
      ? bytes.subarray(2).toString("utf16le")
      : bytes.toString("utf8").replace(/^﻿/, "");
  return JSON.parse(text);
}

/** Rows from `wrangler d1 execute --json` output (an array of result sets). */
function d1Rows(table) {
  const data = readJson(join(d1Folder, `${table}.json`));
  if (!data) return [];
  const sets = Array.isArray(data) ? data : [data];
  return sets.flatMap((set) => set.results ?? []);
}

function loadSource() {
  if (d1Folder) {
    return {
      records: d1Rows("cms_records"),
      inquiries: d1Rows("cms_inquiries"),
      pageViews: d1Rows("cms_analytics_daily"),
      deviceViews: d1Rows("cms_analytics_devices_daily"),
    };
  }
  const store = join(root, ".local-cms");
  const records = readJson(join(store, "records.json"))?.records ?? [];
  const inquiries = readJson(join(store, "inquiries.json"))?.inquiries ?? [];
  const analytics = readJson(join(store, "analytics.json"));
  return {
    records: records.map((record) => ({
      id: record.id,
      collection: record.collection,
      slug: record.slug,
      status: record.status,
      data_json: JSON.stringify(record.data ?? {}),
      updated_at: record.updatedAt,
    })),
    inquiries: inquiries.map((inquiry) => ({
      id: inquiry.id,
      name: inquiry.name,
      email: inquiry.email,
      organization: inquiry.organization ?? "",
      country: inquiry.country ?? "",
      order_volume: inquiry.orderVolume ?? "",
      interest: inquiry.interest,
      message: inquiry.message,
      status: inquiry.status ?? "new",
      created_at: inquiry.createdAt,
      updated_at: inquiry.updatedAt ?? inquiry.createdAt,
    })),
    pageViews: analytics?.rows ?? (Array.isArray(analytics) ? analytics : []),
    deviceViews: analytics?.deviceRows ?? [],
  };
}

const sql = postgres(url, { max: 1, prepare: false, onnotice: () => undefined });
const source = loadSource();

try {
  await sql.unsafe(readFileSync(join(root, "migrations/postgres/0001_init.sql"), "utf8")).simple();

  await sql.begin(async (tx) => {
    for (const row of source.records) {
      await tx`
        INSERT INTO cms_records (id, collection, slug, status, data_json, updated_at)
        VALUES (${row.id}, ${row.collection}, ${row.slug}, ${row.status}, ${row.data_json}, ${row.updated_at})
        ON CONFLICT (id) DO UPDATE SET
          collection = excluded.collection, slug = excluded.slug, status = excluded.status,
          data_json = excluded.data_json, updated_at = excluded.updated_at`;
    }
    for (const row of source.inquiries) {
      await tx`
        INSERT INTO cms_inquiries
          (id, name, email, organization, country, order_volume, interest, message, status, created_at, updated_at)
        VALUES (${row.id}, ${row.name}, ${row.email}, ${row.organization ?? ""}, ${row.country ?? ""},
          ${row.order_volume ?? ""}, ${row.interest}, ${row.message}, ${row.status},
          ${row.created_at}, ${row.updated_at})
        ON CONFLICT (id) DO UPDATE SET status = excluded.status, updated_at = excluded.updated_at`;
    }
    for (const row of source.pageViews) {
      await tx`
        INSERT INTO cms_analytics_daily (day, path, views)
        VALUES (${row.day}, ${row.path}, ${Number(row.views) || 0})
        ON CONFLICT (day, path) DO UPDATE SET views = excluded.views`;
    }
    for (const row of source.deviceViews) {
      await tx`
        INSERT INTO cms_analytics_devices_daily (day, path, device, views)
        VALUES (${row.day}, ${row.path}, ${row.device}, ${Number(row.views) || 0})
        ON CONFLICT (day, path, device) DO UPDATE SET views = excluded.views`;
    }
  });

  console.log(
    `Imported ${source.records.length} content records, ${source.inquiries.length} inquiries, ` +
      `${source.pageViews.length} page-view rows and ${source.deviceViews.length} device rows ` +
      `from ${d1Folder ? `D1 exports in ${d1Folder}` : ".local-cms"}.`,
  );
} finally {
  await sql.end();
}
