import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect } from "react";
import {
  PageContentSections,
  RouteUnavailable,
  SiteFooter,
  SiteHeader,
} from "@/components/SiteChrome";
import { CmsBodyContent } from "@/components/CmsBodyContent";
import { getCmsImageUrl } from "@/lib/cms-media";
import { getRecordLines, getRecordText } from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";
import { serviceLinks } from "@/lib/coffee-catalog";
import farmImage from "@/assets/ikamba-farm.jpg";
import heroImage from "@/assets/ikamba-hero.jpg";
import packageImage from "@/assets/ikamba-package.jpg";
import roastImage from "@/assets/ikamba-roast.jpg";

export const Route = createFileRoute("/$")({
  loader: () => getPublicCmsData(),
  head: ({ loaderData, params }) => {
    const splat = (params._splat ?? "").replace(/^\/+|\/+$/g, "");
    const path = `/${splat}`;
    const product = loaderData?.products.find((record) => record.slug === splat);
    const page = loaderData?.pages.find(
      (record) => `/${record.slug.replace(/^\/+|\/+$/g, "")}` === path,
    );
    const article = splat.startsWith("journal/")
      ? loaderData?.articles.find((record) => record.slug === splat.slice("journal/".length))
      : undefined;
    const service = splat.startsWith("services/")
      ? serviceLinks.find((record) => record.slug === splat.slice("services/".length))
      : undefined;
    const entry = product ?? page ?? article;
    const title =
      service?.title ??
      getRecordText(
        entry,
        "seoTitle",
        getRecordText(entry, "title", getRecordText(entry, "name", "Ikamba Coffee")),
      );
    const description = getRecordText(
      entry,
      "seoDescription",
      getRecordText(entry, "description", getRecordText(entry, "excerpt", "")),
    );
    const serviceDescription = service?.intro ?? description;
    return {
      meta: [
        { title: title === "Ikamba Coffee" ? title : `${title} | Ikamba Coffee` },
        ...(serviceDescription ? [{ name: "description", content: serviceDescription }] : []),
      ],
    };
  },
  component: CmsPage,
});

function CmsPage() {
  const cms = Route.useLoaderData();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const page = cms.pages.find((record) => `/${record.slug.replace(/^\/+|\/+$/g, "")}` === pathname);
  const service = pathname.startsWith("/services/")
    ? serviceLinks.find((record) => pathname === `/services/${record.slug}`)
    : undefined;
  const product = pathname.startsWith("/coffee/")
    ? cms.products.find(
        (record) =>
          pathname === `/coffee/${record.slug}` ||
          pathname === `/coffee/${encodeURIComponent(record.slug)}`,
      )
    : undefined;
  const articleSlug = pathname.startsWith("/journal/") ? pathname.slice("/journal/".length) : "";
  const article = cms.articles.find((record) => record.slug === articleSlug);
  const entry = page ?? article ?? product;
  useEffect(() => {
    if (service) {
      document.title = `${service.title} | Ikamba Coffee`;
      return;
    }
    if (!entry) return;
    const title = getRecordText(
      entry,
      "seoTitle",
      getRecordText(entry, "title", getRecordText(entry, "name", "Ikamba Coffee")),
    );
    document.title = title === "Ikamba Coffee" ? title : `${title} | Ikamba Coffee`;
  }, [entry, service]);
  if (!entry && !service) {
    return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;
  }
  if (product) {
    const category = getRecordText(product, "category", "Ikamba coffee");
    const productName = getRecordText(product, "name", product.slug);
    const fallbackImage = /green|origin/i.test(category)
      ? farmImage
      : /retail|pack/i.test(category)
        ? packageImage
        : /ground/i.test(category)
          ? heroImage
          : roastImage;
    const productImage = getCmsImageUrl(product.data["imageUrl"]) ?? fallbackImage;
    const imagePosition = /green|origin/i.test(category)
      ? "25% center"
      : /retail|pack/i.test(category)
        ? "center 42%"
        : /ground/i.test(category)
          ? "center 68%"
          : "center";
    const storyFallback =
      "Contact the Ikamba team for current origin, processing and product information.";
    const detailsFallback =
      "Availability and specifications can change. Please enquire for current details.";
    return (
      <main className="site-page inner-page">
        <SiteHeader navigation={cms.navigation} />
        <section className="coffee-detail-hero">
          <div className="coffee-detail-photo">
            <img
              src={productImage}
              alt={`${productName} from Ikamba Coffee`}
              style={{ objectPosition: imagePosition }}
            />
            <span>{category}</span>
          </div>
          <div className="coffee-detail-heading">
            <a className="coffee-back-link" href="/coffee">
              <ArrowLeft size={15} /> All coffee
            </a>
            <p className="section-kicker">IKAMBA COFFEE · {category}</p>
            <h1>{productName}</h1>
            <p className="coffee-detail-intro">
              {getRecordText(product, "description", "A considered coffee from Ikamba.")}
            </p>
            <span className="coffee-detail-format">
              {getRecordText(product, "format", "Made with care at origin")}
            </span>
            <a href="/partnerships" className="button-primary-new">
              Enquire about this coffee <ArrowRight size={17} />
            </a>
          </div>
        </section>
        <section className="coffee-detail-story">
          <div>
            <span className="section-kicker">THE IKAMBA APPROACH</span>
            <h2>
              Rooted in origin.
              <br />
              Made to be shared.
            </h2>
          </div>
          <div>
            <p>{getRecordText(product, "story", storyFallback)}</p>
            <p className="coffee-detail-note">
              {getRecordText(product, "details", detailsFallback)}
            </p>
            <a href="/partnerships" className="coffee-detail-text-link">
              Start a conversation <ArrowRight size={16} />
            </a>
          </div>
        </section>
        <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
      </main>
    );
  }
  if (service) {
    const serviceImages = {
      "coffee-sourcing": farmImage,
      "roasting-grinding": roastImage,
      "packaging-branding": packageImage,
      "marketing-promotion": heroImage,
      "wholesale-supply": packageImage,
      "export-support": farmImage,
    };
    const serviceIndex = serviceLinks.findIndex((item) => item.slug === service.slug) + 1;
    return (
      <main className="site-page inner-page service-detail-page">
        <SiteHeader navigation={cms.navigation} />
        <section className="service-detail-hero">
          <div className="service-detail-hero-copy">
            <p className="section-kicker">
              IKAMBA SERVICES · {String(serviceIndex).padStart(2, "0")}
            </p>
            <h1>{service.title}</h1>
            <p className="service-detail-lead">{service.intro}</p>
            <Link to="/partner-with-us" className="button-primary-new">
              Discuss this service <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <figure className="service-detail-visual">
            <img
              src={serviceImages[service.slug]}
              alt="Rwandan coffee prepared with care at origin"
            />
            <figcaption>From Rwanda, with care</figcaption>
          </figure>
        </section>
        <section className="service-detail-overview">
          <div>
            <p className="section-kicker">A considered approach</p>
            <h2>{service.overviewTitle}</h2>
          </div>
          <div className="service-detail-overview-copy">
            {service.overview
              .split(/\n{2,}/)
              .filter(Boolean)
              .map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
          </div>
        </section>
        <section className="service-detail-inclusions">
          <div className="service-detail-section-heading">
              <p className="section-kicker">SERVICE DETAILS</p>
              <h2>What we can explore together.</h2>
          </div>
          <div className="service-detail-highlights">
              {service.highlights.map((highlight, index) => (
                <article key={highlight.title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <h3>{highlight.title}</h3>
                  <p>{highlight.body}</p>
                </article>
              ))}
          </div>
        </section>
        <section className="service-detail-approach">
          <div className="service-detail-section-heading">
            <p className="section-kicker">How we work together</p>
            <h2>Clear steps, shaped around your needs.</h2>
          </div>
          <div className="service-detail-steps">
            {service.approach.map((step, index) => (
              <article key={step.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="service-detail-audience">
          <div>
            <p className="section-kicker">Who this can support</p>
            <h2>A good fit for your next step.</h2>
            <p>{service.audience}</p>
          </div>
          <ul>
            {service.focusAreas.map((area) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
        </section>
        <section className="service-detail-cta">
          <div>
            <p className="section-kicker">Start with a conversation</p>
            <h2>Let’s explore what fits your market.</h2>
            <p>
              Share your requirements with Ikamba. Current availability, specifications and timing
              can be confirmed directly for your enquiry.
            </p>
          </div>
          <Link to="/partner-with-us" className="button-primary-new">
            Contact Ikamba <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>
        <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
      </main>
    );
  }
  const title = getRecordText(
    entry,
    "heroTitle",
    getRecordText(entry, "title", getRecordText(entry, "name", "Ikamba Coffee")),
  );
  const titleLines = getRecordLines(entry, "heroTitle", title);
  const image = getCmsImageUrl(entry.data["heroImage"]) ?? getCmsImageUrl(entry.data["imageUrl"]);
  const savedBody = entry.data["body"];
  const body = Array.isArray(savedBody)
    ? savedBody
    : getRecordText(
        entry,
        "body",
        getRecordText(entry, "heroIntro", getRecordText(entry, "description", "")),
      );
  return (
    <main className="site-page inner-page">
      <SiteHeader navigation={cms.navigation} />
      <section className={`page-hero ${image ? "page-hero-image" : "page-hero-light"}`}>
        {image && (
          <>
            <img src={image} alt="" />
            <div className="page-hero-overlay" />
          </>
        )}
        <div>
          <p>{getRecordText(entry, "eyebrow", article ? "Ikamba journal" : "Ikamba Coffee")}</p>
          <h1>
            {titleLines[0]}
            {titleLines.length > 1 && (
              <>
                <br />
                <em>{titleLines.slice(1).join(" ")}</em>
              </>
            )}
          </h1>
          {getRecordText(entry, "heroIntro", getRecordText(entry, "excerpt", "")) && (
            <p>{getRecordText(entry, "heroIntro", getRecordText(entry, "excerpt", ""))}</p>
          )}
        </div>
      </section>
      <article className="cms-public-article">
        <CmsBodyContent value={body} variant={article ? "article" : "section"} />
      </article>
      <PageContentSections sections={cms.sections} pageSlug={pathname} />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
