import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import {
  PageContentSections,
  RouteUnavailable,
  SiteHeader,
  SiteFooter,
} from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import farmImage from "@/assets/ikamba-farm.jpg";
import { getRecordLines, getRecordText } from "@/lib/cms-types";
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
      <section className="editorial-section">
        <div>
          <p className="section-kicker">Rooted in Rwanda</p>
          <h2>A landscape made for layered flavour.</h2>
        </div>
        <div className="editorial-copy">
          <p>
            {getRecordText(
              page,
              "heroIntro",
              "Rwanda is the starting point for Ikamba Coffee. Every harvest carries a connection to the landscape and the people behind it.",
            )}
          </p>
          <p>
            The details of each growing area and coffee lot matter. Contact Ikamba for verified
            information about current origins and availability.
          </p>
        </div>
      </section>
      <section className="origin-facts">
        {[
          ["01", "Landscape", "Coffee begins in Rwanda."],
          ["02", "Origin", "Place is part of every coffee's story."],
          ["03", "Harvest", "Each season brings its own work."],
          ["04", "Craft", "Care continues beyond the farm."],
        ].map(([n, t, c]) => (
          <article key={n}>
            <span>{n}</span>
            <h3>{t}</h3>
            <p>{c}</p>
          </article>
        ))}
      </section>
      <PageContentSections sections={cms.sections} pageSlug="/origin" />
      <section className="next-page-band">
        <p>Continue the journey</p>
        <Link to="/journey">
          From crop to craft <ArrowRight size={20} />
        </Link>
      </section>
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
