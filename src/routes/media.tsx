import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen } from "lucide-react";
import { RouteUnavailable, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import { getRecordText } from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";
import { getSiteImage } from "@/lib/site-images";
import { applySiteText, textData, tx } from "@/lib/site-text";
import { SiteClosing } from "@/components/SiteClosing";

export const Route = createFileRoute("/media")({
  validateSearch: (search: Record<string, unknown>) => ({
    view: search["view"] === "gallery" ? ("gallery" as const) : ("blog" as const),
  }),
  loader: () => getPublicCmsData(),
  head: ({ loaderData }) => {
    const page = loaderData?.pages.find((item) => item.slug === "/media");
    return {
      meta: [
        { title: getRecordText(page, "seoTitle", "Media | Ikamba Coffee") },
        {
          name: "description",
          content: getRecordText(
            page,
            "seoDescription",
            "Explore Ikamba Coffee stories and a gallery of coffee from Rwanda.",
          ),
        },
      ],
    };
  },
  component: MediaPage,
});

const galleryItems = textData("media.galleryItems", [
  {
    slot: "media.gallery-1",
    alt: "Coffee shrubs with ripe cherries on a mountain hillside farm",
    label: "Origin · Highlands",
  },
  {
    slot: "media.gallery-2",
    alt: "Coffee plants in white blossom",
    label: "Season · Blossom",
  },
  {
    slot: "media.gallery-3",
    alt: "A hand picking ripe red coffee cherries",
    label: "Harvest · People",
  },
  {
    slot: "media.gallery-4",
    alt: "Coffee cherries soaking in a wooden washing channel",
    label: "Processing · Water",
  },
  {
    slot: "media.gallery-5",
    alt: "Coffee drying on raised beds in the sun",
    label: "Drying · Patience",
  },
  {
    slot: "media.gallery-6",
    alt: "Raw green coffee beans in a woven basket",
    label: "Green · Graded",
  },
  {
    slot: "media.gallery-7",
    alt: "Freshly roasted coffee beans turning in the roaster",
    label: "Roast · Craft",
  },
  {
    slot: "media.gallery-8",
    alt: "Espresso pouring into a cup",
    label: "Cup · Shared",
  },
]);

function MediaPage() {
  const cms = Route.useLoaderData();
  applySiteText(cms.settings);
  const { view: activeView } = Route.useSearch();
  const page = cms.pages.find((item) => item.slug === "/media");
  if (!page) return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;
  const heroImage =
    getCmsImageUrl(page.data["heroImage"]) ?? "/images/coffee/rwanda-coffee-hills.jpg";

  return (
    <main className="site-page inner-page media-page">
      <SiteHeader navigation={cms.navigation} />
      <section className="page-hero page-hero-image media-hero">
        <img src={heroImage} alt="Coffee growing across Rwanda's green hills" />
        <div className="page-hero-overlay" />
        <div>
          <p>{activeView === "blog" ? tx("media.6429b6", "IKAMBA JOURNAL") : tx("media.4233da", "GALLERY · RWANDA")}</p>
          <h1>{activeView === "blog" ? tx("media.1e99bc", "Stories from the journey") : tx("media.49b948", "Moments from origin")}</h1>
          <span>
            {activeView === "blog"
              ? tx("media.8a691b", "Read stories about Ikamba Coffee and the people, places and craft behind every cup.")
              : tx("media.5da9d8", "Explore the people, places and harvests behind Rwandan coffee.")}
          </span>
        </div>
      </section>

      <div className="media-browser">
        {activeView === "blog" ? (
          <section
            className="media-blog"
            id="media-panel-blog"
            aria-labelledby="media-content-title"
            tabIndex={0}
          >
            <div className="media-section-heading">
              <p className="section-kicker">{tx("media.6429b6", "IKAMBA JOURNAL")}</p>
              <h2 id="media-content-title">{tx("media.22df04", "Stories from the coffee journey")}</h2>
            </div>
            {cms.articles.length ? (
              <div className="media-blog-grid">
                {cms.articles.map((article) => {
                  const image = getCmsImageUrl(article.data["imageUrl"]);
                  return (
                    <Link
                      key={article.id}
                      to="/$"
                      params={{ _splat: `journal/${encodeURIComponent(article.slug)}` }}
                      className="media-story-card"
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={getRecordText(article, "imageAlt", "")}
                          loading="lazy"
                        />
                      ) : (
                        <span className="media-story-placeholder">
                          <BookOpen size={26} />
                        </span>
                      )}
                      <div>
                        <span>{getRecordText(article, "category", "Ikamba Journal")}</span>
                        <h3>{getRecordText(article, "title", article.slug)}</h3>
                        <p>{getRecordText(article, "excerpt", "")}</p>
                        <strong>
                          {tx("media.04c5d2", "Read story ")}<ArrowRight size={15} />
                        </strong>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="media-empty">
                {tx("media.41dcf1", "New journal stories are being prepared. Please visit again soon.")}</p>
            )}
          </section>
        ) : (
          <section
            className="media-gallery"
            id="media-panel-gallery"
            aria-labelledby="media-content-title"
            tabIndex={0}
          >
            <div className="media-section-heading">
              <p className="section-kicker">{tx("media.4233da", "GALLERY · RWANDA")}</p>
              <h2 id="media-content-title">{tx("media.7018f1", "A visual journey from origin")}</h2>
            </div>
            <div className="media-gallery-grid">
              {galleryItems.map((item, index) => (
                <figure
                  className={`media-gallery-item media-gallery-item-${index + 1}`}
                  key={item.slot}
                >
                  <img src={getSiteImage(cms.settings, item.slot)} alt={item.alt} loading="lazy" />
                  <figcaption>{item.label}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
      </div>
      <SiteClosing page="media" settings={cms.settings} />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
