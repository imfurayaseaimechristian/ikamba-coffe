import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import officialLightLogo from "@/assets/official-logo-light.png";
import officialDarkLogo from "@/assets/official-logo-dark.png";
import { CmsBodyContent } from "@/components/CmsBodyContent";
import { getCmsImageUrl } from "@/lib/cms-media";
import { IkambaAssistant } from "@/components/IkambaAssistant";
import { trackPublicPageView } from "@/lib/cms-server";
import { serviceLinks } from "@/lib/coffee-catalog";
import type { AnalyticsDevice, CmsRecord } from "@/lib/cms-types";
import { textData, tx } from "@/lib/site-text";

const defaultLinks = textData("site.defaultLinks", [
  { label: "Origin", to: "/origin" },
  { label: "Journey", to: "/journey" },
  { label: "Coffee", to: "/coffee" },
  { label: "About", to: "/about" },
  { label: "Partnerships", to: "/partnerships" },
  { label: "Services", to: "/services" },
  { label: "Media", to: "/media" },
] as const);
const allowedHrefs = [
  "/origin",
  "/journey",
  "/coffee",
  "/about",
  "/partnerships",
  "/services",
  "/media",
  "/partner-with-us",
] as const;

function isAllowedHref(value: string): value is (typeof allowedHrefs)[number] {
  return allowedHrefs.some((href) => href === value);
}

function getAnalyticsDevice(width: number): AnalyticsDevice {
  if (width < 768) return "phone";
  if (width < 1024) return "tablet";
  return "desktop";
}

function getNavigationLinks(record: CmsRecord | null | undefined) {
  const items = record?.data["items"];
  if (!Array.isArray(items)) return defaultLinks;
  const supportedItems = items.flatMap((item) => {
    if (typeof item !== "object" || item === null || Array.isArray(item)) return [];
    if (!("label" in item) || !("href" in item)) return [];
    const label = item["label"];
    const to = item["href"];
    if (typeof label !== "string" || typeof to !== "string" || !isAllowedHref(to)) return [];
    const visible = !("visible" in item) || item["visible"] !== false;
    return [{ label, to, visible }];
  });
  if (!supportedItems.length) return defaultLinks;
  const links = supportedItems
    .filter((item) => item.visible)
    .map(({ label, to }) => ({ label, to }));
  return links;
}

const footerTickerItems = textData("site.footerTickerItems", [
  "Grown in Rwanda",
  "Gitesi washing station",
  "Karongi District",
  "1,750–1,800 m altitude",
  "100% Arabica",
  "From crop to final pack",
]);

const mediaLinks = textData("site.mediaLinks", [
  { view: "blog", label: "Blog · Stories" },
  { view: "gallery", label: "Gallery · Moments" },
] as const);

const aboutLinks = textData("site.aboutLinks", [
  { section: "story", label: "Our story" },
  { section: "team", label: "Our team" },
  { section: "values", label: "Core values" },
] as const);

/** Scrolls to an About section; used when the link is clicked while already on /about. */
function scrollToAboutSection(section: string) {
  window.setTimeout(() => {
    document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 60);
}

export function SiteHeader({ navigation }: { navigation?: CmsRecord | null | undefined }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const links = getNavigationLinks(navigation);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void trackPublicPageView({
        data: { path: pathname, device: getAnalyticsDevice(window.innerWidth) },
      }).catch((error: unknown) => console.error("Could not record this page view.", error));
    }, 150);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    let frame = 0;
    const updateScrollState = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 40);
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0;
        progressRef.current?.style.setProperty("--scroll-progress", progress.toFixed(4));
      });
    };
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={`site-header${scrolled ? " is-scrolled" : ""}${open ? " is-menu-open" : ""}`}
    >
      <span className="scroll-progress" ref={progressRef} aria-hidden="true" />
      <div className="site-header-inner">
        <Link to="/" className="brand-link" aria-label="Ikamba Coffee home">
          <img className="brand-logo-on-light" src={officialLightLogo} alt="Ikamba Coffee" />
          <img className="brand-logo-on-dark" src={officialDarkLogo} alt="" aria-hidden="true" />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link
            to="/"
            className={`home-nav-link ${pathname === "/" ? "active" : ""}`}
            aria-current={pathname === "/" ? "page" : undefined}
          >
            {tx("site.70f8bb", "Home")}</Link>
          <span className="nav-divider" />
          {links.map((link) =>
            link.to === "/services" ? (
              <details
                key={link.to}
                className={`nav-dropdown${pathname === link.to || pathname.startsWith("/services/") ? " active" : ""}`}
                onMouseEnter={(event) => {
                  event.currentTarget.open = true;
                }}
                onMouseLeave={(event) => {
                  if (!event.currentTarget.contains(document.activeElement)) {
                    event.currentTarget.open = false;
                  }
                }}
                onBlur={(event) => {
                  if (
                    !(event.relatedTarget instanceof Node) ||
                    !event.currentTarget.contains(event.relatedTarget)
                  ) {
                    event.currentTarget.open = false;
                  }
                }}
              >
                <summary aria-label="Browse services">
                  {link.label}
                  <ChevronDown size={13} aria-hidden="true" />
                </summary>
                <div className="nav-dropdown-menu">
                  <Link to="/services">{tx("site.53840e", "All services")}</Link>
                  {serviceLinks.map((service) => (
                    <Link
                      key={service.slug}
                      to="/$"
                      params={{ _splat: `services/${service.slug}` }}
                    >
                      {service.title}
                    </Link>
                  ))}
                </div>
              </details>
            ) : link.to === "/about" ? (
              <details
                key={link.to}
                className={`nav-dropdown${pathname === link.to ? " active" : ""}`}
                onMouseEnter={(event) => {
                  event.currentTarget.open = true;
                }}
                onMouseLeave={(event) => {
                  if (!event.currentTarget.contains(document.activeElement)) {
                    event.currentTarget.open = false;
                  }
                }}
                onBlur={(event) => {
                  if (
                    !(event.relatedTarget instanceof Node) ||
                    !event.currentTarget.contains(event.relatedTarget)
                  ) {
                    event.currentTarget.open = false;
                  }
                }}
              >
                <summary aria-label="Browse about sections">
                  {link.label}
                  <ChevronDown size={13} aria-hidden="true" />
                </summary>
                <div className="nav-dropdown-menu">
                  {aboutLinks.map((item) => (
                    <Link
                      key={item.section}
                      to="/about"
                      hash={item.section}
                      onClick={(event) => {
                        event.currentTarget.closest("details")?.removeAttribute("open");
                        if (pathname === "/about") scrollToAboutSection(item.section);
                      }}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </details>
            ) : link.to === "/media" ? (
              <details
                key={link.to}
                className={`nav-dropdown${pathname === link.to ? " active" : ""}`}
                onMouseEnter={(event) => {
                  event.currentTarget.open = true;
                }}
                onMouseLeave={(event) => {
                  if (!event.currentTarget.contains(document.activeElement)) {
                    event.currentTarget.open = false;
                  }
                }}
                onBlur={(event) => {
                  if (
                    !(event.relatedTarget instanceof Node) ||
                    !event.currentTarget.contains(event.relatedTarget)
                  ) {
                    event.currentTarget.open = false;
                  }
                }}
              >
                <summary aria-label="Browse media">
                  {link.label}
                  <ChevronDown size={13} aria-hidden="true" />
                </summary>
                <div className="nav-dropdown-menu">
                  <Link to="/media" search={{ view: "blog" }}>
                    {tx("site.467198", "All media")}</Link>
                  {mediaLinks.map((item) => (
                    <Link key={item.view} to="/media" search={{ view: item.view }}>
                      {item.label}
                    </Link>
                  ))}
                </div>
              </details>
            ) : (
              <Link
                key={link.to}
                to={link.to}
                className={pathname === link.to ? "active" : ""}
                aria-current={pathname === link.to ? "page" : undefined}
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>
        <div className="header-actions">
          <Link to="/partner-with-us" className="header-contact">
            <span>{tx("site.d2def7", "Partner with us")}</span>
            <ArrowUpRight size={15} />
          </Link>
          <button
            className="mobile-toggle"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle navigation"
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="mobile-nav-shell">
          <p>
            {tx("site.67d136", "Navigate the Ikamba story ")}<ArrowDownRight size={14} />
          </p>
          <nav className="mobile-nav" aria-label="Mobile navigation">
            <Link
              to="/"
              className={pathname === "/" ? "active" : ""}
              onClick={() => setOpen(false)}
              aria-current={pathname === "/" ? "page" : undefined}
            >
              {tx("site.70f8bb", "Home")}<ArrowUpRight size={18} />
            </Link>
            {links.map((link) =>
              link.to === "/services" ? (
                <details
                  key={link.to}
                  className={`mobile-nav-dropdown${pathname === link.to || pathname.startsWith("/services/") ? " active" : ""}`}
                >
                  <summary>
                    <span>{link.label}</span>
                    <ChevronDown size={18} aria-hidden="true" />
                  </summary>
                  <div>
                    <Link to="/services" onClick={() => setOpen(false)}>
                      {tx("site.53840e", "All services")}</Link>
                    {serviceLinks.map((service) => (
                      <Link
                        key={service.slug}
                        to="/$"
                        params={{ _splat: `services/${service.slug}` }}
                        onClick={() => setOpen(false)}
                      >
                        {service.title}
                      </Link>
                    ))}
                  </div>
                </details>
              ) : link.to === "/about" ? (
                <details
                  key={link.to}
                  className={`mobile-nav-dropdown${pathname === link.to ? " active" : ""}`}
                >
                  <summary>
                    <span>{link.label}</span>
                    <ChevronDown size={18} aria-hidden="true" />
                  </summary>
                  <div>
                    {aboutLinks.map((item) => (
                      <Link
                        key={item.section}
                        to="/about"
                        hash={item.section}
                        onClick={() => {
                          setOpen(false);
                          if (pathname === "/about") scrollToAboutSection(item.section);
                        }}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </details>
              ) : link.to === "/media" ? (
                <details
                  key={link.to}
                  className={`mobile-nav-dropdown${pathname === link.to ? " active" : ""}`}
                >
                  <summary>
                    <span>{link.label}</span>
                    <ChevronDown size={18} aria-hidden="true" />
                  </summary>
                  <div>
                    <Link to="/media" search={{ view: "blog" }} onClick={() => setOpen(false)}>
                      {tx("site.467198", "All media")}</Link>
                    {mediaLinks.map((item) => (
                      <Link
                        key={item.view}
                        to="/media"
                        search={{ view: item.view }}
                        onClick={() => setOpen(false)}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </details>
              ) : (
                <Link
                  key={link.to}
                  to={link.to}
                  className={pathname === link.to ? "active" : ""}
                  onClick={() => setOpen(false)}
                  aria-current={pathname === link.to ? "page" : undefined}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight size={18} />
                </Link>
              ),
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

export function SiteFooter({
  navigation,
  settingsRecord,
}: {
  navigation?: CmsRecord | null | undefined;
  settingsRecord?: CmsRecord | null | undefined;
}) {
  const links = getNavigationLinks(navigation);
  const settings = settingsRecord?.data;
  const footerDescription =
    typeof settings?.["footerDescription"] === "string"
      ? settings["footerDescription"]
      : "Rwandan coffee, carefully grown and crafted from farm to final pack.";
  const footerTagline =
    typeof settings?.["footerTagline"] === "string"
      ? settings["footerTagline"]
      : "From Rwanda, with care";
  const contactEmail =
    typeof settings?.["contactEmail"] === "string"
      ? settings["contactEmail"]
      : "info@ikambacoffee.com";
  const socialLink = settings?.["socialLinks"];
  const socialUrl =
    typeof socialLink === "string" && /^https:\/\//i.test(socialLink.trim())
      ? socialLink.trim()
      : "";
  return (
    <>
      <IkambaAssistant />
      <footer className="site-footer">
        <div className="footer-ticker" aria-hidden="true">
          <div className="footer-ticker-track">
            {[0, 1].map((copy) => (
              <span key={copy}>
                {footerTickerItems.map((item) => (
                  <span key={item}>
                    {item}
                    <i />
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
        <div className="site-footer-grid">
          <div>
            <div className="footer-brand">
              <img src={officialDarkLogo} alt="Ikamba Coffee" className="footer-logo" />
              <span>{footerTagline}</span>
            </div>
            <p>{footerDescription}</p>
          </div>
          <div className="footer-links">
            <span>{tx("site.b965ae", "Explore")}</span>
            {links.map((link) => (
              <Link key={link.to} to={link.to}>
                {link.label}
              </Link>
            ))}
          </div>
          <div className="footer-links">
            <span>{tx("site.b65463", "Connect")}</span>
            <Link to="/partner-with-us">{tx("site.d2def7", "Partner with us")}</Link>
            <a href={`mailto:${contactEmail}`}>{tx("site.7f5590", "Email Ikamba")}</a>
            {socialUrl && (
              <a href={socialUrl} target="_blank" rel="noreferrer">
                {tx("site.a28e4b", "Follow Ikamba")}</a>
            )}
            <Link to="/admin">{tx("site.4e7afe", "Admin")}</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {tx("site.1ae98b", " Ikamba Coffee · Rwanda")}</span>
          <span>
            <i />
            {tx("site.3ef886", "Developed by")}{" "}
            <a href="https://enoveta.com/" target="_blank" rel="noreferrer">
              Enoveta
            </a>
          </span>
        </div>
      </footer>
    </>
  );
}

export function PageContentSections({
  sections,
  pageSlug,
}: {
  sections: CmsRecord[];
  pageSlug: string;
}) {
  const defaultImages: Record<string, string> = {
    "home-origin-story": "/images/photos/blossom-hillside.jpg",
    "home-coffee-formats": "/images/ikamba/roast-levels-lineup.jpg",
    "origin-growing-conditions": "/images/photos/hillside-rows.jpg",
    "origin-people-and-harvest": "/images/photos/hands-harvesting.jpg",
    "origin-careful-selection": "/images/photos/hands-harvesting.jpg",
    "journey-connected-craft": "/images/photos/green-to-roasted-hands.jpg",
    "journey-ready-for-market": "/images/ikamba/roast-levels-jars.jpg",
    "journey-cherry-to-bean": "/images/photos/flower-to-cup.jpg",
    "coffee-choose-a-format": "/images/ikamba/roast-levels-green-beans.jpg",
    "coffee-market-ready": "/images/photos/espresso-pour.jpg",
    "coffee-from-origin-to-format": "/images/coffee/rwanda-drying-beds.jpg",
    "partnerships-market-fit": "/images/ikamba/team-expo-booth-2.jpg",
    "partnerships-origin-connection": "/images/photos/cherries-branch.jpg",
    "partnerships-built-on-clarity": "/images/ikamba/team-meeting.jpg",
    "partner-with-us-what-to-share": "/images/ikamba/team-meeting-2.jpg",
    "partner-with-us-next-steps": "/images/ikamba/partnership-handshake-2.jpg",
    "partner-with-us-how-we-respond": "/images/photos/green-beans-basket.jpg",
    "about-why-origin": "/images/photos/mountain-coffee-farm.jpg",
    "about-people-and-care": "/images/photos/hands-harvesting.jpg",
    "about-made-to-be-shared": "/images/ikamba/partnership-handshake.jpg",
  };
  const defaultImageAltTexts: Record<string, string> = {
    "home-origin-story": tx("site.9e07af", "Coffee plants in white blossom on a highland hillside"),
    "home-coffee-formats": tx("site.a95205", "Ikamba coffee from green beans to light, medium and dark roasts, with retail packs behind"),
    "origin-growing-conditions": tx("site.e1f4c6", "Rows of coffee plants on a hillside below the mountains"),
    "origin-people-and-harvest": tx("site.7003aa", "Hands harvesting ripe coffee cherries from the branch"),
    "origin-careful-selection": tx("site.40aeca", "Ripe red coffee cherries on the branch, with a green hillside behind"),
    "journey-connected-craft": tx("site.3cf582", "Green and roasted coffee beans passed from hand to hand"),
    "journey-ready-for-market": tx("site.ddd6f1", "Ikamba dark, medium and light roast jars beside a dish of green coffee"),
    "journey-cherry-to-bean": tx("site.fbd5f5", "The life of coffee, from blossom and cherry to bean and cup"),
    "coffee-choose-a-format": tx("site.0aaaf4", "Green coffee beans in front of Ikamba light, medium and dark roast jars"),
    "coffee-market-ready": tx("site.3c32de", "Espresso pouring into a cup"),
    "coffee-from-origin-to-format": tx("site.592d43", "Coffee drying on raised beds in Rwanda"),
    "partnerships-market-fit": tx("site.ik01a1", "The Ikamba team presenting coffee to buyers at a Rwanda Coffee exhibition"),
    "partnerships-origin-connection": tx("site.4ff5fa", "Ripe and ripening coffee cherries on the branch"),
    "partnerships-built-on-clarity": tx("site.ik01a2", "The Ikamba team in a partnership meeting"),
    "partner-with-us-what-to-share": tx("site.ik01a3", "The Ikamba team discussing a new partnership"),
    "partner-with-us-next-steps": tx("site.ik01a5", "Ikamba and partners joining hands over a new agreement"),
    "partner-with-us-how-we-respond": tx("site.127651", "Raw green coffee beans in a woven basket"),
    "about-why-origin": tx("site.d9a5f1", "Coffee shrubs with ripe cherries on a mountain hillside farm"),
    "about-people-and-care": tx("site.7003aa", "Hands harvesting ripe coffee cherries from the branch"),
    "about-made-to-be-shared": tx("site.ik01a4", "The Ikamba team receiving a certificate at a Rwanda Coffee showcase"),
  };
  const defaultLayouts: Record<string, string> = {
    "home-origin-story": "editorial",
    "home-coffee-formats": "reverse",
    "origin-growing-conditions": "feature",
    "origin-people-and-harvest": "reverse",
    "origin-careful-selection": "panel",
    "journey-connected-craft": "panel",
    "journey-ready-for-market": "split",
    "journey-cherry-to-bean": "editorial",
    "coffee-choose-a-format": "reverse",
    "coffee-market-ready": "panel",
    "coffee-from-origin-to-format": "feature",
    "partnerships-market-fit": "editorial",
    "partnerships-origin-connection": "panel",
    "partnerships-built-on-clarity": "reverse",
    "partner-with-us-what-to-share": "panel",
    "partner-with-us-next-steps": "editorial",
    "partner-with-us-how-we-respond": "feature",
    "about-why-origin": "feature",
    "about-people-and-care": "editorial",
    "about-made-to-be-shared": "panel",
  };
  const supportedLayouts = ["split", "reverse", "feature", "editorial", "panel"] as const;
  const visibleSections = sections
    .filter((section) => section.data["pageSlug"] === pageSlug && section.data["managed"] !== true)
    .sort((left, right) => {
      const leftOrder =
        typeof left.data["position"] === "number" ? left.data["position"] : Number.MAX_SAFE_INTEGER;
      const rightOrder =
        typeof right.data["position"] === "number"
          ? right.data["position"]
          : Number.MAX_SAFE_INTEGER;
      return leftOrder - rightOrder || left.slug.localeCompare(right.slug);
    });
  if (!visibleSections.length) return null;
  return (
    <>
      {visibleSections.map((section) => {
        const savedImage = getCmsImageUrl(section.data["imageUrl"]);
        const image = savedImage ?? defaultImages[section.slug];
        const savedImageAlt =
          typeof section.data["imageAlt"] === "string" ? section.data["imageAlt"] : "";
        const imageAlt = savedImage
          ? savedImageAlt
          : (defaultImageAltTexts[section.slug] ?? savedImageAlt);
        const title =
          typeof section.data["title"] === "string" ? section.data["title"] : section.slug;
        const body = section.data["body"];
        const savedLayout = section.data["layout"];
        const layout =
          typeof savedLayout === "string" &&
          supportedLayouts.some((supportedLayout) => supportedLayout === savedLayout)
            ? savedLayout
            : (defaultLayouts[section.slug] ?? "split");
        const imageCredit =
          typeof section.data["imageCredit"] === "string" ? section.data["imageCredit"] : "";
        return (
          <section
            className={`cms-public-section cms-layout-${layout}${image ? "" : " cms-no-image"}`}
            data-section-slug={section.slug}
            key={section.id}
          >
            {image && (
              <figure>
                <img src={image} alt={imageAlt} loading="lazy" />
                {imageCredit && <figcaption>{imageCredit}</figcaption>}
              </figure>
            )}
            <div>
              {typeof section.data["eyebrow"] === "string" && (
                <p className="section-kicker">{section.data["eyebrow"]}</p>
              )}
              <h2>{title}</h2>
              <CmsBodyContent value={body} variant="section" />
            </div>
          </section>
        );
      })}
    </>
  );
}

export function RouteUnavailable({
  navigation,
  settingsRecord,
}: {
  navigation?: CmsRecord | null;
  settingsRecord?: CmsRecord | null;
}) {
  return (
    <main className="site-page inner-page">
      <SiteHeader navigation={navigation} />
      <section className="cms-public-not-found">
        <span>{tx("site.b46d9b", "IKAMBA COFFEE")}</span>
        <h1>{tx("site.8bd1de", "This page is not available")}</h1>
        <p>{tx("site.46728c", "It may be a draft, unpublished, or no longer part of our story.")}</p>
        <Link to="/">{tx("site.58e592", "Return to the homepage")}</Link>
      </section>
      <SiteFooter navigation={navigation} settingsRecord={settingsRecord} />
    </main>
  );
}
