import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Leaf, PackageCheck, Sprout } from "lucide-react";

import {
  PageContentSections,
  RouteUnavailable,
  SiteFooter,
  SiteHeader,
} from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import { BotanicalMark } from "@/components/BotanicalMark";
import { getRecordLines, getRecordText } from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";
import heroImage from "@/assets/ikamba-hero.jpg";
import farmImage from "@/assets/ikamba-farm.jpg";
import roastImage from "@/assets/ikamba-roast.jpg";
import packageImage from "@/assets/ikamba-package.jpg";

export const Route = createFileRoute("/")({
  loader: () => getPublicCmsData(),
  head: ({ loaderData }) => {
    const page = loaderData?.pages.find((item) => item.slug === "/");
    return {
      meta: [
        {
          title: getRecordText(
            page,
            "seoTitle",
            "Ikamba Coffee | Rwandan Coffee, From Farm to Final Pack",
          ),
        },
        {
          name: "description",
          content: getRecordText(
            page,
            "seoDescription",
            "Ikamba Coffee grows, processes, roasts and packages exceptional Rwandan coffee.",
          ),
        },
      ],
    };
  },
  component: HomePage,
});

function HomePage() {
  const cms = Route.useLoaderData();
  const homePage = cms.pages.find((page) => page.slug === "/");
  if (!homePage) {
    return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;
  }
  const heroImageUrl = getCmsImageUrl(homePage.data["heroImage"]) ?? heroImage;
  const titleLines = getRecordLines(
    homePage,
    "heroTitle",
    "Rooted in Rwanda.\nMade for the world.",
  );
  return (
    <main className="site-page">
      <SiteHeader navigation={cms.navigation} />

      <section className="home-hero">
        <img src={heroImageUrl} alt="Rwandan coffee landscape" />
        <div className="home-hero-shade" />
        <BotanicalMark className="hero-botanical-mark" />
        <div className="home-hero-content">
          <p className="hero-kicker-new">
            <span /> {getRecordText(homePage, "eyebrow", "Coffee of Rwanda · Grown with purpose")}
          </p>
          <h1>
            {titleLines[0]}
            {titleLines[1] && (
              <>
                <br />
                <em>{titleLines.slice(1).join(" ")}</em>
              </>
            )}
          </h1>
          <p className="home-hero-copy">
            {getRecordText(
              homePage,
              "heroIntro",
              "A connected coffee journey — from fertile hillsides to careful processing, precision roasting and a final pack made ready for every market.",
            )}
          </p>
          <div className="hero-actions">
            <Link to="/coffee" className="button-primary-new">
              Explore our coffee <ArrowRight size={18} />
            </Link>
            <Link to="/journey" className="button-ghost-new">
              Discover our journey
            </Link>
          </div>
        </div>
        <div className="hero-key-points" aria-label="Ikamba Coffee at a glance">
          <span>Rwandan origin</span>
          <span>Care at every stage</span>
          <span>Formats for every market</span>
        </div>
      </section>

      <section className="overview-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">The whole picture</p>
            <h2>
              One origin.
              <br />
              Every detail matters.
            </h2>
          </div>
          <p>
            Ikamba brings cultivation, processing, roasting and packaging together — protecting
            quality while creating lasting value from origin.
          </p>
        </div>
        <div className="overview-grid">
          <Link to="/origin" className="overview-card overview-card-image">
            <img src={farmImage} alt="Coffee growing in Rwanda" />
            <div>
              <span>01 / Origin</span>
              <h3>Grown in Rwanda</h3>
              <p>Elevation, rich soil and exceptional care shape the harvest.</p>
            </div>
          </Link>
          <Link to="/journey" className="overview-card overview-card-dark">
            <span>02 / Journey</span>
            <Sprout size={36} />
            <h3>From crop to craft</h3>
            <p>Every stage is connected, traceable and treated with intention.</p>
            <ArrowRight className="card-arrow" size={22} />
          </Link>
          <Link to="/coffee" className="overview-card overview-card-light">
            <span>03 / Coffee</span>
            <PackageCheck size={36} />
            <h3>Ready for market</h3>
            <p>Green, roasted, ground and retail-ready formats for every need.</p>
            <ArrowRight className="card-arrow" size={22} />
          </Link>
        </div>
      </section>

      <section className="process-feature">
        <div className="process-image">
          <img src={roastImage} alt="Coffee roasting craft" />
          <span>Precision roasting</span>
        </div>
        <div className="process-copy">
          <p className="section-kicker">From crop to craft</p>
          <h2>Care continues beyond the harvest.</h2>
          <p>
            Thoughtful processing, attentive roasting and protective packaging keep the character of
            each season present in every cup.
          </p>
          <div className="process-points">
            <div>
              <Leaf size={18} />
              <span>Quality shaped at origin</span>
            </div>
            <div>
              <Leaf size={18} />
              <span>Consistent, careful roasting</span>
            </div>
            <div>
              <Leaf size={18} />
              <span>Freshness-focused packing</span>
            </div>
          </div>
          <Link to="/journey" className="text-link">
            Explore our process <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section className="market-section">
        <div className="market-copy">
          <p className="section-kicker">Built for every destination</p>
          <h2>
            Coffee for
            <br />
            what comes next.
          </h2>
        </div>
        <div className="market-products">
          {cms.products.length ? (
            cms.products.map((product, index) => (
              <Link to="/coffee" className="market-product" key={product.id}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{getRecordText(product, "name", product.slug)}</h3>
                  <p>
                    {getRecordText(product, "format", getRecordText(product, "description", ""))}
                  </p>
                </div>
                <ArrowRight size={20} />
              </Link>
            ))
          ) : (
            <div className="market-products-empty">
              <p>Current product details are being updated.</p>
              <Link to="/partner-with-us" className="text-link">
                Ask about availability <ArrowRight size={17} />
              </Link>
            </div>
          )}
        </div>
        <img src={packageImage} alt="Ikamba coffee packaging" className="market-image" />
      </section>

      {cms.articles.length > 0 && (
        <section className="home-stories-section">
          <div className="section-heading">
            <div>
              <p className="section-kicker">From the Ikamba journal</p>
              <h2>Stories from origin.</h2>
            </div>
            <p>Notes, news and perspectives from across our coffee journey.</p>
          </div>
          <div className="home-stories-grid">
            {cms.articles.slice(0, 3).map((article) => (
              <a
                key={article.id}
                href={`/journal/${encodeURIComponent(article.slug)}`}
                className="home-story-card"
              >
                <span>Ikamba Journal</span>
                <h3>{getRecordText(article, "title", article.slug)}</h3>
                <p>{getRecordText(article, "excerpt", "")}</p>
                <strong>
                  Read story <ArrowRight size={16} />
                </strong>
              </a>
            ))}
          </div>
        </section>
      )}

      {cms.testimonials.length > 0 && (
        <section className="home-testimonials-section">
          <p className="section-kicker">In good company</p>
          <div className="home-testimonials-grid">
            {cms.testimonials.slice(0, 3).map((item) => (
              <figure key={item.id}>
                <blockquote>“{getRecordText(item, "quote", "")}”</blockquote>
                <figcaption>
                  {getRecordText(item, "name", "")}
                  <small>{getRecordText(item, "organization", "")}</small>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <PageContentSections sections={cms.sections} pageSlug="/" />

      <section className="partnership-banner">
        <div>
          <p className="section-kicker">Partnerships & supply</p>
          <h2>Bring Rwandan coffee closer.</h2>
        </div>
        <div>
          <p>Work with Ikamba across supply, distribution, retail and long-term partnerships.</p>
          <Link to="/partnerships" className="button-light-new">
            Start a conversation <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
