import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bean, Coffee, PackageCheck, Sprout } from "lucide-react";
import {
  PageContentSections,
  RouteUnavailable,
  SiteHeader,
  SiteFooter,
} from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import heroImage from "@/assets/ikamba-hero.jpg";
import roastImage from "@/assets/ikamba-roast.jpg";
import { getRecordLines, getRecordText } from "@/lib/cms-types";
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
  const steps = [
    {
      n: "01",
      icon: Sprout,
      title: "Harvesting",
      text: "Coffee begins at origin. Harvest timing and methods vary by farm and lot.",
    },
    {
      n: "02",
      icon: Bean,
      title: "Processing",
      text: "After harvest, coffee is processed to prepare the bean for drying. Ask Ikamba about current lot methods.",
    },
    {
      n: "03",
      icon: Bean,
      title: "Drying & quality",
      text: "Drying and quality checks are important steps between harvest and the finished coffee.",
    },
    {
      n: "04",
      icon: Coffee,
      title: "Roasting",
      text: "Roasting prepares coffee for its finished format. Profiles and availability are confirmed with Ikamba.",
    },
    {
      n: "05",
      icon: PackageCheck,
      title: "Packaging & delivery",
      text: "Coffee is prepared for its intended market. Contact Ikamba for current formats and supply options.",
    },
  ];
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
      <section className="journey-timeline">
        {steps.map(({ n, icon: Icon, title, text }) => (
          <article key={n}>
            <div className="timeline-marker">
              <span>{n}</span>
              <Icon size={22} />
            </div>
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </section>
      <section className="split-feature">
        <img src={roastImage} alt="Fresh coffee roasting" />
        <div>
          <p className="section-kicker">Precision with purpose</p>
          <h2>Every decision protects the character of the bean.</h2>
          <p>
            Our process connects production disciplines so quality is not lost between the farm and
            the final cup.
          </p>
          <Link to="/coffee" className="text-link">
            See coffee formats <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <PageContentSections sections={cms.sections} pageSlug="/journey" />
      <section className="next-page-band">
        <p>Ready for every destination</p>
        <Link to="/coffee">
          Explore our coffee <ArrowRight size={20} />
        </Link>
      </section>
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
