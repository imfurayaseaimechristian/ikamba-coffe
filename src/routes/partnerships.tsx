import { createFileRoute } from "@tanstack/react-router";
import {
  PageContentSections,
  RouteUnavailable,
  SiteHeader,
  SiteFooter,
} from "@/components/SiteChrome";
import { PartnershipInquiry } from "@/components/PartnershipInquiry";
import { getCmsImageUrl } from "@/lib/cms-media";
import packageImage from "@/assets/ikamba-package.jpg";
import { getManagedSection, getRecordLines, getRecordText, type CmsRecord } from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";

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
  const page = cms.pages.find((item) => item.slug === "/partnerships");
  if (!page) return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;
  const titleLines = getRecordLines(page, "heroTitle", "Build something\nremarkable together.");
  const heroImageUrl = getCmsImageUrl(page.data["heroImage"]) ?? packageImage;
  const partners = cms.testimonials.filter((record) => record.data["type"] === "partner");
  const showcase = getManagedSection(cms.sections, "partnerships-showcase");
  const inquiry = getManagedSection(cms.sections, "partnerships-inquiry");
  const contactEmail = getRecordText(
    cms.settings ?? undefined,
    "contactEmail",
    "info@ikambacoffee.com",
  );
  return (
    <main className="site-page inner-page">
      <SiteHeader navigation={cms.navigation} />
      <section className="page-hero page-hero-image partnership-hero">
        <img
          src={heroImageUrl}
          alt="Ikamba coffee packs prepared for wholesale and retail partners"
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
            <p className="partners-empty">{getRecordText(showcase, "emptyMessage", "")}</p>
          )}
        </section>
      )}
      {inquiry && (
        <PartnershipInquiry
          contactEmail={contactEmail}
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
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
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
