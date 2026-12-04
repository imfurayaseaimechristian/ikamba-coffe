CREATE TABLE IF NOT EXISTS cms_analytics_devices_daily (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  device TEXT NOT NULL CHECK (device IN ('phone', 'tablet', 'desktop')),
  views INTEGER NOT NULL DEFAULT 0 CHECK (views >= 0),
  PRIMARY KEY (day, path, device)
);
