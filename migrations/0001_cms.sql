CREATE TABLE IF NOT EXISTS cms_records (
  id TEXT PRIMARY KEY NOT NULL,
  collection TEXT NOT NULL CHECK (
    collection IN ('pages', 'sections', 'products', 'articles', 'testimonials', 'navigation', 'settings', 'media', 'users')
  ),
  slug TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'archived')),
  data_json TEXT NOT NULL CHECK (json_valid(data_json)),
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS cms_records_collection_slug
  ON cms_records (collection, slug);
