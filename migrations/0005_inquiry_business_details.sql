ALTER TABLE cms_inquiries
  ADD COLUMN country TEXT NOT NULL DEFAULT '';

ALTER TABLE cms_inquiries
  ADD COLUMN order_volume TEXT NOT NULL DEFAULT '';
