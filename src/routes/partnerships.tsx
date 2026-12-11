import { createFileRoute } from "@tanstack/react-router";
import { Coffee, Pause, Play, Store, Utensils } from "lucide-react";
import { useState } from "react";
import {
  PageContentSections,
  RouteUnavailable,
  SiteHeader,
  SiteFooter,
} from "@/components/SiteChrome";
import { PartnershipInquiry } from "@/components/PartnershipInquiry";
import { getCmsImageUrl } from "@/lib/cms-media";
import { getManagedSection, getRecordLines, getRecordText, type CmsRecord } from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";
import { applySiteText, textData, tx } from "@/lib/site-text";
import { SiteClosing } from "@/components/SiteClosing";

export const Route = createFileRoute("/partnerships")({
  loader: () => getPublicCmsData(),
  head: ({ loaderData }) => {
    const page = loaderData?.pages.find((item) => item.slug === "/partnerships");
    return {
      meta: [
        { title: getRecordText(page, "seoTitle", "Partnerships | Ikamba Coffee") },
        {
          name: "description",
          content: getRecordText(
            page,
            "seoDescription",
            "Work with Ikamba on Rwandan coffee supply and distribution.",
          ),
        },
      ],
    };
  },
  component: PartnershipsPage,
});

function PartnershipsPage() {
  const cms = Route.useLoaderData();
  applySiteText(cms.settings);
  const page = cms.pages.find((item) => item.slug === "/partnerships");
  if (!page) return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;
  const titleLines = getRecordLines(page, "heroTitle", "Build something\nremarkable together.");
  const heroImageUrl = getCmsImageUrl(page.data["heroImage"]) ?? "/images/photos/beans-and-grounds.jpg";
  const partners = cms.testimonials.filter((record) => record.data["type"] === "partner");
  const showcase = getManagedSection(cms.sections, "partnerships-showcase");
  const inquiry = getManagedSection(cms.sections, "partnerships-inquiry");
  const contactEmail = getRecordText(
    cms.settings ?? undefined,
    "contactEmail",
    "info@ikambacoffee.com",
  );
  const contactPhone = getRecordText(cms.settings ?? undefined, "contactPhone", "+250 794 982 978");
  const contactAddress = getRecordText(
    cms.settings ?? undefined,
    "address",
    "Kicukiro, Kigali City, Rwanda",
  );
  return (
    <main className="site-page inner-page">
      <SiteHeader navigation={cms.navigation} />
      <section className="page-hero page-hero-image partnership-hero">
        <img
          src={heroImageUrl}
          alt="Coffee beans, fresh grounds and a finished cup"
        />
        <div className="page-hero-overlay" />
        <div>
          <p>{getRecordText(page, "eyebrow", "Partnerships & supply")}</p>
          <h1>
            {titleLines[0]}
            <br />
            <em>{titleLines.slice(1).join(" ")}</em>
          </h1>
        </div>
      </section>
      <PageContentSections sections={cms.sections} pageSlug="/partnerships" />
      {showcase && (
        <section className="partners-showcase" aria-labelledby="partners-showcase-title">
          <div className="partners-showcase-heading">
            <p className="section-kicker">{getRecordText(showcase, "eyebrow", "")}</p>
            <h2 id="partners-showcase-title">{getRecordText(showcase, "title", "")}</h2>
            <p>{getRecordText(showcase, "body", "")}</p>
          </div>
          {partners.length > 0 ? (
            <div className="partners-marquee" aria-label="Ikamba Coffee partners">
              <div className="partners-marquee-track">
                <PartnerGroup partners={partners} />
                <PartnerGroup partners={partners} decorative />
              </div>
            </div>
          ) : (
            <PartnerConceptCarousel emptyMessage={getRecordText(showcase, "emptyMessage", "")} />
          )}
        </section>
      )}
      {inquiry && (
        <PartnershipInquiry
          contactEmail={contactEmail}
          contactPhone={contactPhone}
          contactAddress={contactAddress}
          content={{
            eyebrow: getRecordText(inquiry, "eyebrow", ""),
            title: getRecordText(inquiry, "title", ""),
            body: getRecordText(inquiry, "body", ""),
            formEyebrow: getRecordText(inquiry, "formEyebrow", ""),
            formTitle: getRecordText(inquiry, "formTitle", ""),
            formBody: getRecordText(inquiry, "formBody", ""),
          }}
        />
      )}
      <SiteClosing page="partnerships" settings={cms.settings} />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}

const partnerConcepts = textData("partnerships.partnerConcepts", [
  {
    name: "Highland Roast Co.",
    focus: "Specialty roaster · Illustrative",
    description: "A sample profile for a roaster looking to connect customers with Rwandan origin.",
    icon: Coffee,
  },
  {
    name: "Kivu Table Collective",
    focus: "Hospitality · Illustrative",
    description: "A sample profile for a hospitality partner exploring roasted coffee supply.",
    icon: Utensils,
  },
  {
    name: "Origin Market House",
    focus: "Retail · Illustrative",
    description: "A sample profile for a retailer considering coffee formats for its market.",
    icon: Store,
  },
]);

function PartnerConceptCarousel({ emptyMessage }: { emptyMessage: string }) {
  const [isPaused, setIsPaused] = useState(false);

  return (
    <div className={`partner-concept-carousel${isPaused ? " is-paused" : ""}`}>
      <p className="partner-concept-disclaimer">
        {tx("partnerships.814238", "Illustrative partner profiles only — these are placeholders, not current Ikamba partners.")}</p>
      <div
        className="partners-marquee partner-concept-marquee"
        role="region"
        aria-label="Illustrative partner profiles"
      >
        <div className="partners-marquee-track">
          <PartnerConceptGroup />
          <PartnerConceptGroup decorative />
        </div>
      </div>
      <div className="partner-concept-footer">
        <small>{emptyMessage}</small>
        <button
          type="button"
          className="partner-concept-toggle"
          onClick={() => setIsPaused((paused) => !paused)}
          aria-label={
            isPaused ? "Resume partner profile movement" : "Pause partner profile movement"
          }
          aria-pressed={isPaused}
        >
          {isPaused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>
    </div>
  );
}

function PartnerConceptGroup({ decorative = false }: { decorative?: boolean }) {
  return (
    <div className="partners-marquee-group partner-concept-group" aria-hidden={decorative}>
      {partnerConcepts.map((concept) => {
        const Icon = concept.icon;
        return (
          <article className="partner-concept-card" key={concept.name}>
            <span className="partner-concept-mark" aria-hidden="true">
              <Icon size={25} strokeWidth={1.7} />
            </span>
            <div className="partner-concept-copy">
              <span>{concept.focus}</span>
              <h3>{concept.name}</h3>
              <p>{concept.description}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function PartnerGroup({
  partners,
  decorative = false,
}: {
  partners: CmsRecord[];
  decorative?: boolean;
}) {
  return (
    <div className="partners-marquee-group" aria-hidden={decorative}>
      {partners.map((partner) => {
        const name = getRecordText(
          partner,
          "name",
          getRecordText(partner, "organization", "Ikamba partner"),
        );
        const logoUrl = getCmsImageUrl(partner.data["logoUrl"]);
        const websiteUrl = partner.data["websiteUrl"];
        const safeWebsiteUrl =
          typeof websiteUrl === "string" && /^https:\/\//i.test(websiteUrl.trim())
            ? websiteUrl.trim()
            : "";
        const content = logoUrl ? (
          <img src={logoUrl} alt={decorative ? "" : `${name} logo`} loading="lazy" />
        ) : (
          <span>{name}</span>
        );
        return safeWebsiteUrl && !decorative ? (
          <a
            className="partners-marquee-card"
            href={safeWebsiteUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={decorative ? undefined : `Visit ${name} website`}
            key={partner.id}
          >
            {content}
          </a>
        ) : (
          <div className="partners-marquee-card" key={partner.id}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
