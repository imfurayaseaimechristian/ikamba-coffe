import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bean, Coffee, Droplets, Flame, PackageCheck, Sprout, Sun } from "lucide-react";
import "@/journey.css";

import {
  PageContentSections,
  RouteUnavailable,
  SiteHeader,
  SiteFooter,
} from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import heroImage from "@/assets/ikamba-hero.jpg";
import {
  getManagedSection,
  getManagedSectionGroup,
  getRecordLines,
  getRecordText,
} from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";
import { applySiteText, textData, tx } from "@/lib/site-text";
import { SiteClosing } from "@/components/SiteClosing";
import { CoffeeMedia, PACKAGING_FOREST } from "@/components/CoffeeMedia";

/* Roast levels Ikamba offers, lightest to darkest (see the coffee catalogue). */
const roastLevels = textData("journey.roastLevels", [
  { id: "light", label: "Light" },
  { id: "medium", label: "Medium" },
  { id: "medium-dark", label: "Medium-dark" },
  { id: "dark", label: "Dark" },
] as const);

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
  applySiteText(cms.settings);
  const page = cms.pages.find((item) => item.slug === "/journey");
  if (!page) return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;
  const titleLines = getRecordLines(
    page,
    "heroTitle",
    "From crop to final pack.\nOne connected standard.",
  );
  const heroImageUrl = getCmsImageUrl(page.data["heroImage"]) ?? "/images/photos/hands-harvesting.jpg";
  const steps = getManagedSectionGroup(cms.sections, "/journey", "journey-steps");
  const commitments = getManagedSectionGroup(cms.sections, "/journey", "journey-community");
  const precision = getManagedSection(cms.sections, "journey-precision");
  const stepIcons = { Sprout, Bean, Coffee, PackageCheck };
  const stepIconsBySlug: Record<string, typeof Bean> = {
    "journey-step-harvesting": Sprout,
    "journey-step-processing": Droplets,
    "journey-step-drying": Sun,
    "journey-step-roasting": Flame,
    "journey-step-packaging": PackageCheck,
  };
  return (
    <main className="site-page inner-page">
      <SiteHeader navigation={cms.navigation} />
      <section className="page-hero page-hero-image journey-hero">
        <img src={heroImageUrl} alt="Hands harvesting ripe coffee cherries from the branch" />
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
        <section className="journey-timeline" aria-label="Coffee journey, step by step">
          {steps.map((step, index) => {
            const Icon =
              stepIconsBySlug[step.slug] ??
              stepIcons[String(step.data["icon"]) as keyof typeof stepIcons] ??
              Bean;
            const stepImage =
              getCmsImageUrl(step.data["imageUrl"]) ??
              {
                "journey-step-harvesting": "/images/photos/hand-picking.jpg",
                "journey-step-processing": "/images/photos/cherries-soaking.jpg",
                "journey-step-drying": "/images/coffee/rwanda-drying-beds.jpg",
                "journey-step-roasting": "/images/coffee/coffee-roasting.jpg",
                "journey-step-packaging": PACKAGING_FOREST,
              }[step.slug] ??
              "/images/photos/hand-picking.jpg";
            return (
              <article key={step.id} style={{ animationDelay: `${index * 110}ms` }}>
                <figure className="journey-step-image">
                  <CoffeeMedia
                    src={stepImage}
                    alt={getRecordText(
                      step,
                      "imageAlt",
                      `${getRecordText(step, "title", "Coffee")} at origin`,
                    )}
                    loading="lazy"
                  />
                </figure>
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
          <figure className="journey-roastery-photo">
            <img
              src={getCmsImageUrl(precision.data["imageUrl"]) ?? "/images/ikamba/roaster-at-work.jpg"}
              alt={getRecordText(
                precision,
                "imageAlt",
                "An Ikamba roaster beside the drum roaster as a fresh batch cools",
              )}
              loading="lazy"
            />
          </figure>
          <div className="journey-roastery-copy">
            <p className="section-kicker">{getRecordText(precision, "eyebrow", "")}</p>
            <h2>{getRecordText(precision, "title", "")}</h2>
            <p>{getRecordText(precision, "body", "")}</p>
            <div className="journey-roast-scale">
              <h3>{tx("journey.ik03a1", "Roasted to four levels")}</h3>
              <ol>
                {roastLevels.map((level) => (
                  <li key={level.id}>
                    <span className={`journey-roast-swatch is-${level.id}`} aria-hidden="true" />
                    {level.label}
                  </li>
                ))}
              </ol>
              <p>
                {tx(
                  "journey.ik03a2",
                  "Small-batch roasting, from a bright light roast to a deep dark roast. Profiles are agreed with each partner.",
                )}
              </p>
            </div>
            <Link to="/coffee" className="text-link">
              {getRecordText(precision, "linkText", "See coffee formats")} <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      )}
      <PageContentSections sections={cms.sections} pageSlug="/journey" />
      {commitments.length > 0 && (
        <section className="journey-community-section" aria-labelledby="journey-community-title">
          <div className="journey-community-heading">
            <p className="section-kicker">{tx("journey.9d7dc4", "Commitment to farmers & communities")}</p>
            <h2 id="journey-community-title">{tx("journey.e47090", "Value should travel back to origin")}</h2>
            <p>
              {tx("journey.9702dc", "Ikamba works with coffee farmers and cooperatives in Western Province, connecting coffee production with market opportunities.")}</p>
          </div>
          <div className="journey-community-grid">
            {commitments.map((item) => (
              <article key={item.id}>
                <span>{getRecordText(item, "number", "")}</span>
                <h3>{getRecordText(item, "title", "")}</h3>
                <p>{getRecordText(item, "body", "")}</p>
              </article>
            ))}
          </div>
        </section>
      )}
      <SiteClosing page="journey" settings={cms.settings} />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
