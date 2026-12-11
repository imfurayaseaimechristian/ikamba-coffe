import { createFileRoute } from "@tanstack/react-router";
import { Award, Coffee, Droplets, Mountain } from "lucide-react";
import {
  PageContentSections,
  RouteUnavailable,
  SiteHeader,
  SiteFooter,
} from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import {
  getManagedSection,
  getManagedSectionGroup,
  getRecordLines,
  getRecordText,
} from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";
import { applySiteText, tx } from "@/lib/site-text";
import { SiteClosing } from "@/components/SiteClosing";

export const Route = createFileRoute("/origin")({
  loader: () => getPublicCmsData(),
  head: ({ loaderData }) => {
    const page = loaderData?.pages.find((item) => item.slug === "/origin");
    return {
      meta: [
        { title: getRecordText(page, "seoTitle", "Origin | Ikamba Coffee") },
        {
          name: "description",
          content: getRecordText(
            page,
            "seoDescription",
            "Discover the Rwandan origin behind Ikamba Coffee.",
          ),
        },
      ],
    };
  },
  component: OriginPage,
});

const originSpecIcons = [Mountain, Award, Droplets, Coffee];

/** Numbers inside a fact value, e.g. "1,750–1,800m" → [1750, 1800]. */
function readNumbers(value: string): number[] {
  return (value.replace(/,/g, "").match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
}

const rangeScales: Record<string, { min: number; max: number; unit: string; note: string }> = {
  "origin-fact-landscape": { min: 1000, max: 2200, unit: "m", note: "Metres above sea level" },
  "origin-fact-harvest": { min: 0, max: 20, unit: "%", note: "Green coffee moisture" },
  "origin-fact-craft": { min: 80, max: 100, unit: "", note: "Specialty coffee scores 80+" },
};

/* A small, true-to-scale reading of each fact: where the value sits on its range. */
function OriginLotScale({ slug, value }: { slug: string; value: string }) {
  const numbers = readNumbers(value);
  if (!numbers.length) return null;

  if (slug === "origin-fact-origin") {
    const threshold = numbers[0]!;
    const screens = [12, 13, 14, 15, 16, 17, 18, 19];
    return (
      <div className="origin-lot-scale origin-lot-screens" aria-hidden="true">
        <div className="origin-lot-screen-row">
          {screens.map((screen) => (
            <span
              key={screen}
              className={screen >= threshold ? "is-on" : undefined}
              style={{ width: `${8 + (screen - 12) * 2.2}px`, height: `${8 + (screen - 12) * 2.2}px` }}
            />
          ))}
        </div>
        <div className="origin-lot-scale-labels">
          <span>Screen 12</span>
          <span>{`Screen ${threshold} and above`}</span>
        </div>
      </div>
    );
  }

  const scale = rangeScales[slug];
  if (!scale) return null;
  const low = Math.min(...numbers);
  const high = Math.max(...numbers);
  const at = (n: number) =>
    Math.min(100, Math.max(0, ((n - scale.min) / (scale.max - scale.min)) * 100));
  const format = (n: number) => `${n.toLocaleString("en-US")}${scale.unit}`;
  return (
    <div className="origin-lot-scale" aria-hidden="true">
      <div className="origin-lot-track">
        <span
          className="origin-lot-range"
          style={{ left: `${at(low)}%`, width: `${Math.max(at(high) - at(low), 2.5)}%` }}
        />
      </div>
      <div className="origin-lot-scale-labels">
        <span>{format(scale.min)}</span>
        <span>{scale.note}</span>
        <span>{format(scale.max)}</span>
      </div>
    </div>
  );
}

function OriginPage() {
  const cms = Route.useLoaderData();
  applySiteText(cms.settings);
  const page = cms.pages.find((item) => item.slug === "/origin");
  if (!page) return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;
  const heroImageUrl =
    getCmsImageUrl(page.data["heroImage"]) ?? "/images/coffee/rwanda-coffee-hills.jpg";
  const titleLines = getRecordLines(page, "heroTitle", "Remarkable coffee\nbegins with place.");
  const editorial = getManagedSection(cms.sections, "origin-editorial");
  const facts = getManagedSectionGroup(cms.sections, "/origin", "origin-facts");
  return (
    <main className="site-page inner-page">
      <SiteHeader navigation={cms.navigation} />
      <section className="page-hero page-hero-image origin-hero">
        <img src={heroImageUrl} alt="Coffee farms across Rwanda" />
        <div className="page-hero-overlay" />
        <div>
          <p>{getRecordText(page, "eyebrow", "Origin · Rwanda")}</p>
          <h1>
            {titleLines[0]}
            <br />
            {titleLines.slice(1).join(" ")}
          </h1>
        </div>
      </section>
      {editorial && (
        <section className="editorial-section">
          <div>
            <p className="section-kicker">{getRecordText(editorial, "eyebrow", "")}</p>
            <h2>{getRecordText(editorial, "title", "")}</h2>
          </div>
          <div className="editorial-copy">
            {getRecordText(editorial, "body", "")
              .split(/\n{2,}/)
              .filter(Boolean)
              .map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
          </div>
        </section>
      )}
      {facts.length > 0 && (
        <section className="origin-lot" aria-labelledby="origin-specs-title">
          <div className="origin-lot-intro">
            <h2 id="origin-specs-title">
              {tx("origin.dc946b", "Four details that define ")}
              <em>{tx("origin.d1bfae", "every Ikamba lot")}</em>
            </h2>
            <p>
              {tx(
                "origin.ik02b1",
                "Grown on the volcanic hills around Gitesi Coffee Washing Station in Karongi District, Western Province. Lot details are confirmed with Ikamba for each current offering.",
              )}
            </p>
            <figure className="origin-lot-photo">
              <img
                src="/images/coffee/rwanda-coffee-hills.jpg"
                alt="Rows of flowering coffee plants on a hillside, with mountains beyond"
                loading="lazy"
              />
            </figure>
          </div>
          <ol className="origin-lot-grid">
            {facts.map((fact, index) => {
              const Icon = originSpecIcons[index % originSpecIcons.length]!;
              const value = getRecordText(fact, "number", "");
              return (
                <li className="origin-lot-cell" key={fact.id}>
                  <span className="origin-lot-icon" aria-hidden="true">
                    <Icon strokeWidth={1.5} />
                  </span>
                  <h3>{getRecordText(fact, "title", "")}</h3>
                  <p className="origin-lot-value">{value}</p>
                  <OriginLotScale slug={fact.slug} value={value} />
                  <p className="origin-lot-body">{getRecordText(fact, "body", "")}</p>
                </li>
              );
            })}
          </ol>
        </section>
      )}
      <PageContentSections sections={cms.sections} pageSlug="/origin" />
      <SiteClosing page="origin" settings={cms.settings} />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
