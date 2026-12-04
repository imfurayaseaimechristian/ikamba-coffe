import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import officialLightLogo from "@/assets/official-logo-light.png";
import officialDarkLogo from "@/assets/official-logo-dark.png";
import { getCmsImageUrl } from "@/lib/cms-media";
import { IkambaAssistant } from "@/components/IkambaAssistant";
import { trackPublicPageView } from "@/lib/cms-server";
import type { AnalyticsDevice, CmsRecord } from "@/lib/cms-types";

const defaultLinks = [
  { label: "Origin", to: "/origin" },
  { label: "Journey", to: "/journey" },
  { label: "Coffee", to: "/coffee" },
  { label: "Partnerships", to: "/partnerships" },
] as const;
const allowedHrefs = [
  "/origin",
  "/journey",
  "/coffee",
  "/partnerships",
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
          {links.map((link, index) => (
            <Link
              key={link.to}
              to={link.to}
              className={pathname === link.to ? "active" : ""}
              aria-current={pathname === link.to ? "page" : undefined}
            >
              <span className="nav-index">0{index + 1}</span>
              {link.label}
            </Link>
          ))}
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
            {links.map((link, index) => (
              <Link
                key={link.to}
                to={link.to}
                className={pathname === link.to ? "active" : ""}
                onClick={() => setOpen(false)}
                aria-current={pathname === link.to ? "page" : undefined}
              >
                <span>
                  <small>0{index + 1}</small>
                  {link.label}
                </span>
                <ArrowUpRight size={18} />
              </Link>
            ))}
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
  const visibleSections = sections
    .filter((section) => section.data["pageSlug"] === pageSlug)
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
        const image = getCmsImageUrl(section.data["imageUrl"]);
        const title =
          typeof section.data["title"] === "string" ? section.data["title"] : section.slug;
        const body = typeof section.data["body"] === "string" ? section.data["body"] : "";
        return (
          <section className="cms-public-section" key={section.id}>
            {image && <img src={image} alt="" loading="lazy" />}
            <div>
              {typeof section.data["eyebrow"] === "string" && (
                <p className="section-kicker">{section.data["eyebrow"]}</p>
              )}
              <h2>{title}</h2>
              {body
                .split(/\n{2,}/)
                .filter(Boolean)
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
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
