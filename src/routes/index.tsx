import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bean,
  ChevronLeft,
  ChevronRight,
  Globe,
  Leaf,
  PackageCheck,
  Sprout,
  UsersRound,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  PageContentSections,
  RouteUnavailable,
  SiteFooter,
  SiteHeader,
} from "@/components/SiteChrome";
import { getCmsImageUrl, getCmsVideoUrl } from "@/lib/cms-media";
import { defaultHomeHeroSlides, getHomeHeroSlides } from "@/lib/cms-home-hero";
import { BotanicalMark } from "@/components/BotanicalMark";
import { getCoffeeCategoryForProduct } from "@/lib/coffee-catalog";
import {
  getManagedSection,
  getManagedSectionGroup,
  getRecordLines,
  getRecordText,
} from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";
import { CoffeeMedia, PACKAGING_FOREST } from "@/components/CoffeeMedia";
import { applySiteText, tx } from "@/lib/site-text";
import { SiteClosing } from "@/components/SiteClosing";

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
  applySiteText(cms.settings);
  const homePage = cms.pages.find((page) => page.slug === "/");
  const savedHeroSlides = getHomeHeroSlides(homePage);
  const heroSlides = savedHeroSlides.length ? savedHeroSlides : defaultHomeHeroSlides;
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const slideIndex = activeSlide % heroSlides.length;
  const currentSlide = heroSlides[slideIndex] ?? defaultHomeHeroSlides[0]!;
  const heroMode = homePage?.data["heroMode"] === "video" ? "video" : "slides";
  const videoUrl = getCmsVideoUrl(homePage?.data["heroVideoUrl"]);
  const showVideo = heroMode === "video" && Boolean(videoUrl) && !videoFailed;
  const heroImages = defaultHomeHeroSlides.map((slide) => slide.imageUrl);
  const videoPoster =
    getCmsImageUrl(homePage?.data["heroVideoPoster"]) ??
    getCmsImageUrl(currentSlide.imageUrl) ??
    heroImages[slideIndex % heroImages.length];

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (showVideo || heroSlides.length < 2 || paused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveSlide((index) => (index + 1) % heroSlides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [heroSlides.length, paused, reducedMotion, showVideo]);

  useEffect(() => setVideoFailed(false), [heroMode, videoUrl]);
  if (!homePage) {
    return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;
  }
  const overview = getManagedSection(cms.sections, "home-overview");
  const overviewCards = getManagedSectionGroup(cms.sections, "/", "home-overview-cards");
  const about = getManagedSection(cms.sections, "home-about");
  const impact = getManagedSection(cms.sections, "home-impact");
  const process = getManagedSection(cms.sections, "home-process");
  const market = getManagedSection(cms.sections, "home-market");
  const journal = getManagedSection(cms.sections, "home-journal");
  const testimonials = getManagedSection(cms.sections, "home-testimonials");
  const titleLines = currentSlide.title.split(/\n|\r?\n/);
  const homeCoffeeProducts = cms.products.filter(
    (product) =>
      !/retail|packaging/i.test(
        `${getRecordText(product, "name", "")} ${getRecordText(product, "category", "")}`,
      ),
  );
  return (
    <main className="site-page home-page">
      <SiteHeader navigation={cms.navigation} />

      <section
        className={`home-hero ${showVideo ? "has-hero-video" : "has-hero-slides"} ${paused ? "is-carousel-paused" : ""}`}
        role="region"
        aria-label="Ikamba Coffee highlights"
        aria-roledescription="carousel"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={(event) => {
          if (
            !(event.relatedTarget instanceof Node) ||
            !event.currentTarget.contains(event.relatedTarget)
          ) {
            setPaused(false);
          }
        }}
      >
        {showVideo && videoUrl ? (
          <video
            className="home-hero-video"
            src={videoUrl}
            poster={videoPoster}
            autoPlay={!reducedMotion}
            muted
            loop
            playsInline
            controls={reducedMotion}
            onError={() => setVideoFailed(true)}
            aria-label="Ikamba Coffee homepage video"
          />
        ) : (
          <div className="home-hero-visual">
            {heroSlides.map((slide, index) => (
              <img
                key={`${index}-${slide.imageUrl}`}
                className={`home-hero-slide-image${index === slideIndex ? " is-active" : ""}`}
                src={getCmsImageUrl(slide.imageUrl) ?? heroImages[index % heroImages.length]}
                alt={index === slideIndex ? slide.imageAlt : ""}
                aria-hidden={index === slideIndex ? undefined : true}
                fetchPriority={index === 0 ? "high" : "low"}
                decoding="async"
              />
            ))}
          </div>
        )}
        <div className="home-hero-shade" />
        <BotanicalMark className="hero-botanical-mark" />
        <div className="home-hero-content" key={`${heroMode}-${slideIndex}`}>
          <p className="hero-kicker-new">
            <span /> {currentSlide.eyebrow}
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
          <p className="home-hero-copy">{currentSlide.copy}</p>
          <div className="hero-actions">
            <Link to="/coffee" className="button-primary-new">
              {tx("home.9b6c01", "Explore our coffee ")}<ArrowRight size={18} />
            </Link>
            <Link to="/journey" className="button-ghost-new">
              {tx("home.274eb8", "Discover our journey")}</Link>
          </div>
        </div>
        <div className="hero-key-points" aria-label="Ikamba Coffee at a glance">
          <span>{tx("home.d3d849", "Rwandan origin")}</span>
          <span>{tx("home.053a1f", "Care at every stage")}</span>
          <span>{tx("home.8c36cd", "Formats for every market")}</span>
        </div>
        {!showVideo && heroSlides.length > 1 && (
          <div className="hero-carousel-controls" aria-label="Homepage slide controls">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() =>
                setActiveSlide((index) => (index - 1 + heroSlides.length) % heroSlides.length)
              }
            >
              <ChevronLeft size={17} />
            </button>
            <span aria-live="polite">
              {String(slideIndex + 1).padStart(2, "0")} /{" "}
              {String(heroSlides.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => setActiveSlide((index) => (index + 1) % heroSlides.length)}
            >
              <ChevronRight size={17} />
            </button>
            <div className="hero-carousel-dots">
              {heroSlides.map((slide, index) => (
                <button
                  type="button"
                  key={`${slide.title}-${index}`}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-pressed={slideIndex === index}
                  onClick={() => setActiveSlide(index)}
                />
              ))}
            </div>
            {!reducedMotion && (
              <span
                key={`${slideIndex}-${paused}`}
                className="hero-carousel-progress"
                aria-hidden="true"
              />
            )}
          </div>
        )}
      </section>

      {overview && (
        <section className="overview-section">
          <div className="section-heading">
            <div>
              <p className="section-kicker">{getRecordText(overview, "eyebrow", "")}</p>
              <h2>
                {getRecordLines(overview, "title", "").map((line, index) => (
                  <span key={index}>
                    {index > 0 && <br />}
                    {line}
                  </span>
                ))}
              </h2>
            </div>
            <p>{getRecordText(overview, "body", "")}</p>
          </div>
          <div className="overview-grid">
            {overviewCards.map((card) => {
              const cardConfig: Record<
                string,
                {
                  destination: "/origin" | "/journey" | "/coffee";
                  className: string;
                  fallbackImage?: string;
                }
              > = {
                "home-overview-origin": {
                  destination: "/origin",
                  className: "overview-card-image",
                  fallbackImage: "/images/coffee/rwanda-coffee-hills.jpg",
                },
                "home-overview-journey": {
                  destination: "/journey",
                  className: "overview-card-dark",
                  fallbackImage: "/images/photos/green-to-roasted-hands.jpg",
                },
                "home-overview-coffee": {
                  destination: "/coffee",
                  className: "overview-card-light",
                  fallbackImage: "/images/photos/beans-in-sack.jpg",
                },
              };
              const config = cardConfig[card.slug] ?? {
                destination: "/coffee" as const,
                className: "overview-card-light",
              };
              const imageUrl = getCmsImageUrl(card.data["imageUrl"]) ?? config.fallbackImage;
              const imageCard = config.className === "overview-card-image" || Boolean(imageUrl);
              const Icon = card.data["icon"] === "PackageCheck" ? PackageCheck : Sprout;
              return (
                <Link
                  key={card.id}
                  to={config.destination}
                  className={`overview-card ${imageCard ? "overview-card-image" : config.className}`}
                >
                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt={getRecordText(card, "imageAlt", "Coffee growing in Rwanda")}
                    />
                  )}
                  {imageCard ? (
                    <div>
                      <span>{getRecordText(card, "eyebrow", "")}</span>
                      {card.slug !== "home-overview-origin" && <Icon size={36} />}
                      <h3>{getRecordText(card, "title", "")}</h3>
                      <p>{getRecordText(card, "body", "")}</p>
                      {card.slug !== "home-overview-origin" && (
                        <ArrowRight className="card-arrow" size={22} />
                      )}
                    </div>
                  ) : (
                    <>
                      <span>{getRecordText(card, "eyebrow", "")}</span>
                      <Icon size={36} />
                      <h3>{getRecordText(card, "title", "")}</h3>
                      <p>{getRecordText(card, "body", "")}</p>
                      <ArrowRight className="card-arrow" size={22} />
                    </>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {about && (
        <section className="home-about-feature">
          <div className="home-about-image">
            <img
              src={
                getCmsImageUrl(about.data["imageUrl"]) ?? "/images/coffee/rwanda-coffee-hills.jpg"
              }
              alt={getRecordText(
                about,
                "imageAlt",
                "Coffee plants growing across Rwanda's green hills",
              )}
              loading="lazy"
            />
            <span>{tx("home.f80f40", "IKAMBA COFFEE · RWANDA")}</span>
          </div>
          <div className="home-about-copy">
            <p className="section-kicker">{getRecordText(about, "eyebrow", "About Ikamba")}</p>
            <h2>{getRecordText(about, "title", "")}</h2>
            <p>{getRecordText(about, "body", "")}</p>
            <Link to="/about" className="text-link">
              {getRecordText(about, "linkText", "Discover Ikamba")} <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      )}

      {impact && (
        <section className="impact-section" aria-labelledby="impact-title">
          <div className="impact-inner">
            <div className="impact-heading">
              <p className="impact-eyebrow">{tx("home.92cd21", "From Rwanda, together")}</p>
              <h2 id="impact-title">{getRecordText(impact, "title", "Our Impact")}</h2>
              <p>{getRecordText(impact, "body", "")}</p>
            </div>
            <dl className="impact-grid">
              <div className="impact-card">
                <UsersRound aria-hidden="true" />
                <dt>
                  <AnimatedImpactValue value={getRecordText(impact, "impactFarmers", "")} />
                </dt>
                <dd>{getRecordText(impact, "impactFarmersLabel", "Farmers Supported")}</dd>
              </div>
              <div className="impact-card">
                <Bean aria-hidden="true" />
                <dt>
                  <AnimatedImpactValue value={getRecordText(impact, "impactCoffeeProduced", "")} />
                </dt>
                <dd>{getRecordText(impact, "impactCoffeeProducedLabel", "Coffee Produced")}</dd>
              </div>
              <div className="impact-card">
                <Globe aria-hidden="true" />
                <dt>
                  <AnimatedImpactValue
                    value={getRecordText(impact, "impactCountriesReached", "")}
                  />
                </dt>
                <dd>{getRecordText(impact, "impactCountriesReachedLabel", "Countries Reached")}</dd>
              </div>
            </dl>
          </div>
        </section>
      )}

      {process && (
        <section className="process-feature">
          <div className="process-image">
            <img
              src={getCmsImageUrl(process.data["imageUrl"]) ?? "/images/photos/roaster-drum.jpg"}
              alt={getRecordText(process, "imageAlt", "Coffee roasting craft")}
            />
            <span>{getRecordText(process, "eyebrow", "")}</span>
          </div>
          <div className="process-copy">
            <p className="section-kicker">{getRecordText(process, "eyebrow", "")}</p>
            <h2>{getRecordText(process, "title", "")}</h2>
            <p>{getRecordText(process, "body", "")}</p>
            <div className="process-points">
              <div>
                <Leaf size={18} />
                <span>{getRecordText(process, "pointOne", "")}</span>
              </div>
              <div>
                <Leaf size={18} />
                <span>{getRecordText(process, "pointTwo", "")}</span>
              </div>
              <div>
                <Leaf size={18} />
                <span>{getRecordText(process, "pointThree", "")}</span>
              </div>
            </div>
            <Link to="/journey" className="text-link">
              {getRecordText(process, "linkText", "Explore our process")} <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      )}

      {market && (
        <section className="market-section">
          <div className="market-copy">
            <p className="section-kicker">{getRecordText(market, "eyebrow", "")}</p>
            <h2>
              {getRecordLines(market, "title", "").map((line, index) => (
                <span key={index}>
                  {index > 0 && <br />}
                  {line}
                </span>
              ))}
            </h2>
          </div>
          <div className="market-products">
            {homeCoffeeProducts.length ? (
              homeCoffeeProducts.map((product, index) => {
                const category = getCoffeeCategoryForProduct(
                  `${getRecordText(product, "name", "")} ${product.slug}`,
                  getRecordText(product, "category", ""),
                );
                return (
                  <Link to="/coffee" className="market-product" key={product.id}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <div>
                      <h3>{getRecordText(product, "name", product.slug)}</h3>
                      <p>
                        {getRecordText(
                          product,
                          "format",
                          getRecordText(product, "description", ""),
                        )}
                      </p>
                      {category && (
                        <ul className="market-product-types" aria-label={`${category.title} types`}>
                          {category.types.map((type) => (
                            <li key={type}>{type}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <ArrowRight size={20} />
                  </Link>
                );
              })
            ) : (
              <div className="market-products-empty">
                <p>{tx("home.5ae994", "Current product details are being updated.")}</p>
                <Link to="/partner-with-us" className="text-link">
                  {tx("home.594816", "Ask about availability ")}<ArrowRight size={17} />
                </Link>
              </div>
            )}
          </div>
          <CoffeeMedia
            src={getCmsImageUrl(market.data["imageUrl"]) ?? PACKAGING_FOREST}
            alt={getRecordText(market, "imageAlt", "Ikamba retail coffee packs on the roastery bench")}
            className="market-image"
          />
        </section>
      )}

      {journal && cms.articles.length > 0 && (
        <section className="home-stories-section">
          <div className="section-heading">
            <div>
              <p className="section-kicker">{getRecordText(journal, "eyebrow", "")}</p>
              <h2>{getRecordText(journal, "title", "")}</h2>
            </div>
            <p>{getRecordText(journal, "body", "")}</p>
          </div>
          <div className="home-stories-grid">
            {cms.articles.slice(0, 3).map((article) => (
              <a
                key={article.id}
                href={`/journal/${encodeURIComponent(article.slug)}`}
                className="home-story-card"
              >
                {getCmsImageUrl(article.data["imageUrl"]) && (
                  <figure className="home-story-cover">
                    <img
                      src={getCmsImageUrl(article.data["imageUrl"])}
                      alt={getRecordText(article, "imageAlt", "")}
                      loading="lazy"
                    />
                  </figure>
                )}
                <span>{getRecordText(article, "category", "Ikamba Journal")}</span>
                <h3>{getRecordText(article, "title", article.slug)}</h3>
                <p>{getRecordText(article, "excerpt", "")}</p>
                <strong>
                  {tx("home.04c5d2", "Read story ")}<ArrowRight size={16} />
                </strong>
              </a>
            ))}
          </div>
        </section>
      )}

      {testimonials && cms.testimonials.length > 0 && (
        <section className="home-testimonials-section">
          <p className="section-kicker">{getRecordText(testimonials, "eyebrow", "")}</p>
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

      <SiteClosing page="home" settings={cms.settings} />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}

function AnimatedImpactValue({ value }: { value: string }) {
  const [displayValue, setDisplayValue] = useState(value);
  const valueRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const match = value.match(/^([^0-9]*)([\d,]+)(.*)$/);
    const element = valueRef.current;
    if (!match || !element) return;
    const prefix = match[1] ?? "";
    const target = Number((match[2] ?? "").replaceAll(",", ""));
    const suffix = match[3] ?? "";
    if (!Number.isFinite(target)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayValue(value);
      return;
    }

    let frame = 0;
    let observer: IntersectionObserver | undefined;
    const startAnimation = () => {
      const startedAt = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - startedAt) / 1100);
        const eased = 1 - (1 - progress) ** 3;
        const current = Math.round(target * eased);
        setDisplayValue(
          progress >= 1 ? value : `${prefix}${current.toLocaleString("en-US")}${suffix}`,
        );
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          observer?.disconnect();
          startAnimation();
        },
        { threshold: 0.35 },
      );
      observer.observe(element);
    } else {
      startAnimation();
    }
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={valueRef} aria-label={value}>
      {displayValue}
    </span>
  );
}
