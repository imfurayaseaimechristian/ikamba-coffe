import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bean, Coffee, PackageCheck, Sprout } from "lucide-react";
import {
  PageContentSections,
  RouteUnavailable,
  SiteFooter,
  SiteHeader,
} from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import { CoffeeTypes } from "@/components/CoffeeTypes";
import { serviceLinks } from "@/lib/coffee-catalog";
import { getRecordLines, getRecordText } from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";
import packageImage from "@/assets/ikamba-package.jpg";

const serviceIcons = [Sprout, Coffee, Bean, PackageCheck, Coffee, ArrowRight] as const;

export const Route = createFileRoute("/services")({
  loader: () => getPublicCmsData(),
  head: ({ loaderData }) => {
    const page = loaderData?.pages.find((item) => item.slug === "/services");
    return {
      meta: [
        { title: getRecordText(page, "seoTitle", "Services | Ikamba Coffee") },
        {
          name: "description",
          content: getRecordText(
            page,
            "seoDescription",
            "Explore Ikamba Coffee formats and market services from Rwanda.",
          ),
        },
      ],
    };
  },
  component: ServicesPage,
});

function ServicesPage() {
  const cms = Route.useLoaderData();
  const page = cms.pages.find((item) => item.slug === "/services");
  if (!page) return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;
  const titleLines = getRecordLines(
    page,
    "heroTitle",
    "Coffee services,\nshaped around your market.",
  );
  const heroImage =
    getCmsImageUrl(page.data["heroImage"]) ?? "/images/coffee/coffee-cherry-sorting.jpg";
  const markets = [
    "Hotels & restaurants",
    "Corporate offices",
    "Retail & supermarkets",
    "Embassies & institutions",
    "Coffee traders & roasters",
    "International distributors",
    "Individual consumers",
    "Online channels",
  ];

  return (
    <main className="site-page inner-page services-page">
      <SiteHeader navigation={cms.navigation} />
      <section className="page-hero page-hero-image services-hero">
        <img src={heroImage} alt="Coffee cherries being sorted after harvest" />
        <div className="page-hero-overlay" />
        <div>
          <p>{getRecordText(page, "eyebrow", "Services & market focus")}</p>
          <h1>
            {titleLines[0]}
            {titleLines.length > 1 && (
              <>
                <br />
                <em>{titleLines.slice(1).join(" ")}</em>
              </>
            )}
          </h1>
          <span>{getRecordText(page, "heroIntro", "")}</span>
        </div>
      </section>

      <section className="services-intro">
        <div>
          <p className="section-kicker">OUR SERVICES & MARKET FOCUS</p>
          <h2>One origin. Different ways to bring it to market.</h2>
        </div>
        <p>
          Ikamba works with roasters, wholesale buyers, distributors, retail and hospitality
          partners. Product specifications and availability are confirmed directly for each
          conversation.
        </p>
      </section>

      <details className="services-dropdown">
        <summary>
          Explore our services <ArrowRight size={16} aria-hidden="true" />
        </summary>
        <nav aria-label="Jump to a service">
          {serviceLinks.map((service) => (
            <Link key={service.slug} to="/$" params={{ _splat: `services/${service.slug}` }}>
              {service.title}
            </Link>
          ))}
        </nav>
      </details>

      <section className="services-grid" aria-label="Ikamba coffee services">
        {serviceLinks.map((service, index) => {
          const Icon = serviceIcons[index] ?? ArrowRight;
          return (
            <Link
              to="/$"
              params={{ _splat: `services/${service.slug}` }}
              key={service.slug}
              className="services-card"
              aria-label={`Learn about ${service.title}`}
            >
              <span className="services-card-number">{String(index + 1).padStart(2, "0")}</span>
              <Icon size={28} aria-hidden="true" />
              <h2>{service.title}</h2>
              <p>{service.description}</p>
              <span className="services-card-action">
                Explore service <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </section>

      <CoffeeTypes id="services-coffee-types" />

      <section className="services-markets" aria-labelledby="services-markets-title">
        <div>
          <p className="section-kicker">TARGET MARKETS</p>
          <h2 id="services-markets-title">Coffee for many kinds of partners.</h2>
        </div>
        <ul>
          {markets.map((market) => (
            <li key={market}>{market}</li>
          ))}
        </ul>
      </section>

      <section className="services-market">
        <img src={packageImage} alt="Ikamba coffee packaging prepared for market" loading="lazy" />
        <div>
          <p className="section-kicker">A PARTNERSHIP THAT STARTS WITH LISTENING</p>
          <h2>Let’s find the right format for your next step.</h2>
          <p>
            Tell us about your market, the coffee format you are considering and the details you
            would like to confirm. The team can help you explore a practical way forward.
          </p>
          <Link to="/partner-with-us" className="button-primary-new">
            Start a conversation <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <PageContentSections sections={cms.sections} pageSlug="/services" />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
