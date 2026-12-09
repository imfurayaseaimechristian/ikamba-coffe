import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Image as ImageIcon } from "lucide-react";
import { useState } from "react";
import { RouteUnavailable, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import { getRecordText } from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";

export const Route = createFileRoute("/media")({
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

const galleryItems = [
  {
    image: "/images/coffee/rwanda-coffee-hills.jpg",
    alt: "Coffee plants growing across Rwanda's green hills",
    label: "Rwanda · Origin",
  },
  {
    image: "/images/coffee/coffee-cherries-hands.jpg",
    alt: "Fresh coffee cherries held carefully at harvest",
    label: "Harvest · People",
  },
  {
    image: "/images/coffee/coffee-cherry-sorting.jpg",
    alt: "Coffee cherries being sorted after harvest",
    label: "Selection · Care",
  },
  {
    image: "/images/coffee/rwanda-drying-beds.jpg",
    alt: "Coffee drying on raised beds in Rwanda",
    label: "Preparation · Craft",
  },
  {
    image: "/images/coffee/rwanda-coffee-harvest.jpg",
    alt: "Coffee harvest in Rwanda",
    label: "Season · Origin",
  },
];

function MediaPage() {
  const cms = Route.useLoaderData();
  const page = cms.pages.find((item) => item.slug === "/media");
  const [activeView, setActiveView] = useState<"blog" | "gallery">("blog");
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
          <p>{getRecordText(page, "eyebrow", "Stories & gallery")}</p>
          <h1>
            A closer look
            <br />
            <em>at the Ikamba story.</em>
          </h1>
          <span>
            {getRecordText(page, "heroIntro", "Read stories and explore moments from Rwanda.")}
          </span>
        </div>
      </section>

      <div className="media-browser">
        <nav className="media-section-nav" role="tablist" aria-label="Media sections">
          <button
            type="button"
            role="tab"
            id="media-tab-blog"
            aria-selected={activeView === "blog"}
            aria-controls="media-panel-blog"
            tabIndex={activeView === "blog" ? 0 : -1}
            onClick={() => setActiveView("blog")}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "End") {
                event.preventDefault();
                setActiveView("gallery");
                event.currentTarget.parentElement
                  ?.querySelector<HTMLButtonElement>("#media-tab-gallery")
                  ?.focus();
              } else if (event.key === "ArrowLeft" || event.key === "Home") {
                event.preventDefault();
                setActiveView("blog");
              }
            }}
          >
            <BookOpen size={17} aria-hidden="true" />
            <span>
              <strong>Blog</strong>
              <small>Stories from the journey</small>
            </span>
          </button>
          <button
            type="button"
            role="tab"
            id="media-tab-gallery"
            aria-selected={activeView === "gallery"}
            aria-controls="media-panel-gallery"
            tabIndex={activeView === "gallery" ? 0 : -1}
            onClick={() => setActiveView("gallery")}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft" || event.key === "Home") {
                event.preventDefault();
                setActiveView("blog");
                event.currentTarget.parentElement
                  ?.querySelector<HTMLButtonElement>("#media-tab-blog")
                  ?.focus();
              } else if (event.key === "ArrowRight" || event.key === "End") {
                event.preventDefault();
                setActiveView("gallery");
              }
            }}
          >
            <ImageIcon size={17} aria-hidden="true" />
            <span>
              <strong>Gallery</strong>
              <small>Moments from Rwanda</small>
            </span>
          </button>
        </nav>

        {activeView === "blog" ? (
          <section
            className="media-blog"
            id="media-panel-blog"
            role="tabpanel"
            aria-labelledby="media-tab-blog"
            tabIndex={0}
          >
            <div className="media-section-heading">
              <p className="section-kicker">IKAMBA JOURNAL</p>
              <h2 id="media-content-title">Stories from the coffee journey.</h2>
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
                          Read story <ArrowRight size={15} />
                        </strong>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="media-empty">
                New journal stories are being prepared. Please visit again soon.
              </p>
            )}
          </section>
        ) : (
          <section
            className="media-gallery"
            id="media-panel-gallery"
            role="tabpanel"
            aria-labelledby="media-tab-gallery"
            tabIndex={0}
          >
            <div className="media-section-heading">
              <p className="section-kicker">GALLERY · RWANDA</p>
              <h2 id="media-content-title">A visual journey from origin.</h2>
            </div>
            <div className="media-gallery-grid">
              {galleryItems.map((item, index) => (
                <figure
                  className={`media-gallery-item media-gallery-item-${index + 1}`}
                  key={item.image}
                >
                  <img src={item.image} alt={item.alt} loading="lazy" />
                  <figcaption>{item.label}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
      </div>
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
