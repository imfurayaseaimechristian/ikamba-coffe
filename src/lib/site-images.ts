import { getCmsImageUrl } from "./cms-media";
import type { CmsJson, CmsRecord } from "./cms-types";

/**
 * Fixed image slots: pictures that are part of a page's design rather than a
 * content record. Their replacements are saved in the global settings record
 * under `siteImages` so the admin dashboard can change every image on the site.
 */
export type SiteImageSlot = {
  key: string;
  page: string;
  label: string;
  defaultUrl: string;
  alt: string;
};

export const siteImageSlots: SiteImageSlot[] = [
  { key: "media.gallery-1", page: "/media", label: "Gallery photo 1 · Origin · Highlands", defaultUrl: "/images/photos/mountain-coffee-farm.jpg", alt: "Coffee shrubs with ripe cherries on a mountain hillside farm" },
  { key: "media.gallery-2", page: "/media", label: "Gallery photo 2 · Season · Blossom", defaultUrl: "/images/photos/blossom-hillside.jpg", alt: "Coffee plants in white blossom" },
  { key: "media.gallery-3", page: "/media", label: "Gallery photo 3 · Harvest · People", defaultUrl: "/images/photos/hand-picking.jpg", alt: "A hand picking ripe red coffee cherries" },
  { key: "media.gallery-4", page: "/media", label: "Gallery photo 4 · Processing · Water", defaultUrl: "/images/photos/cherries-soaking.jpg", alt: "Coffee cherries soaking in a wooden washing channel" },
  { key: "media.gallery-5", page: "/media", label: "Gallery photo 5 · Drying · Patience", defaultUrl: "/images/coffee/rwanda-drying-beds.jpg", alt: "Coffee drying on raised beds in the sun" },
  { key: "media.gallery-6", page: "/media", label: "Gallery photo 6 · Green · Graded", defaultUrl: "/images/photos/green-beans-basket.jpg", alt: "Raw green coffee beans in a woven basket" },
  { key: "media.gallery-7", page: "/media", label: "Gallery photo 7 · Roast · Craft", defaultUrl: "/images/ikamba/roaster-at-work.jpg", alt: "An Ikamba roaster beside the coffee roaster" },
  { key: "media.gallery-8", page: "/media", label: "Gallery photo 8 · Cup · Shared", defaultUrl: "/images/photos/espresso-pour.jpg", alt: "Espresso pouring into a cup" },
  { key: "profile.cover", page: "/company-profile", label: "Cover background", defaultUrl: "/images/photos/mountain-coffee-farm.jpg", alt: "" },
  { key: "profile.overview", page: "/company-profile", label: "Company overview photo", defaultUrl: "/images/photos/blossom-hillside.jpg", alt: "Coffee plants in white blossom on a highland hillside" },
  { key: "profile.story", page: "/company-profile", label: "Our story photo", defaultUrl: "/images/photos/green-to-roasted-hands.jpg", alt: "Green and roasted coffee beans passed from hand to hand" },
  { key: "profile.products-cover", page: "/company-profile", label: "Products chapter background", defaultUrl: "/images/photos/cherries-branch.jpg", alt: "" },
  { key: "profile.product-green", page: "/company-profile", label: "Product · Green coffee beans", defaultUrl: "/images/photos/green-beans-basket.jpg", alt: "Raw green coffee beans in a woven basket" },
  { key: "profile.product-roasted", page: "/company-profile", label: "Product · Roasted coffee beans", defaultUrl: "/images/photos/roasted-scoops.jpg", alt: "Roasted coffee beans in a burlap sack with metal scoops" },
  { key: "profile.product-ground", page: "/company-profile", label: "Product · Roasted ground coffee", defaultUrl: "/images/photos/beans-and-grounds.jpg", alt: "Coffee beans, fresh grounds and a finished cup" },
  { key: "profile.farmers", page: "/company-profile", label: "Farmers & community photo", defaultUrl: "/images/photos/hand-picking.jpg", alt: "A hand picking ripe red coffee cherries" },
  { key: "profile.contact-cover", page: "/company-profile", label: "Contact chapter background", defaultUrl: "/images/hero/mountain-coffee-farm.jpg", alt: "" },
  ...(
    [
      ["home", "/", "/images/photos/espresso-pour.jpg"],
      ["origin", "/origin", "/images/photos/hand-picking.jpg"],
      ["journey", "/journey", "/images/photos/beans-in-sack.jpg"],
      ["coffee", "/coffee", "/images/photos/roasted-scoops.jpg"],
      ["about", "/about", "/images/photos/blossom-hillside.jpg"],
      ["services", "/services", "/images/ikamba/packaging-pack-forest.jpg"],
      ["media", "/media", "/images/photos/cherries-soaking.jpg"],
      ["partnerships", "/partnerships", "/images/photos/green-beans-basket.jpg"],
      ["partnerWithUs", "/partner-with-us", "/images/photos/mountain-coffee-farm.jpg"],
      ["profile", "/company-profile", "/images/photos/cherries-branch.jpg"],
      ["product", "products", "/images/photos/roaster-drum.jpg"],
      ["service", "/services", "/images/photos/hillside-rows.jpg"],
      ["article", "/media", "/images/photos/flower-to-cup.jpg"],
    ] as const
  ).map(([page, group, url]) => ({
    key: `closing.${page}`,
    page: group,
    label:
      page === "product"
        ? "Closing photo · every coffee product page"
        : page === "service"
          ? "Closing photo · every service detail page"
          : page === "article"
            ? "Closing photo · articles & other pages"
            : "Closing photo · above the footer",
    defaultUrl: url,
    alt: "",
  })),
];

const slotByKey = new Map(siteImageSlots.map((slot) => [slot.key, slot]));

export function getSiteImageOverrides(settings: CmsRecord | undefined | null): Record<string, string> {
  const value = settings?.data["siteImages"];
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const overrides: Record<string, string> = {};
  for (const [key, url] of Object.entries(value as Record<string, CmsJson>)) {
    const safe = getCmsImageUrl(url);
    if (safe) overrides[key] = safe;
  }
  return overrides;
}

/** The image to show for a fixed slot: the admin's choice, or the design default. */
export function getSiteImage(settings: CmsRecord | undefined | null, key: string): string {
  return getSiteImageOverrides(settings)[key] ?? slotByKey.get(key)?.defaultUrl ?? "";
}

export function getSiteImageSlot(key: string) {
  return slotByKey.get(key);
}
