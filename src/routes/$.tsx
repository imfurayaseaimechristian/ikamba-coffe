import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, type CSSProperties } from "react";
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
import { getCoffeeCategoryForProduct, serviceLinks } from "@/lib/coffee-catalog";
import { coffeeStyleGroups, type CoffeeStyleGroup } from "@/lib/coffee-types";
import heroImage from "@/assets/ikamba-hero.jpg";
import { CoffeeMedia, PACKAGING_FOREST, PACKAGING_GOLD } from "@/components/CoffeeMedia";
import roastImage from "@/assets/ikamba-roast.jpg";
import { applySiteText, tx } from "@/lib/site-text";
import { SiteClosing } from "@/components/SiteClosing";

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
  applySiteText(cms.settings);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const page = cms.pages.find((record) => `/${record.slug.replace(/^\/+|\/+$/g, "")}` === pathname);
  const service = pathname.startsWith("/services/")
    ? serviceLinks.find((record) => pathname === `/services/${record.slug}`)
    : undefined;
  const typeSlug = pathname.startsWith("/coffee/types/")
    ? pathname.slice("/coffee/types/".length).replace(/\/+$/, "")
    : "";
  const product = pathname.startsWith("/coffee/")
    ? cms.products.find((record) =>
        typeSlug
          ? getCoffeeCategoryForProduct(
              getRecordText(record, "name", record.slug),
              getRecordText(record, "category", ""),
            )?.slug === typeSlug
          : pathname === `/coffee/${record.slug}` ||
            pathname === `/coffee/${encodeURIComponent(record.slug)}`,
      )
    : undefined;
  useEffect(() => {
    if (!typeSlug && window.location.hash !== "#coffee-styles") return;
    const timer = window.setTimeout(
      () => document.getElementById("coffee-styles")?.scrollIntoView({ behavior: "smooth" }),
      350,
    );
    return () => window.clearTimeout(timer);
  }, [typeSlug, pathname]);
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
      ? "/images/coffee/rwanda-coffee-hills.jpg"
      : /retail|pack/i.test(category)
        ? PACKAGING_GOLD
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
    const styleCategory = getCoffeeCategoryForProduct(productName, category);
    const styleGroup = styleCategory ? coffeeStyleGroups[styleCategory.slug] : undefined;
    const storyFallback =
      "Contact the Ikamba team for current origin, processing and product information.";
    const detailsFallback =
      "Availability and specifications can change. Please enquire for current details.";
    return (
      <main className="site-page inner-page">
        <SiteHeader navigation={cms.navigation} />
        <section className="coffee-detail-hero">
          <div className="coffee-detail-photo">
            <CoffeeMedia
              src={productImage}
              alt={`${productName} from Ikamba Coffee`}
              style={{ objectPosition: imagePosition }}
              loading="eager"
            />
            <span>{category}</span>
          </div>
          <div className="coffee-detail-heading">
            <a className="coffee-back-link" href="/coffee">
              <ArrowLeft size={15} /> {tx("detail.b14047", " All coffee")}</a>
            <p className="section-kicker">{tx("detail.7518e3", "IKAMBA COFFEE · ")}{category}</p>
            <h1>{productName}</h1>
            <p className="coffee-detail-intro">
              {getRecordText(product, "description", "A considered coffee from Ikamba.")}
            </p>
            <span className="coffee-detail-format">
              {getRecordText(product, "format", "Made with care at origin")}
            </span>
            <a href="/partnerships" className="button-primary-new">
              {tx("detail.f8fe48", "Enquire about this coffee ")}<ArrowRight size={17} />
            </a>
          </div>
        </section>
        {styleGroup && <CoffeeStylesSection group={styleGroup} />}
        <section className="coffee-detail-story">
          <div>
            <span className="section-kicker">{tx("detail.57d411", "THE IKAMBA APPROACH")}</span>
            <h2>
              {tx("detail.550d17", "Rooted in origin")}<br />
              {tx("detail.facf33", "Made to be shared")}</h2>
          </div>
          <div>
            <p>{getRecordText(product, "story", storyFallback)}</p>
            <p className="coffee-detail-note">
              {getRecordText(product, "details", detailsFallback)}
            </p>
            <a href="/partnerships" className="coffee-detail-text-link">
              {tx("detail.a062f8", "Start a conversation ")}<ArrowRight size={16} />
            </a>
          </div>
        </section>
        <SiteClosing page="product" settings={cms.settings} />
        <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
      </main>
    );
  }
  if (service) {
    const serviceImages = {
      "coffee-sourcing": "/images/coffee/rwanda-coffee-hills.jpg",
      "roasting-grinding": roastImage,
      "packaging-branding": PACKAGING_FOREST,
      "marketing-promotion": heroImage,
      "wholesale-supply": PACKAGING_GOLD,
      "export-support": "/images/coffee/rwanda-coffee-hills.jpg",
    };
    const serviceIndex = serviceLinks.findIndex((item) => item.slug === service.slug) + 1;
    return (
      <main className="site-page inner-page service-detail-page">
        <SiteHeader navigation={cms.navigation} />
        <section className="service-detail-hero">
          <div className="service-detail-hero-copy">
            <p className="section-kicker">
              {tx("detail.012e01", "IKAMBA SERVICES · ")}{String(serviceIndex).padStart(2, "0")}
            </p>
            <h1>{service.title}</h1>
            <p className="service-detail-lead">{service.intro}</p>
            <Link to="/partner-with-us" className="button-primary-new">
              {tx("detail.f22b83", "Discuss this service ")}<ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <figure className="service-detail-visual">
            <CoffeeMedia
              src={serviceImages[service.slug]}
              alt="Rwandan coffee prepared with care at origin"
              loading="eager"
            />
            <figcaption>{tx("detail.f422f1", "From Rwanda, with care")}</figcaption>
          </figure>
        </section>
        <section className="service-detail-overview">
          <div>
            <p className="section-kicker">{tx("detail.f6cd17", "A considered approach")}</p>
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
              <p className="section-kicker">{tx("detail.f8f823", "SERVICE DETAILS")}</p>
              <h2>{tx("detail.31182e", "What we can explore together")}</h2>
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
            <p className="section-kicker">{tx("detail.388e52", "How we work together")}</p>
            <h2>{tx("detail.803490", "Clear steps, shaped around your needs")}</h2>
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
            <p className="section-kicker">{tx("detail.07ba1b", "Who this can support")}</p>
            <h2>{tx("detail.b157cd", "A good fit for your next step")}</h2>
            <p>{service.audience}</p>
          </div>
          <ul>
            {service.focusAreas.map((area) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
        </section>
        <SiteClosing page="service" settings={cms.settings} />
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
      <SiteClosing page="article" settings={cms.settings} />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}

function StyleMeter({ label, value }: { label: string; value: number }) {
  return (
    <div className="coffee-style-meter">
      <span>{label}</span>
      <span className="coffee-style-meter-dots" aria-label={`${label}: ${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((dot) => (
          <i key={dot} className={dot <= value ? "is-on" : undefined} />
        ))}
      </span>
    </div>
  );
}

function CoffeeStylesSection({ group }: { group: CoffeeStyleGroup }) {
  return (
    <section className="coffee-styles" id="coffee-styles" aria-labelledby="coffee-styles-title">
      <div className="coffee-styles-heading">
        <p className="section-kicker">{group.kicker}</p>
        <h2 id="coffee-styles-title">{group.title}</h2>
        <p>{group.intro}</p>
      </div>
      <ol className="coffee-styles-grid">
        {group.styles.map((style, index) => (
          <li
            className="coffee-style-card"
            key={style.name}
            style={
              {
                "--style-a": style.tone[0],
                "--style-b": style.tone[1],
              } as CSSProperties
            }
          >
            <div className="coffee-style-swatch" aria-hidden="true">
              <span className="coffee-style-num">{String(index + 1).padStart(2, "0")}</span>
              <span className="coffee-style-bean" />
              <span className="coffee-style-bean" />
              <span className="coffee-style-bean" />
            </div>
            <div className="coffee-style-body">
              <h3>{style.name}</h3>
              <p className="coffee-style-tagline">{style.tagline}</p>
              <p className="coffee-style-text">{style.description}</p>
              <ul className="coffee-style-notes" aria-label="Flavour notes">
                {style.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
              <div className="coffee-style-meters">
                <StyleMeter label={group.meterLabels[0]} value={style.body} />
                <StyleMeter label={group.meterLabels[1]} value={style.acidity} />
                <StyleMeter label={group.meterLabels[2]} value={style.intensity} />
              </div>
              <p className="coffee-style-best">
                <span>{tx("detail.6d7ae8", "Best for")}</span>
                {style.bestFor}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <div className="coffee-styles-guide">
        <p className="section-kicker">{tx("detail.79fc37", "Good to know")}</p>
        <ol>
          {group.guide.map((tip, index) => (
            <li key={tip.title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{tip.title}</h3>
              <p>{tip.body}</p>
            </li>
          ))}
        </ol>
        <p className="coffee-styles-note">
          {tx("detail.7b80be", "Availability, origin and specifications for each style are confirmed directly with the Ikamba team for your enquiry.")}</p>
      </div>
    </section>
  );
}
