import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import {
  PageContentSections,
  RouteUnavailable,
  SiteHeader,
  SiteFooter,
} from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import { coffeeCategories } from "@/lib/coffee-catalog";
import farmImage from "@/assets/ikamba-farm.jpg";
import heroImage from "@/assets/ikamba-hero.jpg";
import packageImage from "@/assets/ikamba-package.jpg";
import roastImage from "@/assets/ikamba-roast.jpg";
import {
  getInternalRecordHref,
  getManagedSection,
  getRecordLines,
  getRecordText,
} from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";

export const Route = createFileRoute("/coffee")({
  loader: () => getPublicCmsData(),
  head: ({ loaderData }) => {
    const page = loaderData?.pages.find((item) => item.slug === "/coffee");
    return {
      meta: [
        { title: getRecordText(page, "seoTitle", "Our Coffee | Ikamba Coffee") },
        {
          name: "description",
          content: getRecordText(
            page,
            "seoDescription",
            "Explore Ikamba Coffee formats for roasters, partners and coffee drinkers.",
          ),
        },
      ],
    };
  },
  component: CoffeePage,
});

function CoffeePage() {
  const cms = Route.useLoaderData();
  const page = cms.pages.find((item) => item.slug === "/coffee");
  if (!page) return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;
  const titleLines = getRecordLines(
    page,
    "heroTitle",
    "One exceptional origin.\nFour ways to experience it.",
  );
  const productPriority = (product: (typeof cms.products)[number]) => {
    const position = product.data["position"];
    if (typeof position === "number") return position;
    const label =
      `${getRecordText(product, "name", "")} ${getRecordText(product, "category", "")}`.toLowerCase();
    if (label.includes("green")) return 1;
    if (label.includes("roast") || label.includes("bean")) return 2;
    if (label.includes("ground")) return 3;
    if (label.includes("retail") || label.includes("pack")) return 4;
    return 5;
  };
  const products = [...cms.products].sort(
    (left, right) => productPriority(left) - productPriority(right),
  );
  const formats = products.map((product, index) => {
    const category =
      `${getRecordText(product, "name", "")} ${getRecordText(product, "category", "")}`.toLowerCase();
    const fallbackImage = /green|origin/i.test(category)
      ? farmImage
      : /retail|pack/i.test(category)
        ? packageImage
        : /ground/i.test(category)
          ? heroImage
          : roastImage;
    const imagePosition = /green|origin/i.test(category)
      ? "25% center"
      : /retail|pack/i.test(category)
        ? "center 42%"
        : /ground/i.test(category)
          ? "center 68%"
          : "center";
    const typeCategory = /green|origin/i.test(category)
      ? coffeeCategories.find((item) => item.slug === "green-coffee-beans")
      : /ground/i.test(category)
        ? coffeeCategories.find((item) => item.slug === "ground-coffee")
        : /roast|bean/i.test(category)
          ? coffeeCategories.find((item) => item.slug === "roasted-coffee-beans")
          : undefined;
    return {
      number: String(index + 1).padStart(2, "0"),
      slug: product.slug,
      title: getRecordText(product, "name", product.slug),
      description: getRecordText(product, "description", ""),
      detail: getRecordText(product, "format", ""),
      typeCategory,
      image: getCmsImageUrl(product.data["imageUrl"]) ?? fallbackImage,
      imagePosition,
      id: product.id,
    };
  });
  const heroImageUrl = getCmsImageUrl(page.data["heroImage"]) ?? roastImage;
  const cta = getManagedSection(cms.sections, "coffee-cta");
  return (
    <main className="site-page inner-page">
      <SiteHeader navigation={cms.navigation} />
      <section className="page-hero page-hero-image coffee-page-hero">
        <img src={heroImageUrl} alt="Freshly roasted Rwandan coffee beans" />
        <div className="page-hero-overlay" />
        <div>
          <p>{getRecordText(page, "eyebrow", "Coffee formats")}</p>
          <h1>
            {titleLines[0]}
            <br />
            <em>{titleLines.slice(1).join(" ")}</em>
          </h1>
          <span className="coffee-hero-intro">
            {getRecordText(
              page,
              "heroIntro",
              "A considered collection, grown at origin and prepared for every kind of coffee partner.",
            )}
          </span>
        </div>
      </section>
      <section className="coffee-collection" aria-labelledby="coffee-collection-title">
        <div className="coffee-collection-heading">
          <p className="section-kicker">THE IKAMBA COFFEE COLLECTION</p>
          <h2 id="coffee-collection-title">Find the format that fits your needs.</h2>
          <p>
            From green beans for roasting partners to ground coffee and retail-ready packs, compare
            the formats, coffee styles and product details.
          </p>
        </div>
        <div className="coffee-collection-grid">
          {formats.length ? (
            formats.map((format) => (
              <article className="coffee-collection-card" key={format.id}>
                <Link
                  to="/$"
                  params={{ _splat: `coffee/${format.slug}` }}
                  className="coffee-collection-product"
                  aria-label={`View ${format.title} product details`}
                >
                  <div className="coffee-collection-image">
                    <img
                      src={format.image}
                      alt={format.title}
                      loading="lazy"
                      style={{ objectPosition: format.imagePosition }}
                    />
                    <span>{format.number}</span>
                  </div>
                  <div className="coffee-collection-copy">
                    <p className="coffee-collection-label">
                      {format.typeCategory?.title ?? "Retail-Ready Coffee"}
                    </p>
                    <h3>{format.title}</h3>
                    {format.description && <p>{format.description}</p>}
                    {format.detail && <small>{format.detail}</small>}
                    <span className="coffee-collection-product-action">
                      View product details <ArrowRight size={15} />
                    </span>
                  </div>
                </Link>
                {format.typeCategory && (
                  <div className="coffee-collection-types">
                    <p>Styles in this collection</p>
                    <ul>
                      {format.typeCategory.types.map((type) => (
                        <li key={type.name}>{type.name}</li>
                      ))}
                    </ul>
                    <Link
                      to="/$"
                      params={{ _splat: `coffee/types/${format.typeCategory.slug}` }}
                      className="coffee-collection-types-link"
                    >
                      Explore these coffee types <ArrowRight size={15} />
                    </Link>
                  </div>
                )}
              </article>
            ))
          ) : (
            <div className="coffee-empty-state">
              <h2>Product information is being updated.</h2>
              <p>Contact the Ikamba team for current availability and specifications.</p>
              <Link to="/partner-with-us" className="button-primary-new">
                Talk to Ikamba <ArrowRight size={18} />
              </Link>
            </div>
          )}
        </div>
      </section>
      <PageContentSections sections={cms.sections} pageSlug="/coffee" />
      {cta && (
        <section className="coffee-cta coffee-page-closing">
          <img
            src={getCmsImageUrl(cta.data["imageUrl"]) ?? packageImage}
            alt={getRecordText(cta, "imageAlt", "Retail-ready Ikamba coffee packages")}
          />
          <div>
            <p className="section-kicker">{getRecordText(cta, "eyebrow", "")}</p>
            <h2>{getRecordText(cta, "title", "")}</h2>
            <p>{getRecordText(cta, "body", "")}</p>
            <a
              href={getInternalRecordHref(cta, "linkUrl", "/partnerships")}
              className="button-primary-new"
            >
              {getRecordText(cta, "linkText", "Talk with Ikamba")} <ArrowRight size={18} />
            </a>
          </div>
        </section>
      )}
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
