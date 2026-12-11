import { textData } from "./site-text";
export const coffeeCategories = textData("catalog.coffeeCategories", [
  {
    title: "Ground Coffee",
    slug: "ground-coffee",
    types: [
      "Ground Arabica Coffee",
      "Ground Robusta Coffee",
      "Ground Bourbon Coffee",
      "Ground Coffee Blend",
    ],
  },
  {
    title: "Roasted Coffee Beans",
    slug: "roasted-coffee-beans",
    types: [
      "Light Roast Coffee",
      "Medium Roast Coffee",
      "Medium-Dark Roast Coffee",
      "Dark Roast Coffee",
    ],
  },
  {
    title: "Green Coffee Beans",
    slug: "green-coffee-beans",
    types: [
      "Green Arabica Coffee",
      "Green Robusta Coffee",
      "Green Bourbon Coffee",
      "Green Specialty Coffee",
    ],
  },
] as const);

export function getCoffeeCategoryForProduct(name: string, category: string) {
  const productDetails = `${name} ${category}`.toLowerCase();
  if (/green|origin/.test(productDetails)) {
    return coffeeCategories.find((item) => item.slug === "green-coffee-beans");
  }
  if (/ground|grind/.test(productDetails)) {
    return coffeeCategories.find((item) => item.slug === "ground-coffee");
  }
  if (/roast|bean/.test(productDetails)) {
    return coffeeCategories.find((item) => item.slug === "roasted-coffee-beans");
  }
  return undefined;
}

export const serviceLinks = textData("catalog.serviceLinks", [
  {
    slug: "coffee-sourcing",
    title: "Coffee sourcing & trading",
    description: "Explore Rwandan coffee sourcing through farmers and cooperatives at origin.",
    intro:
      "Start with the origin, lot information and buying needs that matter to your market. Ikamba can discuss current sourcing and trading options with you.",
    overviewTitle: "A clear view of coffee at origin.",
    overview:
      "Ikamba's company profile describes coffee sourced through farmers and cooperatives in Rwanda's Western Province, with coffee associated with Gitesi Coffee Washing Station in Karongi District. The growing area is reported at approximately 1,750–1,800 metres above sea level.\n\nThe profile describes 100% Arabica coffee, A15+ screen grading, 10–12% moisture and cupping scores of 86–90. These are profile-level indicators; the grade, processing information, quality details and availability for a particular lot should be confirmed directly before a purchase.\n\nA sourcing conversation can begin with the origin and the buyer's requirements, then move to the information available for a current lot, volume and timeline.",
    focusAreas: ["Rwandan origin", "Farmer and cooperative links", "Current lot details"],
    audience: "Roasters, traders and buyers looking for a considered Rwandan coffee supply.",
    highlights: [
      {
        title: "Origin & station",
        body: "Gitesi Coffee Washing Station, Karongi District, in Rwanda's Western Province.",
      },
      {
        title: "Profile quality",
        body: "The company profile reports 100% Arabica, A15+ screen, 10–12% moisture and 86–90 cupping scores.",
      },
      {
        title: "Lot-level clarity",
        body: "Confirm current lot specifications, processing, volume and availability with the Ikamba team.",
      },
    ],
    approach: [
      {
        title: "Share your brief",
        body: "Tell us your preferred origin, format, quality questions and buying timeframe.",
      },
      {
        title: "Review available coffee",
        body: "Discuss the current lot information and specifications that can be confirmed.",
      },
      {
        title: "Agree the next step",
        body: "Confirm fit, volume, timing and commercial details directly with the Ikamba team.",
      },
    ],
  },
  {
    slug: "roasting-grinding",
    title: "Roasting & grinding",
    description: "Discuss small-batch and custom roasting and grinding for your preferred format.",
    intro:
      "From whole beans to ground coffee, align the roast and grind conversation with how you plan to serve or sell the coffee.",
    overviewTitle: "A format prepared around how you serve coffee.",
    overview:
      "The company profile includes small-batch and custom roasting and grinding among Ikamba's services. Roast style, grind requirements and the intended use can be discussed together, whether you are preparing coffee for a café, hospitality setting or retail offer.\n\nStart with how the coffee will be brewed and served, then share preferences for whole beans or ground coffee and the roast direction you have in mind. Specific profiles, quantities and availability are confirmed with the team for each enquiry.\n\nThis keeps the format discussion practical and tied to what can be prepared at the time.",
    focusAreas: ["Small-batch roasting", "Custom roast discussion", "Ground or whole-bean formats"],
    audience:
      "Cafés, hospitality teams, retailers and coffee partners with a particular brew format in mind.",
    highlights: [
      {
        title: "Small-batch roasting",
        body: "Discuss a roast prepared in smaller batches and the profile suited to your use.",
      },
      {
        title: "Custom preferences",
        body: "Share roast direction and brewing context so the team can review suitable options.",
      },
      {
        title: "Whole or ground",
        body: "Choose the format and grind requirements to explore for your intended brew method.",
      },
    ],
    approach: [
      {
        title: "Choose the format",
        body: "Decide whether whole beans or ground coffee best suits your use.",
      },
      {
        title: "Discuss the profile",
        body: "Share how the coffee will be brewed and the roast or grind preferences to consider.",
      },
      {
        title: "Confirm availability",
        body: "Review current options, timing and specifications with Ikamba before ordering.",
      },
    ],
  },
  {
    slug: "packaging-branding",
    title: "Packaging & branding",
    description:
      "Explore professional packaging and custom branded solutions for different channels.",
    intro:
      "Choose how the coffee will meet your customers, from a considered retail pack to a brand-led format for your channel.",
    overviewTitle: "Packaging that carries the coffee story forward.",
    overview:
      "Ikamba's company profile describes professional packaging and custom branded solutions for different channels. The format, pack presentation and branding conversation can be shaped around the coffee, customer and market it is intended to reach.\n\nPartners can discuss the pack size and format, retail presentation and how their brand should appear alongside the coffee. Artwork, label content, quantities and market requirements should be reviewed and confirmed before production; requirements can vary by destination and use.\n\nThe team can help establish what information and materials are needed to assess a packaging enquiry.",
    focusAreas: [
      "Professional coffee packaging",
      "Custom branding discussion",
      "Channel-ready formats",
    ],
    audience: "Retailers, distributors and partners exploring branded or retail-ready coffee.",
    highlights: [
      {
        title: "Professional packaging",
        body: "Explore pack presentation for the coffee format and the channel it will serve.",
      },
      {
        title: "Custom branding",
        body: "Discuss branded solutions and how the Ikamba coffee story fits your offer.",
      },
      {
        title: "Production details",
        body: "Confirm artwork, labels, quantities, destination requirements and timing before production.",
      },
    ],
    approach: [
      {
        title: "Define the channel",
        body: "Share where the coffee will be presented and who it is intended for.",
      },
      {
        title: "Review pack direction",
        body: "Discuss product format, presentation and any custom branding requirements.",
      },
      {
        title: "Confirm specifications",
        body: "Agree artwork, label details, quantities and timing with the team.",
      },
    ],
  },
  {
    slug: "marketing-promotion",
    title: "Marketing & promotion",
    description: "Build a market-facing story that connects Rwandan coffee with its customers.",
    intro:
      "Bring the origin and the product together in a clear story for your audience, supported by the information available for each coffee.",
    overviewTitle: "Make the story useful to your market.",
    overview:
      "The company profile includes brand development and market promotion to help connect Rwandan coffee with customers. Ikamba can discuss how product format, origin information and brand presentation fit the audience you want to reach.\n\nThe work starts with the market and channel: who the customer is, how the coffee will be presented and which product details are useful to share. Origin and product information should be confirmed for the coffee being promoted.\n\nPromotional materials and product claims should be reviewed for accuracy and approved for the intended market.",
    focusAreas: ["Brand development", "Rwandan coffee promotion", "Customer-facing product story"],
    audience:
      "Retail, hospitality and distribution partners introducing Rwandan coffee to customers.",
    highlights: [
      {
        title: "Brand development",
        body: "Discuss how the product and brand presentation can serve your intended audience.",
      },
      {
        title: "Market promotion",
        body: "Plan how Rwandan coffee can be introduced through your retail or hospitality channel.",
      },
      {
        title: "A clear product story",
        body: "Build communication from origin and product details verified for the coffee.",
      },
    ],
    approach: [
      {
        title: "Know the audience",
        body: "Share your channel, customer and the role coffee will play in your offer.",
      },
      {
        title: "Shape the message",
        body: "Bring product and origin details together using information that can be verified.",
      },
      {
        title: "Plan the promotion",
        body: "Discuss the materials, timing and market requirements for your launch.",
      },
    ],
  },
  {
    slug: "wholesale-supply",
    title: "Wholesale supply",
    description: "Discuss bulk coffee orders for hospitality, retail and distribution partners.",
    intro:
      "Tell us what your business needs, the coffee format you prefer and the supply details you are ready to confirm.",
    overviewTitle: "Supply conversations built around practical needs.",
    overview:
      "Ikamba's company profile welcomes wholesale supply enquiries from hotels, cafés, restaurants and distributors. The broader market focus also includes corporate offices, retail and supermarkets, institutions and individual consumers.\n\nGreen, roasted, ground and retail-ready coffee formats can be discussed based on the intended use. Sharing an estimated volume and the setting where the coffee will be served or sold helps the team understand the request.\n\nOrder quantities, current availability, pricing, packaging and delivery arrangements are confirmed directly with the team for each enquiry.",
    focusAreas: [
      "Bulk order enquiries",
      "Hospitality and retail formats",
      "Availability confirmed per order",
    ],
    audience: "Hotels, cafés, restaurants, shops and distributors planning a coffee supply.",
    highlights: [
      {
        title: "Partner types",
        body: "Wholesale enquiries are welcomed from hospitality, retail and distribution partners.",
      },
      {
        title: "Coffee formats",
        body: "Discuss green, roasted, ground or retail-ready coffee for your business.",
      },
      {
        title: "Order planning",
        body: "Review volume, availability, pricing and delivery details directly with Ikamba.",
      },
    ],
    approach: [
      {
        title: "Outline your needs",
        body: "Share the format, approximate volume and delivery timing you are considering.",
      },
      {
        title: "Review supply options",
        body: "Discuss current coffee availability and the most suitable product format.",
      },
      {
        title: "Confirm the order",
        body: "Agree pricing, quantities and fulfilment details with Ikamba.",
      },
    ],
  },
  {
    slug: "export-support",
    title: "Export support",
    description: "Explore international supply and destination requirements with Ikamba.",
    intro:
      "Start an export conversation with your destination, product format and buyer requirements in view.",
    overviewTitle: "Plan the route from Rwanda to your market.",
    overview:
      "The company profile lists export support as one of Ikamba's services and describes connecting Rwandan coffee with international buyers. An early conversation helps establish the buyer, destination, preferred coffee format and requirements to review.\n\nDestination markets can have different product, packaging and documentation requirements. Export documents, regulatory requirements, order volumes, shipping arrangements and timing must be checked for the destination and current order.\n\nAvailability and compliance details are confirmed with the team before making commitments, so the proposed route reflects the specific enquiry.",
    focusAreas: [
      "International buyer enquiries",
      "Destination requirements",
      "Supply details confirmed directly",
    ],
    audience: "Importers and international buyers exploring Rwandan coffee supply.",
    highlights: [
      {
        title: "International buyers",
        body: "Start with the buyer's market, preferred product and expected order requirements.",
      },
      {
        title: "Destination checks",
        body: "Review applicable product, packaging and documentation requirements for the market.",
      },
      {
        title: "Supply & shipping",
        body: "Confirm volumes, availability, documents, shipping arrangements and timing directly.",
      },
    ],
    approach: [
      {
        title: "Share the destination",
        body: "Tell us the market, preferred format and requirements your buyer has identified.",
      },
      {
        title: "Review what applies",
        body: "Discuss the product information and destination-specific items that need checking.",
      },
      {
        title: "Confirm a route forward",
        body: "Align supply, documentation, timing and shipping details before proceeding.",
      },
    ],
  },
] as const);
