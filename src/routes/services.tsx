import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Flame, Globe, Megaphone, PackageCheck, Sprout, Truck } from "lucide-react";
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
import { applySiteText, tx } from "@/lib/site-text";
import { SiteClosing } from "@/components/SiteClosing";

const serviceIcons = [Sprout, Flame, PackageCheck, Megaphone, Truck, Globe] as const;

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
  applySiteText(cms.settings);
  const page = cms.pages.find((item) => item.slug === "/services");
  if (!page) return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;
  const titleLines = getRecordLines(
    page,
    "heroTitle",
    "Coffee services,\nshaped around your market.",
  );
  const heroImage =
    getCmsImageUrl(page.data["heroImage"]) ?? "/images/photos/roaster-drum.jpg";
  const markets = [
    tx("services.e15b93", "Hotels & restaurants"),
    tx("services.bb4c6a", "Corporate offices"),
    tx("services.db008d", "Retail & supermarkets"),
    tx("services.63445d", "Embassies & institutions"),
    tx("services.424752", "Coffee traders & roasters"),
    tx("services.c96b51", "International distributors"),
    tx("services.985347", "Individual consumers"),
    tx("services.734b25", "Online channels"),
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
          <p className="section-kicker">{tx("services.f1e69e", "OUR SERVICES & MARKET FOCUS")}</p>
          <h2>{tx("services.6c5c66", "One origin, different ways to bring it to market")}</h2>
        </div>
        <p>
          {tx("services.16093d", "Ikamba works with roasters, wholesale buyers, distributors, retail and hospitality partners. Product specifications and availability are confirmed directly for each conversation.")}</p>
      </section>

      <details className="services-dropdown">
        <summary>
          {tx("services.06d7a4", "Explore our services ")}<ArrowRight size={16} aria-hidden="true" />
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
                {tx("services.96ac3d", "Explore service ")}<ArrowRight size={16} aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </section>

      <CoffeeTypes id="services-coffee-types" />

      <section className="services-markets" aria-labelledby="services-markets-title">
        <div>
          <p className="section-kicker">{tx("services.318c47", "TARGET MARKETS")}</p>
          <h2 id="services-markets-title">{tx("services.75de30", "Coffee for many kinds of partners")}</h2>
        </div>
        <ul>
          {markets.map((market) => (
            <li key={market}>{market}</li>
          ))}
        </ul>
      </section>

      <PageContentSections sections={cms.sections} pageSlug="/services" />
      <SiteClosing page="services" settings={cms.settings} />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
