-- Ikamba CMS schema for PostgreSQL.
-- Mirrors the D1 (SQLite) migrations 0001-0005 in the parent folder. The app
-- also applies this schema automatically on first connection, so running it by
-- hand is optional. Every statement is safe to run more than once.

CREATE TABLE IF NOT EXISTS cms_records (
  id TEXT PRIMARY KEY NOT NULL,
  collection TEXT NOT NULL CHECK (
    collection IN ('pages', 'sections', 'products', 'articles', 'testimonials', 'navigation', 'settings', 'media', 'users')
  ),
  slug TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')),
  -- Stored as text so saved content round-trips byte for byte; the check
  -- rejects anything that is not valid JSON.
  data_json TEXT NOT NULL CHECK ((data_json::jsonb) IS NOT NULL),
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS cms_records_collection_slug
  ON cms_records (collection, slug);

CREATE TABLE IF NOT EXISTS cms_analytics_daily (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0 CHECK (views >= 0),
  PRIMARY KEY (day, path)
);

CREATE TABLE IF NOT EXISTS cms_analytics_devices_daily (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  device TEXT NOT NULL CHECK (device IN ('phone', 'tablet', 'desktop')),
  views INTEGER NOT NULL DEFAULT 0 CHECK (views >= 0),
  PRIMARY KEY (day, path, device)
);

CREATE TABLE IF NOT EXISTS cms_inquiries (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  organization TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  order_volume TEXT NOT NULL DEFAULT '',
  interest TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'read', 'responded', 'archived')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS cms_inquiries_status_created
  ON cms_inquiries (status, created_at DESC);
