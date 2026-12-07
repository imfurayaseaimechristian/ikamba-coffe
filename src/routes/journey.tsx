import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bean, Coffee, PackageCheck, Sprout } from "lucide-react";
import "@/journey.css";

import {
  PageContentSections,
  RouteUnavailable,
  SiteHeader,
  SiteFooter,
} from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import heroImage from "@/assets/ikamba-hero.jpg";
import roastImage from "@/assets/ikamba-roast.jpg";
import {
  getInternalRecordHref,
  getManagedSection,
  getManagedSectionGroup,
  getRecordLines,
  getRecordText,
} from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";

export const Route = createFileRoute("/journey")({
  loader: () => getPublicCmsData(),
  head: ({ loaderData }) => {
    const page = loaderData?.pages.find((item) => item.slug === "/journey");
    return {
      meta: [
        { title: getRecordText(page, "seoTitle", "Our Journey | Ikamba Coffee") },
        {
          name: "description",
          content: getRecordText(
            page,
            "seoDescription",
            "Follow Ikamba Coffee from Rwanda's coffee farms to the final pack.",
          ),
        },
      ],
    };
  },
  component: JourneyPage,
});

function JourneyPage() {
  const cms = Route.useLoaderData();
  const page = cms.pages.find((item) => item.slug === "/journey");
  if (!page) return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;
  const titleLines = getRecordLines(
    page,
    "heroTitle",
    "From crop to final pack.\nOne connected standard.",
  );
  const heroImageUrl = getCmsImageUrl(page.data["heroImage"]) ?? heroImage;
  const steps = getManagedSectionGroup(cms.sections, "/journey", "journey-steps");
  const precision = getManagedSection(cms.sections, "journey-precision");
  const next = getManagedSection(cms.sections, "journey-next");
  const stepIcons = { Sprout, Bean, Coffee, PackageCheck };
  return (
    <main className="site-page inner-page">
      <SiteHeader navigation={cms.navigation} />
      <section className="page-hero page-hero-image journey-hero">
        <img src={heroImageUrl} alt="Rwandan coffee producer presenting ripe coffee cherries" />
        <div className="page-hero-overlay" />
        <div>
          <p>{getRecordText(page, "eyebrow", "Our journey")}</p>
          <h1>
            {titleLines[0]}
            <br />
            <em>{titleLines.slice(1).join(" ")}</em>
          </h1>
        </div>
      </section>
      {steps.length > 0 && (
        <section className="journey-timeline">
          {steps.map((step) => {
            const Icon = stepIcons[String(step.data["icon"]) as keyof typeof stepIcons] ?? Bean;
            return (
              <article key={step.id}>
                <div className="timeline-marker">
                  <span>{getRecordText(step, "number", "")}</span>
                  <Icon size={22} />
                </div>
                <h2>{getRecordText(step, "title", "")}</h2>
                <p>{getRecordText(step, "body", "")}</p>
              </article>
            );
          })}
        </section>
      )}
      {precision && (
        <section className="split-feature journey-precision-feature">
          <img
            src={getCmsImageUrl(precision.data["imageUrl"]) ?? roastImage}
            alt={getRecordText(precision, "imageAlt", "Fresh coffee roasting")}
          />
          <div>
            <p className="section-kicker">{getRecordText(precision, "eyebrow", "")}</p>
            <h2>{getRecordText(precision, "title", "")}</h2>
            <p>{getRecordText(precision, "body", "")}</p>
            <Link to="/coffee" className="text-link">
              {getRecordText(precision, "linkText", "See coffee formats")} <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      )}
      <PageContentSections sections={cms.sections} pageSlug="/journey" />
      {next && (
        <section className="next-page-band journey-next-page-band">
          <div className="next-page-band-content">
            <p>{getRecordText(next, "eyebrow", "")}</p>
            <a href={getInternalRecordHref(next, "linkUrl", "/coffee")}>
              {getRecordText(next, "title", "")} <ArrowRight size={20} />
            </a>
          </div>
        </section>
      )}
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
