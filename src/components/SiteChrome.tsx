import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import officialLightLogo from "@/assets/official-logo-light.png";
import officialDarkLogo from "@/assets/official-logo-dark.png";
import { CmsBodyContent } from "@/components/CmsBodyContent";
import { getCmsImageUrl } from "@/lib/cms-media";
import { IkambaAssistant } from "@/components/IkambaAssistant";
import { trackPublicPageView } from "@/lib/cms-server";
import { serviceLinks } from "@/lib/coffee-catalog";
import type { AnalyticsDevice, CmsRecord } from "@/lib/cms-types";

const defaultLinks = [
  { label: "Origin", to: "/origin" },
  { label: "Journey", to: "/journey" },
  { label: "Coffee", to: "/coffee" },
  { label: "About", to: "/about" },
  { label: "Partnerships", to: "/partnerships" },
  { label: "Services", to: "/services" },
  { label: "Media", to: "/media" },
] as const;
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

export function SiteHeader({ navigation }: { navigation?: CmsRecord | null | undefined }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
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
    const updateScrollState = () => setScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="site-header-inner">
        <Link to="/" className="brand-link" aria-label="Ikamba Coffee home">
          <img src={officialLightLogo} alt="Ikamba Coffee" />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link
            to="/"
            className={`home-nav-link ${pathname === "/" ? "active" : ""}`}
            aria-current={pathname === "/" ? "page" : undefined}
          >
            Home
          </Link>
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
                  <Link to="/services">All services</Link>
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
            <span>Partner with us</span>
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
            Navigate the Ikamba story <ArrowDownRight size={14} />
          </p>
          <nav className="mobile-nav" aria-label="Mobile navigation">
            <Link
              to="/"
              className={pathname === "/" ? "active" : ""}
              onClick={() => setOpen(false)}
              aria-current={pathname === "/" ? "page" : undefined}
            >
              Home
              <ArrowUpRight size={18} />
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
                      All services
                    </Link>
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
      : "From Rwanda, with care.";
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
        <div className="site-footer-grid">
          <div>
            <div className="footer-brand">
              <img src={officialDarkLogo} alt="Ikamba Coffee" className="footer-logo" />
              <span>{footerTagline}</span>
            </div>
            <p>{footerDescription}</p>
          </div>
          <div className="footer-links">
            <span>Explore</span>
            {links.map((link) => (
              <Link key={link.to} to={link.to}>
                {link.label}
              </Link>
            ))}
          </div>
          <div className="footer-links">
            <span>Connect</span>
            <Link to="/partner-with-us">Partner with us</Link>
            <a href={`mailto:${contactEmail}`}>Email Ikamba</a>
            {socialUrl && (
              <a href={socialUrl} target="_blank" rel="noreferrer">
                Follow Ikamba
              </a>
            )}
            <Link to="/admin">Admin</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Ikamba Coffee · Rwanda</span>
          <span>
            <i />
            Grown with purpose · Crafted at origin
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
    "home-origin-story": "/images/coffee/rwanda-coffee-hills.jpg",
    "home-coffee-formats": "/images/coffee/coffee-cherry-sorting.jpg",
    "origin-growing-conditions": "/images/coffee/rwanda-coffee-hills.jpg",
    "origin-people-and-harvest": "/images/coffee/rwanda-coffee-harvest.jpg",
    "origin-careful-selection": "/images/coffee/coffee-cherry-sorting.jpg",
    "journey-connected-craft": "/images/coffee/coffee-cherry-sorting.jpg",
    "journey-ready-for-market": "/images/coffee/rwanda-drying-beds.jpg",
    "journey-cherry-to-bean": "/images/coffee/coffee-cherries-hands.jpg",
    "coffee-choose-a-format": "/images/coffee/rwanda-coffee-harvest.jpg",
    "coffee-market-ready": "/images/coffee/coffee-cherry-sorting.jpg",
    "coffee-from-origin-to-format": "/images/coffee/rwanda-drying-beds.jpg",
    "partnerships-market-fit": "/images/coffee/coffee-cherry-sorting.jpg",
    "partnerships-origin-connection": "/images/coffee/rwanda-coffee-hills.jpg",
    "partnerships-built-on-clarity": "/images/coffee/rwanda-drying-beds.jpg",
    "partner-with-us-what-to-share": "/images/coffee/coffee-cherries-hands.jpg",
    "partner-with-us-next-steps": "/images/coffee/rwanda-coffee-harvest.jpg",
    "partner-with-us-how-we-respond": "/images/coffee/rwanda-drying-beds.jpg",
    "about-why-origin": "/images/coffee/rwanda-coffee-hills.jpg",
    "about-people-and-care": "/images/coffee/coffee-cherry-sorting.jpg",
    "about-made-to-be-shared": "/images/coffee/rwanda-drying-beds.jpg",
  };
  const defaultImageAltTexts: Record<string, string> = {
    "home-origin-story": "Coffee plants growing across Rwanda's green hills",
    "home-coffee-formats": "Coffee cherries being sorted after harvest",
    "origin-growing-conditions": "Coffee plants growing across Rwanda's green hills",
    "origin-people-and-harvest": "Coffee cherries gathered after harvest in Rwanda",
    "origin-careful-selection": "Coffee cherries being sorted by hand",
    "journey-connected-craft": "Coffee cherries being sorted with care",
    "journey-ready-for-market": "Coffee drying on raised beds in Rwanda",
    "journey-cherry-to-bean": "Freshly picked coffee cherries held carefully at harvest",
    "coffee-choose-a-format": "Rwandan coffee cherries gathered for harvest",
    "coffee-market-ready": "Coffee cherries being sorted before preparation",
    "coffee-from-origin-to-format": "Coffee carefully laid out to dry after harvest",
    "partnerships-market-fit": "Coffee cherries being sorted for partner markets",
    "partnerships-origin-connection": "Coffee plants growing across Rwanda's green hills",
    "partnerships-built-on-clarity": "Coffee drying at a Rwandan coffee station",
    "partner-with-us-what-to-share": "Freshly picked coffee cherries held carefully at harvest",
    "partner-with-us-next-steps": "Coffee cherries gathered after harvest in Rwanda",
    "partner-with-us-how-we-respond": "Coffee beds prepared for the next stage of processing",
    "about-why-origin": "Green coffee plants following the hills of Rwanda",
    "about-people-and-care": "Coffee cherries being sorted by hand after harvest",
    "about-made-to-be-shared": "Coffee drying in the open air on raised beds in Rwanda",
  };
  const defaultLayouts: Record<string, string> = {
    "home-origin-story": "editorial",
    "home-coffee-formats": "reverse",
    "origin-growing-conditions": "feature",
    "origin-people-and-harvest": "reverse",
    "origin-careful-selection": "panel",
    "journey-connected-craft": "panel",
    "journey-ready-for-market": "feature",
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
        <span>IKAMBA COFFEE</span>
        <h1>This page is not available.</h1>
        <p>It may be a draft, unpublished, or no longer part of our story.</p>
        <Link to="/">Return to the homepage</Link>
      </section>
      <SiteFooter navigation={navigation} settingsRecord={settingsRecord} />
    </main>
  );
}
