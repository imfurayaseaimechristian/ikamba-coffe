import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import {
  PageContentSections,
  RouteUnavailable,
  SiteHeader,
  SiteFooter,
} from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import { getCoffeeCategoryForProduct } from "@/lib/coffee-catalog";
import heroImage from "@/assets/ikamba-hero.jpg";
import { CoffeeMedia, PACKAGING_GOLD } from "@/components/CoffeeMedia";
import {
  getRecordLines,
  getRecordText,
} from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";
import { applySiteText, tx } from "@/lib/site-text";
import { SiteClosing } from "@/components/SiteClosing";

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
  applySiteText(cms.settings);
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
      ? "/images/photos/green-beans-basket.jpg"
      : /retail|pack/i.test(category)
        ? PACKAGING_GOLD
        : /ground/i.test(category)
          ? "/images/photos/beans-and-grounds.jpg"
          : "/images/photos/roaster-drum.jpg";
    const imagePosition = /green|origin/i.test(category)
      ? "25% center"
      : /retail|pack/i.test(category)
        ? "center 42%"
        : /ground/i.test(category)
          ? "center 68%"
          : "center";
    const typeCategory = getCoffeeCategoryForProduct(
      `${getRecordText(product, "name", "")} ${product.slug}`,
      getRecordText(product, "category", ""),
    );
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
  const heroImageUrl = getCmsImageUrl(page.data["heroImage"]) ?? "/images/photos/beans-in-sack.jpg";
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
          <p className="section-kicker">{tx("coffee.a9dc61", "THE IKAMBA COFFEE COLLECTION")}</p>
          <h2 id="coffee-collection-title">{tx("coffee.a0780f", "Find the format that fits your needs")}</h2>
          <p>
            {tx("coffee.9a3a60", "From green beans for roasting partners to ground coffee and retail-ready packs, compare the formats, coffee styles and product details.")}</p>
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
                    <CoffeeMedia
                      src={format.image}
                      alt={format.title}
                      style={{ objectPosition: format.imagePosition }}
                    />
                    <span>{format.number}</span>
                  </div>
                  <div className="coffee-collection-copy">
                    <p className="coffee-collection-label">
                      {format.typeCategory?.title ?? tx("coffee.355a6f", "Retail-Ready Coffee")}
                    </p>
                    <h3>{format.title}</h3>
                    {format.description && <p>{format.description}</p>}
                    {format.detail && <small>{format.detail}</small>}
                    <span className="coffee-collection-product-action">
                      {tx("coffee.7a4f92", "View product details ")}<ArrowRight size={15} />
                    </span>
                  </div>
                </Link>
                {format.typeCategory && (
                  <div className="coffee-collection-types">
                    <p>{tx("coffee.7a9db7", "Styles in this collection")}</p>
                    <ul>
                      {format.typeCategory.types.map((type) => (
                        <li key={type}>{type}</li>
                      ))}
                    </ul>
                    <Link
                      to="/$"
                      params={{ _splat: `coffee/types/${format.typeCategory.slug}` }}
                      className="coffee-collection-types-link"
                    >
                      {tx("coffee.a2e971", "Explore these coffee types ")}<ArrowRight size={15} />
                    </Link>
                  </div>
                )}
              </article>
            ))
          ) : (
            <div className="coffee-empty-state">
              <h2>{tx("coffee.2729b4", "Product information is being updated")}</h2>
              <p>{tx("coffee.120204", "Contact the Ikamba team for current availability and specifications.")}</p>
              <Link to="/partner-with-us" className="button-primary-new">
                {tx("coffee.15aa92", "Talk to Ikamba ")}<ArrowRight size={18} />
              </Link>
            </div>
          )}
        </div>
      </section>
      <PageContentSections sections={cms.sections} pageSlug="/coffee" />
      <SiteClosing page="coffee" settings={cms.settings} />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
