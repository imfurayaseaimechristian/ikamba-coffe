import { createFileRoute } from "@tanstack/react-router";
import { PartnershipInquiry } from "@/components/PartnershipInquiry";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getPublicCmsData } from "@/lib/cms-server";
import { getRecordText } from "@/lib/cms-types";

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
  const contactEmail = getRecordText(
    cms.settings ?? undefined,
    "contactEmail",
    "info@ikambacoffee.com",
  );

  return (
    <main className="site-page inner-page partner-with-us-page">
      <SiteHeader navigation={cms.navigation} />
      <section className="partner-with-us-heading">
        <p className="section-kicker">Partner with Ikamba</p>
        <h1>Let's start a conversation.</h1>
      </section>
      <PartnershipInquiry contactEmail={contactEmail} compact />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
