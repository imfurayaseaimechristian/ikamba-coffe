import { useEffect } from "react";

/**
 * Elements that fade/slide in as they enter the viewport. The page hero
 * (first section) is excluded: it has its own load-in animation.
 * Content is only hidden once JavaScript has marked it, so server-rendered
 * pages stay fully visible without JS.
 */
const REVEAL_SELECTOR = [
  ".site-page > section:not(:first-of-type) > *",
  ".site-page > nav:not(:first-child)",
  ".site-footer-grid > *",
  ".overview-card",
  ".org-branch",
  ".org-members > li",
  ".origin-spec-card",
  ".coffee-style-card",
  ".impact-card",
  ".market-product",
  ".home-story-card",
  ".home-testimonials-grid > figure",
  ".coffee-collection-card",
  ".coffee-type-card",
  ".journey-timeline li",
  ".journey-timeline article",
  ".origin-facts article",
  ".services-grid > *",
  ".services-market",
  ".partner-concept-card",
  ".about-principle-card",
  ".about-team-view > section > *",
  ".team-circle-card",
  ".team-founder-facts > div",
  ".cms-public-section > figure",
  ".cms-public-section > div",
].join(",");

const STAGGER_LIMIT = 6;

export function useScrollReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const finish = (element: HTMLElement) => {
      element.dataset["reveal"] = "in";
      // Drop the reveal styling once the transition is over so hover effects
      // and other transitions are not delayed by the stagger.
      window.setTimeout(() => {
        delete element.dataset["reveal"];
        element.style.removeProperty("--reveal-i");
      }, 1400);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          finish(entry.target as HTMLElement);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );

    const seen = new WeakSet<Element>();
    const prime = () => {
      const elements = document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR);
      elements.forEach((element) => {
        if (seen.has(element)) return;
        seen.add(element);
        // Skip anything that is already on screen when the page first paints.
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) return;
        const siblings = element.parentElement
          ? Array.from(element.parentElement.children).filter((child) =>
              child.matches(REVEAL_SELECTOR),
            )
          : [];
        const index = Math.max(0, siblings.indexOf(element)) % STAGGER_LIMIT;
        element.style.setProperty("--reveal-i", String(index));
        element.dataset["reveal"] = "pending";
        observer.observe(element);
      });
    };

    let scheduled = 0;
    const schedulePrime = () => {
      cancelAnimationFrame(scheduled);
      scheduled = requestAnimationFrame(prime);
    };
    const mutations = new MutationObserver(schedulePrime);
    // Wait until the page (and lazily loaded route) has hydrated before
    // touching any server-rendered element, to avoid hydration mismatches.
    let startTimer = 0;
    const start = () => {
      startTimer = window.setTimeout(() => {
        prime();
        mutations.observe(document.body, { childList: true, subtree: true });
      }, 350);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      window.removeEventListener("load", start);
      window.clearTimeout(startTimer);
      cancelAnimationFrame(scheduled);
      mutations.disconnect();
      observer.disconnect();
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
        delete element.dataset["reveal"];
      });
    };
  }, []);
}
