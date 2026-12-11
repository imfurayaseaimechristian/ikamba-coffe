import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import {
  Check,
  ImageIcon,
  ImagePlus,
  Pencil,
  RotateCcw,
  Search,
  SquareArrowOutUpRight,
  X,
} from "lucide-react";
import { getCmsImageUrl } from "@/lib/cms-media";
import { defaultHomeHeroSlides, getHomeHeroSlides } from "@/lib/cms-home-hero";
import type { CmsJson, CmsRecord } from "@/lib/cms-types";
import { getSiteImageOverrides, siteImageSlots } from "@/lib/site-images";

export type PickerImage = { name: string; url: string; group?: string };
export type UploadHandler = (
  event: ChangeEvent<HTMLInputElement>,
  onUploaded?: (url: string) => void,
) => void;

/* ------------------------------------------------------------------ */
/* Image picker: a visual grid of every website photo and upload.      */
/* ------------------------------------------------------------------ */

export function ImagePickerDialog({
  title,
  current,
  fallback,
  images,
  mediaRecords,
  busy,
  onUpload,
  onPick,
  onClose,
}: {
  title: string;
  current?: string | undefined;
  fallback?: string | undefined;
  images: PickerImage[];
  mediaRecords: CmsRecord[];
  busy: boolean;
  onUpload: UploadHandler;
  onPick: (url: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"all" | "uploads">("all");
  const uploads = useMemo<PickerImage[]>(
    () =>
      mediaRecords
        .filter((media) => String(media.data["contentType"] ?? "").startsWith("image/"))
        .map((media) => ({
          name: String(media.data["name"] ?? media.slug),
          url: String(media.data["url"] ?? ""),
          group: "Your uploads",
        }))
        .filter((image) => image.url),
    [mediaRecords],
  );
  const pool = tab === "uploads" ? uploads : [...uploads, ...images];
  const needle = query.trim().toLowerCase();
  const visible = needle
    ? pool.filter((image) => `${image.name} ${image.group ?? ""}`.toLowerCase().includes(needle))
    : pool;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="cms-x-overlay" role="presentation" onMouseDown={onClose}>
      <div
        className="cms-x-picker"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="cms-x-picker-head">
          <div>
            <span className="cms-x-kicker">Choose an image</span>
            <h3>{title}</h3>
          </div>
          <button type="button" className="cms-x-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </header>
        <div className="cms-x-picker-tools">
          <label className="cms-x-search">
            <Search size={16} aria-hidden="true" />
            <input
              autoFocus
              placeholder="Search photos: harvest, roast, team…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <div className="cms-x-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "all"}
              className={tab === "all" ? "is-active" : ""}
              onClick={() => setTab("all")}
            >
              All photos <span>{uploads.length + images.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "uploads"}
              className={tab === "uploads" ? "is-active" : ""}
              onClick={() => setTab("uploads")}
            >
              Your uploads <span>{uploads.length}</span>
            </button>
          </div>
          <span className={`cms-x-btn cms-x-btn-primary cms-x-upload ${busy ? "is-busy" : ""}`}>
            <ImagePlus size={16} />
            Upload new photo
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              aria-label="Upload a new photo from your computer"
              disabled={busy}
              onChange={(event) => onUpload(event, (url) => onPick(url))}
            />
          </span>
        </div>
        <div className="cms-x-picker-grid">
          {visible.length ? (
            visible.map((image) => {
              const selected = current === image.url;
              return (
                <button
                  type="button"
                  key={`${image.group}-${image.url}`}
                  className={`cms-x-pick ${selected ? "is-selected" : ""}`}
                  onClick={() => onPick(image.url)}
                  title={image.name}
                >
                  <img src={image.url} alt="" loading="lazy" />
                  <span className="cms-x-pick-name">{image.name}</span>
                  {image.group && <span className="cms-x-pick-group">{image.group}</span>}
                  {selected && (
                    <span className="cms-x-pick-check" aria-label="Current image">
                      <Check size={14} />
                    </span>
                  )}
                </button>
              );
            })
          ) : (
            <p className="cms-x-empty">
              {tab === "uploads"
                ? "You haven't uploaded any photos yet. Use “Upload new photo” to add one."
                : "No photos match your search."}
            </p>
          )}
        </div>
        <footer className="cms-x-picker-foot">
          <span>JPEG, PNG, WebP or AVIF · up to 4 MB · landscape photos at least 1600 px wide look best.</span>
          {fallback && (
            <button type="button" className="cms-x-btn" onClick={() => onPick("")}>
              <RotateCcw size={15} /> Use the original image
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* One image field inside an edit form.                               */
/* ------------------------------------------------------------------ */

export function ImageFieldControl({
  label,
  value,
  fallback,
  images,
  mediaRecords,
  busy,
  onUpload,
  onChange,
}: {
  label: string;
  value: string;
  fallback?: string | undefined;
  images: PickerImage[];
  mediaRecords: CmsRecord[];
  busy: boolean;
  onUpload: UploadHandler;
  onChange: (url: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const saved = getCmsImageUrl(value);
  const shown = saved ?? fallback;
  return (
    <div className="cms-field cms-field-wide cms-x-imagefield">
      <span>{label}</span>
      <div className="cms-x-imagefield-body">
        <button
          type="button"
          className="cms-x-imagefield-preview"
          onClick={() => setOpen(true)}
          aria-label={`Change ${label.toLowerCase()}`}
        >
          {shown ? <img src={shown} alt="" /> : <ImageIcon size={28} aria-hidden="true" />}
          <span className="cms-x-imagefield-hover">
            <Pencil size={15} /> Change
          </span>
        </button>
        <div className="cms-x-imagefield-side">
          <span className={`cms-x-badge ${saved ? "is-custom" : ""}`}>
            {saved ? "Your image" : shown ? "Original image" : "No image"}
          </span>
          <p>
            {saved
              ? "This photo is shown on the website."
              : shown
                ? "The website is using its original photo. Choose another to replace it."
                : "No photo is set for this field yet."}
          </p>
          <div className="cms-x-row">
            <button type="button" className="cms-x-btn cms-x-btn-primary" onClick={() => setOpen(true)}>
              <ImageIcon size={15} /> Choose image
            </button>
            <span className={`cms-x-btn cms-x-upload ${busy ? "is-busy" : ""}`}>
              <ImagePlus size={15} /> Upload
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                aria-label={`Upload ${label.toLowerCase()} from your computer`}
                disabled={busy}
                onChange={(event) => onUpload(event, onChange)}
              />
            </span>
            {saved && (
              <button type="button" className="cms-x-btn cms-x-btn-quiet" onClick={() => onChange("")}>
                <RotateCcw size={15} /> {fallback ? "Use original" : "Remove"}
              </button>
            )}
          </div>
        </div>
      </div>
      {open && (
        <ImagePickerDialog
          title={label}
          current={shown}
          fallback={fallback}
          images={images}
          mediaRecords={mediaRecords}
          busy={busy}
          onUpload={onUpload}
          onPick={(url) => {
            onChange(url);
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Website images: every picture on the site, grouped by page.        */
/* ------------------------------------------------------------------ */

type ImageEntry = {
  id: string;
  group: string;
  label: string;
  context: string;
  current?: string | undefined;
  fallback?: string | undefined;
  isCustom: boolean;
  hidden?: boolean;
  record: CmsRecord;
  apply: (url: string) => CmsRecord;
  openRecord?: CmsRecord;
};

const groupOrder: { key: string; label: string; hint: string }[] = [
  { key: "/", label: "Home", hint: "Slider photos and home page sections" },
  { key: "/origin", label: "Origin", hint: "Origin page banner and sections" },
  { key: "/journey", label: "Journey", hint: "Journey banner, steps and sections" },
  { key: "/coffee", label: "Coffee", hint: "Coffee page banner and sections" },
  { key: "products", label: "Coffee product pages", hint: "The photo on each coffee card and product page" },
  { key: "/about", label: "About", hint: "Story, team photo, founder and team member portraits" },
  { key: "/services", label: "Services", hint: "Services page banner" },
  { key: "/media", label: "Media", hint: "Media banner and the photo gallery" },
  { key: "/partnerships", label: "Partnerships", hint: "Partnerships banner and sections" },
  { key: "partners", label: "Partner logos", hint: "Logos shown on the Partnerships page" },
  { key: "/partner-with-us", label: "Partner with us", hint: "Partner form page sections" },
  { key: "/company-profile", label: "Company profile", hint: "Photos inside the company profile book" },
];

const sectionImageFields = ["imageUrl", "image", "founderImage"] as const;

function text(record: CmsRecord, field: string) {
  const value = record.data[field];
  return typeof value === "string" ? value.trim() : "";
}

export function buildImageEntries(
  records: CmsRecord[],
  getDefault: (record: CmsRecord, field: string) => string | undefined,
  titleOf: (record: CmsRecord) => string,
): ImageEntry[] {
  const entries: ImageEntry[] = [];
  const recordEntry = (
    record: CmsRecord,
    field: string,
    group: string,
    label: string,
    context: string,
  ) => {
    const fallback = getDefault(record, field);
    const saved = getCmsImageUrl(record.data[field]);
    entries.push({
      id: `${record.id}:${field}`,
      group,
      label,
      context,
      current: saved ?? fallback,
      fallback,
      isCustom: Boolean(saved && saved !== fallback),
      hidden: record.status !== "published",
      record,
      apply: (url) => ({ ...record, data: { ...record.data, [field]: url } }),
      openRecord: record,
    });
  };

  const home = records.find((record) => record.collection === "pages" && record.slug === "/");
  if (home) {
    const slides = getHomeHeroSlides(home);
    slides.forEach((slide, index) => {
      const fallback = defaultHomeHeroSlides[index % defaultHomeHeroSlides.length]!.imageUrl;
      const current = getCmsImageUrl(slide.imageUrl) ?? fallback;
      entries.push({
        id: `home-hero-${index}`,
        group: "/",
        label: `Slider photo ${index + 1}`,
        context: slide.title.replace(/\n/g, " "),
        current,
        fallback,
        isCustom: current !== fallback,
        record: home,
        apply: (url) => ({
          ...home,
          data: {
            ...home.data,
            heroSlides: slides.map((item, itemIndex) =>
              itemIndex === index ? { ...item, imageUrl: url || fallback } : { ...item },
            ) as CmsJson,
          },
        }),
        openRecord: home,
      });
    });
  }

  for (const record of records) {
    if (record.collection === "pages" && record.slug !== "/" && "heroImage" in record.data) {
      recordEntry(record, "heroImage", record.slug, "Page banner", `${titleOf(record)} · top of the page`);
    }
    if (record.collection === "sections") {
      for (const field of sectionImageFields) {
        if (typeof record.data[field] !== "string") continue;
        const isTeam = record.data["groupKey"] === "about-team-members";
        const label =
          field === "founderImage"
            ? "Founder portrait"
            : isTeam
              ? text(record, "name") || text(record, "title") || "Team member"
              : titleOf(record);
        const context = isTeam
          ? `Team · ${text(record, "title")}`
          : field === "founderImage"
            ? "Our team · founder card"
            : "Page section";
        recordEntry(record, field, String(record.data["pageSlug"] ?? "/"), label, context);
      }
    }
    if (record.collection === "products") {
      recordEntry(record, "imageUrl", "products", titleOf(record), "Coffee card and product page");
    }
    if (record.collection === "testimonials" && record.data["type"] === "partner") {
      recordEntry(record, "logoUrl", "partners", titleOf(record), "Partner logo");
    }
  }

  const settings = records.find(
    (record) => record.collection === "settings" && record.slug === "global",
  );
  if (settings) {
    const overrides = getSiteImageOverrides(settings);
    for (const slot of siteImageSlots) {
      const saved = overrides[slot.key];
      entries.push({
        id: `slot:${slot.key}`,
        group: slot.page,
        label: slot.label,
        context: slot.key.startsWith("closing.")
          ? "Closing section above the footer"
          : slot.page === "/media"
            ? "Photo gallery"
            : "Company profile book",
        current: saved ?? slot.defaultUrl,
        fallback: slot.defaultUrl,
        isCustom: Boolean(saved),
        record: settings,
        apply: (url) => {
          const next = { ...getSiteImageOverrides(settings) };
          if (url) next[slot.key] = url;
          else delete next[slot.key];
          return { ...settings, data: { ...settings.data, siteImages: next } };
        },
      });
    }
  }
  return entries;
}

export function SiteImagesManager({
  records,
  mediaRecords,
  images,
  busy,
  getDefault,
  titleOf,
  onUpload,
  onSave,
  onOpenRecord,
}: {
  records: CmsRecord[];
  mediaRecords: CmsRecord[];
  images: PickerImage[];
  busy: boolean;
  getDefault: (record: CmsRecord, field: string) => string | undefined;
  titleOf: (record: CmsRecord) => string;
  onUpload: UploadHandler;
  onSave: (record: CmsRecord) => void | Promise<void>;
  onOpenRecord: (record: CmsRecord) => void;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState("all");
  const [onlyCustom, setOnlyCustom] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const entries = useMemo(
    () => buildImageEntries(records, getDefault, titleOf),
    [records, getDefault, titleOf],
  );
  const needle = query.trim().toLowerCase();
  const filtered = entries.filter(
    (entry) =>
      (page === "all" || entry.group === page) &&
      (!onlyCustom || entry.isCustom) &&
      (!needle || `${entry.label} ${entry.context}`.toLowerCase().includes(needle)),
  );
  const groups = [
    ...groupOrder,
    ...[...new Set(entries.map((entry) => entry.group))]
      .filter((key) => !groupOrder.some((group) => group.key === key))
      .map((key) => ({ key, label: key, hint: "" })),
  ];
  const editingEntry = entries.find((entry) => entry.id === editing);
  const customCount = entries.filter((entry) => entry.isCustom).length;

  const apply = (entry: ImageEntry, url: string) => {
    void onSave(entry.apply(url));
  };

  return (
    <div className="cms-x-images">
      <div className="cms-x-images-intro">
        <div>
          <strong>{entries.length} images on your website</strong>
          <p>
            Click any photo to replace it. Changes are saved straight away and appear on the
            website. “Use original” brings back the photo the site was designed with.
          </p>
        </div>
        <dl>
          <div>
            <dt>Replaced by you</dt>
            <dd>{customCount}</dd>
          </div>
          <div>
            <dt>Original photos</dt>
            <dd>{entries.length - customCount}</dd>
          </div>
        </dl>
      </div>

      <div className="cms-x-images-tools">
        <label className="cms-x-search">
          <Search size={16} aria-hidden="true" />
          <input
            placeholder="Find an image: slider, team, gallery, banner…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="cms-x-toggle">
          <input
            type="checkbox"
            checked={onlyCustom}
            onChange={(event) => setOnlyCustom(event.target.checked)}
          />
          Only photos I replaced
        </label>
      </div>
      <div className="cms-x-chips" role="tablist" aria-label="Filter by page">
        <button
          type="button"
          className={page === "all" ? "is-active" : ""}
          onClick={() => setPage("all")}
        >
          All pages <span>{entries.length}</span>
        </button>
        {groups.map((group) => {
          const count = entries.filter((entry) => entry.group === group.key).length;
          if (!count) return null;
          return (
            <button
              type="button"
              key={group.key}
              className={page === group.key ? "is-active" : ""}
              onClick={() => setPage(group.key)}
            >
              {group.label} <span>{count}</span>
            </button>
          );
        })}
      </div>

      {groups.map((group) => {
        const items = filtered.filter((entry) => entry.group === group.key);
        if (!items.length) return null;
        return (
          <section className="cms-x-image-group" key={group.key}>
            <header>
              <h3>{group.label}</h3>
              {group.hint && <p>{group.hint}</p>}
              <span>{items.length}</span>
            </header>
            <div className="cms-x-image-grid">
              {items.map((entry) => (
                <article className={`cms-x-image-card ${entry.hidden ? "is-hidden" : ""}`} key={entry.id}>
                  <button
                    type="button"
                    className="cms-x-image-thumb"
                    onClick={() => setEditing(entry.id)}
                    aria-label={`Change image: ${entry.label}`}
                  >
                    {entry.current ? (
                      <img src={entry.current} alt="" loading="lazy" />
                    ) : (
                      <span className="cms-x-image-none">
                        <ImageIcon size={26} />
                        No photo yet
                      </span>
                    )}
                    <span className="cms-x-imagefield-hover">
                      <Pencil size={15} /> Change
                    </span>
                    <span className={`cms-x-badge ${entry.isCustom ? "is-custom" : ""}`}>
                      {entry.isCustom ? "Yours" : entry.current ? "Original" : "Empty"}
                    </span>
                  </button>
                  <div className="cms-x-image-meta">
                    <strong title={entry.label}>{entry.label}</strong>
                    <small>
                      {entry.context}
                      {entry.hidden ? " · hidden" : ""}
                    </small>
                  </div>
                  <div className="cms-x-image-actions">
                    <button type="button" className="cms-x-btn cms-x-btn-primary" disabled={busy} onClick={() => setEditing(entry.id)}>
                      Change
                    </button>
                    <span className={`cms-x-btn cms-x-upload ${busy ? "is-busy" : ""}`} title="Upload from your computer">
                      <ImagePlus size={15} />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        aria-label={`Upload a new photo for ${entry.label}`}
                        disabled={busy}
                        onChange={(event) => onUpload(event, (url) => apply(entry, url))}
                      />
                    </span>
                    {entry.isCustom && (
                      <button
                        type="button"
                        className="cms-x-btn cms-x-btn-quiet"
                        disabled={busy}
                        title={entry.fallback ? "Use the original photo" : "Remove photo"}
                        onClick={() => apply(entry, "")}
                      >
                        <RotateCcw size={15} />
                      </button>
                    )}
                    {entry.openRecord && (
                      <button
                        type="button"
                        className="cms-x-btn cms-x-btn-quiet"
                        title="Open the full editor for this content"
                        onClick={() => onOpenRecord(entry.openRecord!)}
                      >
                        <SquareArrowOutUpRight size={15} />
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
      {!filtered.length && <p className="cms-x-empty">No images match this filter.</p>}

      {editingEntry && (
        <ImagePickerDialog
          title={`${editingEntry.label}`}
          current={editingEntry.current}
          fallback={editingEntry.fallback}
          images={images}
          mediaRecords={mediaRecords}
          busy={busy}
          onUpload={onUpload}
          onPick={(url) => {
            apply(editingEntry, url);
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
