import { useMemo, useState } from "react";
import { ChevronDown, RotateCcw, Save, Search, Undo2 } from "lucide-react";
import type { CmsRecord } from "@/lib/cms-types";
import { getSiteTextOverrides } from "@/lib/site-text";
import { siteTextEntries, type SiteTextEntry } from "@/lib/site-text-registry";

const pageGroups: { key: string; label: string; hint: string }[] = [
  { key: "site", label: "Every page", hint: "Header menu, footer, scrolling band and the shared closing section" },
  { key: "/", label: "Home", hint: "Hero buttons, highlights and home page labels" },
  { key: "/origin", label: "Origin", hint: "The origin in numbers and other labels" },
  { key: "/journey", label: "Journey", hint: "Journey headings and labels" },
  { key: "/coffee", label: "Coffee", hint: "Collection headings, buttons and coffee type lists" },
  { key: "detail-pages", label: "Coffee & service detail pages", hint: "Coffee styles, tasting notes, tips and detail page headings" },
  { key: "catalog", label: "Coffee types & services", hint: "Coffee type names and the full text of each service" },
  { key: "/about", label: "About", hint: "Tabs, founder card, team structure and values" },
  { key: "/services", label: "Services", hint: "Markets, headings and buttons" },
  { key: "/media", label: "Media", hint: "Journal and gallery labels" },
  { key: "/partnerships", label: "Partnerships", hint: "Inquiry form labels and headings" },
  { key: "/partner-with-us", label: "Partner with us", hint: "Partner page text" },
  { key: "/company-profile", label: "Company profile", hint: "Every chapter of the company profile book" },
];

const friendly: Record<string, string> = {
  defaultLinks: "Menu link",
  mediaLinks: "Media menu",
  footerTickerItems: "Footer scrolling band",
  galleryItems: "Gallery photo",
  aboutTabs: "About tab",
  serviceLinks: "Service",
  coffeeCategories: "Coffee type list",
  coffeeStyleGroups: "Coffee styles",
  chapters: "Chapter",
  styles: "style",
  guide: "tip",
  notes: "tasting note",
  meterLabels: "rating label",
  focusAreas: "focus area",
  highlights: "highlight",
  approach: "step",
  types: "type",
};

function whereLabel(entry: SiteTextEntry) {
  return entry.where
    .split(" › ")
    .map((part) => friendly[part] ?? part.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase()))
    .join(" › ");
}

/** Keep leading/trailing spaces the original relied on (e.g. before an icon). */
function keepEdges(original: string, value: string) {
  const lead = original.match(/^\s*/)?.[0] ?? "";
  const trail = original.match(/\s*$/)?.[0] ?? "";
  return `${lead}${value.trim()}${trail}`;
}

export function SiteTextManager({
  settings,
  busy,
  onSave,
}: {
  settings: CmsRecord | undefined;
  busy: boolean;
  onSave: (record: CmsRecord) => void | Promise<void>;
}) {
  const saved = useMemo(() => getSiteTextOverrides(settings), [settings]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [page, setPage] = useState("all");
  const [onlyEdited, setOnlyEdited] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({ site: true });

  const valueOf = (entry: SiteTextEntry) => drafts[entry.id] ?? saved[entry.id] ?? entry.text;
  const isEdited = (entry: SiteTextEntry) => {
    const value = valueOf(entry);
    return value.trim() !== entry.text.trim();
  };
  const needle = query.trim().toLowerCase();
  const filtered = siteTextEntries.filter(
    (entry) =>
      (page === "all" || entry.page === page) &&
      (!onlyEdited || isEdited(entry)) &&
      (!needle ||
        `${valueOf(entry)} ${entry.text} ${entry.where}`.toLowerCase().includes(needle)),
  );
  const dirtyIds = Object.keys(drafts).filter(
    (id) => drafts[id]!.trim() !== (saved[id] ?? siteTextEntries.find((e) => e.id === id)?.text ?? "").trim(),
  );
  const editedCount = siteTextEntries.filter((entry) => saved[entry.id]?.trim() && saved[entry.id]!.trim() !== entry.text.trim()).length;

  const saveAll = async () => {
    if (!settings) return;
    const next: Record<string, string> = { ...saved };
    for (const id of Object.keys(drafts)) {
      const entry = siteTextEntries.find((item) => item.id === id);
      if (!entry) continue;
      const value = drafts[id]!;
      if (!value.trim() || value.trim() === entry.text.trim()) delete next[id];
      else next[id] = keepEdges(entry.text, value);
    }
    await onSave({ ...settings, data: { ...settings.data, siteText: next } });
    setDrafts({});
  };

  const groups = pageGroups
    .map((group) => ({ ...group, items: filtered.filter((entry) => entry.page === group.key) }))
    .filter((group) => group.items.length);
  const searching = Boolean(needle) || onlyEdited || page !== "all";

  return (
    <div className="cms-x-images cms-x-texts">
      <div className="cms-x-images-intro">
        <div>
          <strong>{siteTextEntries.length} pieces of website text</strong>
          <p>
            Every heading, label, button and paragraph that isn’t already in Pages or Page
            sections lives here. Type your new wording, then press “Save changes”. “Use original”
            brings the first wording back.
          </p>
        </div>
        <dl>
          <div>
            <dt>Changed by you</dt>
            <dd>{editedCount}</dd>
          </div>
          <div>
            <dt>Unsaved</dt>
            <dd>{dirtyIds.length}</dd>
          </div>
        </dl>
      </div>

      <div className="cms-x-images-tools">
        <label className="cms-x-search">
          <Search size={16} aria-hidden="true" />
          <input
            placeholder="Find text: a word or sentence you see on the website…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="cms-x-toggle">
          <input
            type="checkbox"
            checked={onlyEdited}
            onChange={(event) => setOnlyEdited(event.target.checked)}
          />
          Only text I changed
        </label>
      </div>
      <div className="cms-x-chips" role="tablist" aria-label="Filter by page">
        <button type="button" className={page === "all" ? "is-active" : ""} onClick={() => setPage("all")}>
          All pages <span>{siteTextEntries.length}</span>
        </button>
        {pageGroups.map((group) => {
          const count = siteTextEntries.filter((entry) => entry.page === group.key).length;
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
        const expanded = searching || open[group.key];
        return (
          <section className={`cms-x-image-group cms-x-text-group ${expanded ? "is-open" : ""}`} key={group.key}>
            <button
              type="button"
              className="cms-x-text-group-head"
              aria-expanded={Boolean(expanded)}
              onClick={() => setOpen((state) => ({ ...state, [group.key]: !state[group.key] }))}
            >
              <span>
                <h3>{group.label}</h3>
                <p>{group.hint}</p>
              </span>
              <span className="cms-x-text-count">{group.items.length}</span>
              <ChevronDown size={18} aria-hidden="true" />
            </button>
            {expanded && (
              <div className="cms-x-text-list">
                {group.items.map((entry) => {
                  const value = valueOf(entry);
                  const edited = isEdited(entry);
                  const dirty = dirtyIds.includes(entry.id);
                  const long = entry.text.length > 90 || entry.text.includes("\n");
                  return (
                    <div className={`cms-x-text-row ${edited ? "is-edited" : ""} ${dirty ? "is-dirty" : ""}`} key={entry.id}>
                      <div className="cms-x-text-meta">
                        <span>{whereLabel(entry)}</span>
                        {dirty ? (
                          <em className="cms-x-badge is-custom">Unsaved</em>
                        ) : edited ? (
                          <em className="cms-x-badge is-custom">Changed</em>
                        ) : null}
                      </div>
                      {long ? (
                        <textarea
                          rows={Math.min(10, Math.max(3, Math.ceil(value.length / 95) + (value.match(/\n/g)?.length ?? 0)))}
                          value={value.trim()}
                          onChange={(event) => setDrafts((state) => ({ ...state, [entry.id]: event.target.value }))}
                        />
                      ) : (
                        <input
                          value={value.trim()}
                          onChange={(event) => setDrafts((state) => ({ ...state, [entry.id]: event.target.value }))}
                        />
                      )}
                      {edited && (
                        <div className="cms-x-text-original">
                          <span>Original: “{entry.text.trim()}”</span>
                          <button
                            type="button"
                            className="cms-x-btn cms-x-btn-quiet"
                            onClick={() => setDrafts((state) => ({ ...state, [entry.id]: entry.text }))}
                          >
                            <RotateCcw size={14} /> Use original
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
      {!groups.length && <p className="cms-x-empty">No text matches this search.</p>}

      {dirtyIds.length > 0 && (
        <div className="cms-x-savebar" role="status">
          <span>
            <strong>{dirtyIds.length}</strong> unsaved {dirtyIds.length === 1 ? "change" : "changes"}
          </span>
          <button type="button" className="cms-x-btn cms-x-btn-quiet" onClick={() => setDrafts({})} disabled={busy}>
            <Undo2 size={15} /> Discard
          </button>
          <button type="button" className="cms-x-btn cms-x-btn-primary" onClick={() => void saveAll()} disabled={busy}>
            <Save size={15} /> {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
      )}
    </div>
  );
}
