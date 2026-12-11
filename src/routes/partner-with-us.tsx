import { createFileRoute } from "@tanstack/react-router";
import { PartnershipInquiry } from "@/components/PartnershipInquiry";
import { PageContentSections, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getPublicCmsData } from "@/lib/cms-server";
import { getManagedSection, getRecordText } from "@/lib/cms-types";
import { applySiteText } from "@/lib/site-text";
import { SiteClosing } from "@/components/SiteClosing";

export const Route = createFileRoute("/partner-with-us")({
  loader: () => getPublicCmsData(),
  head: ({ loaderData }) => ({
    meta: [
      { title: "Partner with Us | Ikamba Coffee" },
      {
        name: "description",
        content: getRecordText(
          loaderData?.settings ?? undefined,
          "contactDescription",
          "Get in touch with the Ikamba Coffee team.",
        ),
      },
    ],
  }),
  component: PartnerWithUsPage,
});

function PartnerWithUsPage() {
  const cms = Route.useLoaderData();
  applySiteText(cms.settings);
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
  const heading = getManagedSection(cms.sections, "partner-with-us-heading");
  const inquiry = getManagedSection(cms.sections, "partner-with-us-inquiry");

  return (
    <main className="site-page inner-page partner-with-us-page">
      <SiteHeader navigation={cms.navigation} />
      {heading && (
        <section className="partner-with-us-heading">
          <p className="section-kicker">{getRecordText(heading, "eyebrow", "")}</p>
          <h1>{getRecordText(heading, "title", "")}</h1>
        </section>
      )}
      {inquiry && (
        <PartnershipInquiry
          contactEmail={contactEmail}
          contactPhone={contactPhone}
          contactAddress={contactAddress}
          compact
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
      <PageContentSections sections={cms.sections} pageSlug="/partner-with-us" />
      <SiteClosing page="partnerWithUs" settings={cms.settings} />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
