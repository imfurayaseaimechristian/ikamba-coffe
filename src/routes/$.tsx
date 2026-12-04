import { createFileRoute, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect } from "react";
import {
  PageContentSections,
  RouteUnavailable,
  SiteFooter,
  SiteHeader,
} from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import { getRecordLines, getRecordText } from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";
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
    const entry = product ?? page ?? article;
    const title = getRecordText(
      entry,
      "seoTitle",
      getRecordText(entry, "title", getRecordText(entry, "name", "Ikamba Coffee")),
    );
    const description = getRecordText(
      entry,
      "seoDescription",
      getRecordText(entry, "description", getRecordText(entry, "excerpt", "")),
    );
    return {
      meta: [
        { title: title === "Ikamba Coffee" ? title : `${title} | Ikamba Coffee` },
        ...(description ? [{ name: "description", content: description }] : []),
      ],
    };
  },
  component: CmsPage,
});

function CmsPage() {
  const cms = Route.useLoaderData();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const page = cms.pages.find((record) => `/${record.slug.replace(/^\/+|\/+$/g, "")}` === pathname);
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
    if (!entry) return;
    const title = getRecordText(
      entry,
      "seoTitle",
      getRecordText(entry, "title", getRecordText(entry, "name", "Ikamba Coffee")),
    );
    document.title = title === "Ikamba Coffee" ? title : `${title} | Ikamba Coffee`;
  }, [entry]);
  if (!entry) {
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
  const title = getRecordText(
    entry,
    "heroTitle",
    getRecordText(entry, "title", getRecordText(entry, "name", "Ikamba Coffee")),
  );
  const titleLines = getRecordLines(entry, "heroTitle", title);
  const image = getCmsImageUrl(entry.data["heroImage"]) ?? getCmsImageUrl(entry.data["imageUrl"]);
  const body = getRecordText(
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
        {body
          .split(/\n{2,}/)
          .filter(Boolean)
          .map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
      </article>
      <PageContentSections sections={cms.sections} pageSlug={pathname} />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
