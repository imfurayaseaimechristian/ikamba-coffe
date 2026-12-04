import type { CmsRecord, PublicCmsData } from "./cms-types";

type DefaultCmsData = Omit<PublicCmsData, "navigation" | "settings"> & {
  navigation: CmsRecord;
  settings: CmsRecord;
};

const now = "2026-12-03T00:00:00.000Z";

function page(
  id: string,
  slug: string,
  title: string,
  eyebrow: string,
  heroTitle: string,
  heroIntro: string,
  seoTitle: string,
  seoDescription: string,
  heroImage = "",
): CmsRecord {
  return {
    id,
    collection: "pages",
    slug,
    status: "published",
    updatedAt: now,
    data: { title, eyebrow, heroTitle, heroIntro, seoTitle, seoDescription, heroImage },
  };
}

export const defaultCmsData: DefaultCmsData = {
  pages: [
    page(
      "page-home",
      "/",
      "Home",
      "Coffee of Rwanda · Grown with purpose",
      "Rooted in Rwanda.\nMade for the world.",
      "A connected coffee journey — from fertile hillsides to careful processing, precision roasting and a final pack made ready for every market.",
      "Ikamba Coffee | Rwandan Coffee, From Farm to Final Pack",
      "Ikamba Coffee grows, processes, roasts and packages exceptional Rwandan coffee.",
    ),
    page(
      "page-origin",
      "/origin",
      "Origin",
      "Origin · Rwanda",
      "Remarkable coffee\nbegins with place.",
      "Rwanda's elevation, rich soils and temperate climate create the conditions for layered flavour.",
      "Origin | Ikamba Coffee",
      "Discover the Rwandan origin and growing conditions behind Ikamba Coffee.",
      "",
    ),
    page(
      "page-journey",
      "/journey",
      "Journey",
      "Our journey",
      "From crop to final pack.\nOne connected standard.",
      "Careful cultivation, considered processing, precision roasting and freshness-focused packaging.",
      "Our Journey | Ikamba Coffee",
      "Follow Ikamba Coffee's connected journey from Rwanda's coffee farms to the final pack.",
    ),
    page(
      "page-coffee",
      "/coffee",
      "Coffee",
      "Coffee formats",
      "One exceptional origin.\nFour ways to experience it.",
      "Discover green, roasted, ground and retail-ready coffee from Rwanda.",
      "Our Coffee | Ikamba Coffee",
      "Explore Ikamba Coffee formats for roasters, partners and coffee drinkers.",
      "",
    ),
    page(
      "page-partnerships",
      "/partnerships",
      "Partnerships",
      "Partnerships & supply",
      "Build something\nremarkable together.",
      "Start a long-term coffee partnership shaped around your market.",
      "Partnerships | Ikamba Coffee",
      "Work with Ikamba on Rwandan coffee sourcing, supply, distribution and retail.",
      "",
    ),
  ],
  sections: [],
  products: [
    {
      id: "product-green",
      collection: "products",
      slug: "rwanda-green-select",
      status: "published",
      updatedAt: now,
      data: {
        name: "Green coffee",
        description: "Carefully processed for roasters and wholesale partners.",
        format: "Origin-led · Selected lots",
        category: "Green coffee",
        imageUrl: "",
        story:
          "Selected Rwandan green coffee for roasters and wholesale partners seeking a considered connection to origin.",
        details:
          "Available as selected lots. Contact our team to discuss current availability, specifications and destination requirements.",
      },
    },
    {
      id: "product-roasted",
      collection: "products",
      slug: "ikamba-roasted-beans",
      status: "published",
      updatedAt: now,
      data: {
        name: "Roasted beans",
        description: "A considered roast that expresses sweetness, balance and origin.",
        format: "Whole bean · Fresh packed",
        category: "Roasted coffee",
        imageUrl: "",
        story:
          "Whole-bean coffee roasted to bring forward the character of its Rwandan origin, then packed fresh for a dependable cup.",
        details:
          "Whole bean · Fresh packed. Suitable for home brewing, hospitality and retail programs.",
      },
    },
    {
      id: "product-ground",
      collection: "products",
      slug: "ikamba-ground-coffee",
      status: "published",
      updatedAt: now,
      data: {
        name: "Ground coffee",
        description: "Precision-ground formats for consistent, accessible brewing.",
        format: "Convenient · Consistent",
        category: "Ground coffee",
        imageUrl: "",
        story:
          "A ready-to-brew format that makes Ikamba coffee easy to prepare at home, at work or in hospitality settings.",
        details:
          "Ground for convenience and consistent everyday brewing. Get in touch to discuss pack sizes and availability.",
      },
    },
    {
      id: "product-retail",
      collection: "products",
      slug: "retail-ready-coffee",
      status: "published",
      updatedAt: now,
      data: {
        name: "Retail-ready",
        description: "Finished packs designed to communicate quality and freshness.",
        format: "Shelf-ready · Branded",
        category: "Retail",
        imageUrl: "",
        story:
          "A finished coffee format for partners who want a clear, polished way to bring Ikamba to their customers.",
        details:
          "Shelf-ready and branded. Partnership options can be tailored to the market and distribution needs.",
      },
    },
  ],
  articles: [],
  testimonials: [],
  navigation: {
    id: "navigation-main",
    collection: "navigation",
    slug: "main",
    status: "published",
    updatedAt: now,
    data: {
      items: [
        { label: "Origin", href: "/origin" },
        { label: "Journey", href: "/journey" },
        { label: "Coffee", href: "/coffee" },
        { label: "Partnerships", href: "/partnerships" },
      ],
    },
  },
  settings: {
    id: "site-settings",
    collection: "settings",
    slug: "global",
    status: "published",
    updatedAt: now,
    data: {
      brandName: "Ikamba Coffee",
      contactEmail: "info@ikambacoffee.com",
      contactPhone: "",
      address: "Kigali, Rwanda",
      footerDescription: "Rwandan coffee, carefully grown and crafted from farm to final pack.",
      footerTagline: "From Rwanda, with care.",
      socialLinks: "",
    },
  },
};

export function getDefaultRecords(): CmsRecord[] {
  return [
    ...defaultCmsData.pages,
    ...defaultCmsData.sections,
    ...defaultCmsData.products,
    ...defaultCmsData.articles,
    ...defaultCmsData.testimonials,
    defaultCmsData.navigation,
    defaultCmsData.settings,
  ];
}
