import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import {
  PageContentSections,
  RouteUnavailable,
  SiteHeader,
  SiteFooter,
} from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import farmImage from "@/assets/ikamba-farm.jpg";
import {
  getInternalRecordHref,
  getManagedSection,
  getManagedSectionGroup,
  getRecordLines,
  getRecordText,
} from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";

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

function OriginPage() {
  const cms = Route.useLoaderData();
  const page = cms.pages.find((item) => item.slug === "/origin");
  if (!page) return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;
  const heroImageUrl = getCmsImageUrl(page.data["heroImage"]) ?? farmImage;
  const titleLines = getRecordLines(page, "heroTitle", "Remarkable coffee\nbegins with place.");
  const editorial = getManagedSection(cms.sections, "origin-editorial");
  const facts = getManagedSectionGroup(cms.sections, "/origin", "origin-facts");
  const next = getManagedSection(cms.sections, "origin-next");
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
        <section className="origin-facts">
          {facts.map((fact) => (
            <article key={fact.id}>
              <span>{getRecordText(fact, "number", "")}</span>
              <h3>{getRecordText(fact, "title", "")}</h3>
              <p>{getRecordText(fact, "body", "")}</p>
            </article>
          ))}
        </section>
      )}
      <PageContentSections sections={cms.sections} pageSlug="/origin" />
      {next && (
        <section className="next-page-band origin-next-page-band">
          <div className="next-page-band-content">
            <p>{getRecordText(next, "eyebrow", "")}</p>
            <a href={getInternalRecordHref(next, "linkUrl", "/journey")}>
              {getRecordText(next, "title", "")} <ArrowRight size={20} />
            </a>
          </div>
        </section>
      )}
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
