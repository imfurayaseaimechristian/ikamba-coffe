import type { CmsRecord, PublicCmsData } from "./cms-types";
import { defaultHomeHeroSlides } from "./cms-home-hero";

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

function managedSection(
  slug: string,
  pageSlug: string,
  position: number,
  data: Record<string, string | number>,
): CmsRecord {
  return {
    id: `managed-${slug}`,
    collection: "sections",
    slug,
    status: "published",
    updatedAt: now,
    data: { managed: true, pageSlug, position, ...data },
  };
}

function publicSection(
  slug: string,
  pageSlug: string,
  position: number,
  data: Record<string, unknown>,
): CmsRecord {
  return {
    id: `page-content-${slug}`,
    collection: "sections",
    slug,
    status: "published",
    updatedAt: now,
    data: { managed: false, pageSlug, position, ...data },
  };
}

const homePage = page(
  "page-home",
  "/",
  "Home",
  "Coffee of Rwanda · Grown with purpose",
  "Rooted in Rwanda\nMade for the world",
  "A connected coffee journey — from fertile hillsides to careful processing, precision roasting and a final pack made ready for every market.",
  "Ikamba Coffee | Rwandan Coffee, From Farm to Final Pack",
  "Ikamba Coffee grows, processes, roasts and packages exceptional Rwandan coffee.",
);
homePage.data["heroMode"] = "slides";
homePage.data["heroSlides"] = defaultHomeHeroSlides;
homePage.data["heroVideoUrl"] = "";
homePage.data["heroVideoPoster"] = "";

const defaultSections = [
  managedSection("home-overview", "/", 10, {
    groupKey: "home-overview",
    eyebrow: "The whole picture",
    title: "One origin\nEvery detail matters",
    body: "Ikamba brings cultivation, processing, roasting and packaging together — protecting quality while creating lasting value from origin.",
  }),
  managedSection("home-overview-origin", "/", 11, {
    groupKey: "home-overview-cards",
    eyebrow: "01 / Origin",
    title: "Grown in Rwanda",
    body: "Elevation, rich soil and exceptional care shape the harvest.",
    imageUrl: "",
    imageAlt: "Coffee growing in Rwanda",
    icon: "Sprout",
  }),
  managedSection("home-overview-journey", "/", 12, {
    groupKey: "home-overview-cards",
    eyebrow: "02 / Journey",
    title: "From crop to craft",
    body: "Every stage is connected, traceable and treated with intention.",
    imageUrl: "",
    imageAlt: "",
    icon: "Sprout",
  }),
  managedSection("home-overview-coffee", "/", 13, {
    groupKey: "home-overview-cards",
    eyebrow: "03 / Coffee",
    title: "Ready for market",
    body: "Green, roasted, ground and retail-ready formats for every need.",
    imageUrl: "",
    imageAlt: "",
    icon: "PackageCheck",
  }),
  managedSection("home-about", "/", 15, {
    eyebrow: "About Ikamba",
    title: "Coffee, connected to the people and place behind it",
    body: "Ikamba Coffee brings Rwanda's landscape, harvest and craft into one considered story. Learn about our approach, the journey we care for and the values behind each format.",
    imageUrl: "/images/photos/mountain-coffee-farm.jpg",
    imageAlt: "Coffee shrubs with ripe cherries on a mountain hillside farm",
    linkText: "Discover Ikamba",
    linkUrl: "/about",
  }),
  managedSection("home-impact", "/", 20, {
    eyebrow: "Our Impact",
    title: "Our Impact",
    body: "A few facts about Ikamba and the coffee we bring forward from Rwanda.",
    impactFarmers: "2024",
    impactFarmersLabel: "Founded",
    impactCoffeeProduced: "1,800m",
    impactCoffeeProducedLabel: "Growing elevation",
    impactCountriesReached: "90",
    impactCountriesReachedLabel: "Cupping score · upper range",
  }),
  managedSection("home-process", "/", 30, {
    eyebrow: "From crop to craft",
    title: "Care continues beyond the harvest",
    body: "Thoughtful processing, attentive roasting and protective packaging keep the character of each season present in every cup.",
    imageUrl: "",
    imageAlt: "Coffee roasting craft",
    pointOne: "Quality shaped at origin",
    pointTwo: "Consistent, careful roasting",
    pointThree: "Freshness-focused packing",
    linkText: "Explore our process",
    linkUrl: "/journey",
  }),
  managedSection("home-market", "/", 40, {
    eyebrow: "Built for every destination",
    title: "Coffee for\nwhat comes next",
    imageUrl: "",
    imageAlt: "Ikamba coffee packaging",
  }),
  managedSection("home-journal", "/", 50, {
    eyebrow: "From the Ikamba journal",
    title: "Stories from origin",
    body: "Notes, news and perspectives from across our coffee journey.",
  }),
  managedSection("home-testimonials", "/", 60, {
    eyebrow: "In good company",
  }),
  managedSection("home-partnership", "/", 70, {
    eyebrow: "Partnerships & supply",
    title: "Bring Rwandan coffee closer",
    body: "Work with Ikamba across supply, distribution, retail and long-term partnerships.",
    linkText: "Start a conversation",
    linkUrl: "/partnerships",
  }),
  publicSection("home-origin-story", "/", 80, {
    eyebrow: "A story carried from origin",
    title: "The character of Rwanda, thoughtfully brought forward",
    body: "Ikamba connects coffee from Rwanda with the care it takes to bring each format to market. The story is not only about the final cup; it is about the place, the harvest and the craft behind it.\n\nExplore the origin and the journey to learn more about the work that shapes every stage.",
    imageUrl: "/images/photos/blossom-hillside.jpg",
    imageAlt: "Coffee plants in white blossom on a highland hillside",
    layout: "editorial",
  }),
  publicSection("home-coffee-formats", "/", 90, {
    eyebrow: "A format for every next step",
    title: "From selected green coffee to retail-ready packs",
    body: "Choose green coffee for roasting, whole beans for a fresh-ground cup, ground coffee for convenient brewing, or a finished retail format for your market.\n\nAvailability and specifications can vary. The Ikamba team can help you discuss the right fit.",
    imageUrl: "/images/ikamba/roast-levels-lineup.jpg",
    imageAlt: "Ikamba coffee from green beans to light, medium and dark roasts, with retail packs behind",
    layout: "reverse",
  }),
  managedSection("origin-editorial", "/origin", 10, {
    eyebrow: "Rooted in Rwanda",
    title: "Gitesi, shaped by highland conditions",
    body: "Ikamba's coffee is sourced through Gitesi Coffee Washing Station in Karongi District, Western Province. It grows at approximately 1,750–1,800 metres above sea level, where volcanic soils and cool mountain conditions contribute to its character.\n\nThe company profile reports A15+ screen grading, 10–12% moisture and 100% Arabica with cupping scores of 86–90. Lot details and availability should be confirmed with Ikamba.",
  }),
  managedSection("origin-fact-landscape", "/origin", 20, {
    groupKey: "origin-facts",
    number: "1,750–1,800m",
    title: "Growing elevation",
    body: "Gitesi, Karongi District, Western Province.",
  }),
  managedSection("origin-fact-origin", "/origin", 21, {
    groupKey: "origin-facts",
    number: "A15+",
    title: "Coffee grade",
    body: "A quality detail included in Ikamba's company profile.",
  }),
  managedSection("origin-fact-harvest", "/origin", 22, {
    groupKey: "origin-facts",
    number: "10–12%",
    title: "Moisture range",
    body: "Reported coffee moisture range in the company profile.",
  }),
  managedSection("origin-fact-craft", "/origin", 23, {
    groupKey: "origin-facts",
    number: "86–90",
    title: "Cupping score",
    body: "Reported score range for Ikamba coffee.",
  }),
  managedSection("origin-next", "/origin", 30, {
    eyebrow: "Continue the journey",
    title: "From crop to craft",
    linkUrl: "/journey",
  }),
  publicSection("origin-growing-conditions", "/origin", 40, {
    eyebrow: "The landscape",
    title: "Place is part of the coffee story",
    body: "Rwanda's elevation, rich soils and temperate climate create the conditions for layered flavour. Each growing area has its own character, making origin an important part of understanding the coffee.\n\nFor details about current origins, selected lots and availability, speak with the Ikamba team.",
    imageUrl: "/images/photos/hillside-rows.jpg",
    imageAlt: "Rows of coffee plants on a hillside below the mountains",
    layout: "feature",
  }),
  publicSection("origin-people-and-harvest", "/origin", 50, {
    eyebrow: "People & harvest",
    title: "A season of work, rooted in care",
    body: "Every harvest begins with people who know the land and the crop. Their work is the first part of a longer chain that continues through processing, roasting and packaging.\n\nIkamba's origin story honours that connection while keeping the details of each lot grounded in what can be confirmed.",
    imageUrl: "/images/photos/hands-harvesting.jpg",
    imageAlt: "Hands harvesting ripe coffee cherries from the branch",
    layout: "reverse",
  }),
  publicSection("origin-careful-selection", "/origin", 60, {
    eyebrow: "A closer look at each lot",
    title: "Origin is a conversation, not just a label",
    body: "The growing area, harvest and preparation all help tell the story of a coffee. Ikamba keeps those details close to the product so partners can ask informed questions about the lots they are considering.\n\nSpecific origin and availability details are confirmed with the team for each current offering.",
    imageUrl: "/images/photos/hands-harvesting.jpg",
    imageAlt: "Ripe red coffee cherries on the branch, with a green hillside behind",
    layout: "panel",
  }),
  managedSection("journey-step-harvesting", "/journey", 10, {
    groupKey: "journey-steps",
    number: "01",
    title: "Harvesting",
    body: "Coffee begins at origin. Harvest timing and methods vary by farm and lot.",
    icon: "Sprout",
    imageUrl: "/images/photos/hand-picking.jpg",
    imageAlt: "A hand picking ripe red coffee cherries",
  }),
  managedSection("journey-step-processing", "/journey", 11, {
    groupKey: "journey-steps",
    number: "02",
    title: "Processing",
    body: "After harvest, coffee is processed to prepare the bean for drying. Ask Ikamba about current lot methods.",
    icon: "Bean",
    imageUrl: "/images/photos/cherries-soaking.jpg",
    imageAlt: "Coffee cherries soaking in a wooden washing channel",
  }),
  managedSection("journey-step-drying", "/journey", 12, {
    groupKey: "journey-steps",
    number: "03",
    title: "Drying & quality",
    body: "Drying and quality checks are important steps between harvest and the finished coffee.",
    icon: "Bean",
    imageUrl: "/images/coffee/rwanda-drying-beds.jpg",
    imageAlt: "Coffee drying on raised beds in the sun",
  }),
  managedSection("journey-step-roasting", "/journey", 13, {
    groupKey: "journey-steps",
    number: "04",
    title: "Roasting",
    body: "Roasting prepares coffee for its finished format. Profiles and availability are confirmed with Ikamba.",
    icon: "Coffee",
    imageUrl: "/images/coffee/coffee-roasting.jpg",
    imageAlt: "Coffee beans turning in a small-batch roaster",
  }),
  managedSection("journey-step-packaging", "/journey", 14, {
    groupKey: "journey-steps",
    number: "05",
    title: "Packaging & delivery",
    body: "Coffee is prepared for its intended market. Contact Ikamba for current formats and supply options.",
    icon: "PackageCheck",
    imageUrl: "/images/ikamba/packaging-pack-forest.jpg",
    imageAlt: "Ikamba retail coffee packs ready for delivery",
  }),
  managedSection("journey-community-market", "/journey", 31, {
    groupKey: "journey-community",
    number: "01",
    title: "Create market opportunities",
    body: "Connect farmers and cooperatives in Rwanda's Western Province with reliable buyers and broader markets.",
  }),
  managedSection("journey-community-quality", "/journey", 32, {
    groupKey: "journey-community",
    number: "02",
    title: "Promote coffee quality",
    body: "Promote quality throughout farming, harvesting, processing, roasting and marketing.",
  }),
  managedSection("journey-community-value-addition", "/journey", 33, {
    groupKey: "journey-community",
    number: "03",
    title: "Support value addition",
    body: "Add value through coffee trading, roasting, grinding, packaging and branding.",
  }),
  managedSection("journey-community-partnerships", "/journey", 34, {
    groupKey: "journey-community",
    number: "04",
    title: "Build sustainable partnerships",
    body: "Build sustainable, mutually beneficial partnerships with farmers, cooperatives and industry stakeholders, grounded in trust, transparency and shared objectives.",
  }),
  managedSection("journey-community-promotion", "/journey", 35, {
    groupKey: "journey-community",
    number: "05",
    title: "Promote Rwandan coffee",
    body: "Promote Rwandan coffee to wider markets and grow awareness of the IKAMBA COFFEE brand.",
  }),
  managedSection("journey-community-development", "/journey", 36, {
    groupKey: "journey-community",
    number: "06",
    title: "Contribute to community development",
    body: "Support responsible practices and sustainable economic opportunities in coffee-growing communities.",
  }),
  managedSection("journey-precision", "/journey", 20, {
    eyebrow: "Precision with purpose",
    title: "Every decision protects the character of the bean",
    body: "Our process connects production disciplines so quality is not lost between the farm and the final cup.",
    imageUrl: "",
    imageAlt: "An Ikamba roaster beside the drum roaster as a fresh batch cools",
    linkText: "See coffee formats",
    linkUrl: "/coffee",
  }),
  managedSection("journey-next", "/journey", 30, {
    eyebrow: "Ready for every destination",
    title: "Explore our coffee",
    linkUrl: "/coffee",
  }),
  publicSection("journey-connected-craft", "/journey", 40, {
    eyebrow: "Connected craft",
    title: "Quality is a journey, not a single moment",
    body: "Harvesting, processing, drying, roasting and packaging each prepare the coffee for what comes next. Connecting these stages helps preserve a clear sense of origin through the journey.\n\nMethods and specifications can differ by lot. Contact Ikamba for details about current coffees.",
    imageUrl: "/images/photos/green-to-roasted-hands.jpg",
    imageAlt: "Green and roasted coffee beans passed from hand to hand",
    layout: "panel",
  }),
  publicSection("journey-ready-for-market", "/journey", 50, {
    eyebrow: "Ready for its destination",
    title: "Careful preparation meets practical formats",
    body: "The final format depends on how the coffee will be enjoyed or sold. Ikamba offers green, roasted, ground and retail-ready formats, with current availability confirmed through the team.\n\nEach next step starts with a conversation about the coffee and the market it is intended for.",
    imageUrl: "/images/ikamba/roast-levels-jars.jpg",
    imageAlt: "Ikamba dark, medium and light roast jars beside a dish of green coffee",
    layout: "split",
  }),
  publicSection("journey-cherry-to-bean", "/journey", 60, {
    eyebrow: "The work between harvest and cup",
    title: "Small steps shape the character of the coffee",
    body: "After picking, coffee is prepared, dried and assessed before it is ready for roasting or its next destination. Each step calls for care, while the exact approach can vary from one lot to another.\n\nAsk the Ikamba team about the preparation and details of a coffee currently available.",
    imageUrl: "/images/photos/flower-to-cup.jpg",
    imageAlt: "The life of coffee, from blossom and cherry to bean and cup",
    layout: "editorial",
  }),
  managedSection("coffee-cta", "/coffee", 20, {
    eyebrow: "Custom partnership",
    title: "Need a format built around your market?",
    body: "We can discuss volume, specifications, private label opportunities and distribution requirements.",
    imageUrl: "",
    imageAlt: "Retail-ready Ikamba coffee packages",
    linkText: "Talk with Ikamba",
    linkUrl: "/partnerships",
  }),
  publicSection("coffee-choose-a-format", "/coffee", 30, {
    eyebrow: "Choosing a format",
    title: "Start with the way you want to use the coffee",
    body: "Green coffee is intended for roasting partners. Roasted beans and ground coffee are ready-to-brew choices, while retail-ready packs support partners bringing Ikamba coffee to their customers.\n\nAsk about current pack sizes, specifications and availability before planning your order.",
    imageUrl: "/images/ikamba/roast-levels-green-beans.jpg",
    imageAlt: "Green coffee beans in front of Ikamba light, medium and dark roast jars",
    layout: "reverse",
  }),
  publicSection("coffee-market-ready", "/coffee", 40, {
    eyebrow: "For partners & coffee drinkers",
    title: "One origin, considered across different formats",
    body: "From sourcing conversations to a finished pack, the right format depends on your needs. Ikamba can discuss wholesale supply, retail distribution and private-label opportunities with prospective partners.\n\nShare your market and intended use to start a focused conversation.",
    imageUrl: "/images/photos/espresso-pour.jpg",
    imageAlt: "Espresso pouring into a cup",
    layout: "panel",
  }),
  publicSection("coffee-from-origin-to-format", "/coffee", 50, {
    eyebrow: "A considered choice",
    title: "Match the coffee format to what comes next",
    body: "Roasters may begin with green coffee, while cafés, shops and homes often look for roasted beans or ground coffee. Retail-ready packs add another way to share the Ikamba story with customers.\n\nTell us how you plan to use the coffee and the team can help you discuss suitable formats and current availability.",
    imageUrl: "/images/coffee/rwanda-drying-beds.jpg",
    imageAlt: "Coffee drying on raised beds in Rwanda",
    layout: "feature",
  }),
  managedSection("partnerships-showcase", "/partnerships", 10, {
    eyebrow: "Illustrative partner profiles",
    title: "The kinds of partnerships we welcome",
    body: "Examples below are placeholders, not current Ikamba partners. Confirmed partner names can be added here when collaborations are approved for publication.",
    emptyMessage: "Add confirmed partner records here when ready to share them publicly.",
  }),
  managedSection("partnerships-inquiry", "/partnerships", 20, {
    eyebrow: "Work with Ikamba",
    title: "From one conversation to a lasting coffee partnership",
    body: "Ikamba welcomes hotels, restaurants, specialty coffee shops, corporate offices, embassies and international distributors. Contact the team to place an order, discuss wholesale pricing, arrange a product tasting or explore a partnership.",
    formEyebrow: "PARTNERSHIP ENQUIRY",
    formTitle: "Let's find the right fit",
    formBody: "Ask about orders, wholesale pricing, product tastings or partnership opportunities.",
  }),
  publicSection("partnerships-market-fit", "/partnerships", 30, {
    eyebrow: "A partnership shaped around fit",
    title: "Start with the needs of your market",
    body: "The company profile describes coffee sourcing and trading, small-batch and custom roasting and grinding, packaging and branding, marketing and promotion, wholesale supply and export support.\n\nShare your market, preferred format and requirements so the team can confirm current options and availability.",
    imageUrl: "/images/ikamba/team-expo-booth-2.jpg",
    imageAlt: "The Ikamba team presenting coffee to buyers at a Rwanda Coffee exhibition",
    layout: "editorial",
  }),
  publicSection("partnerships-origin-connection", "/partnerships", 40, {
    eyebrow: "From Rwanda, together",
    title: "Build a connection that starts at origin",
    body: "Ikamba sources coffee through farmers and cooperatives in Rwanda's Western Province, with processing through Gitesi Coffee Washing Station. The company aims to strengthen links between coffee production and broader market opportunities.\n\nShare what you are looking for, and the team can confirm relevant sourcing, quality and supply information.",
    imageUrl: "/images/photos/cherries-branch.jpg",
    imageAlt: "Ripe and ripening coffee cherries on the branch",
    layout: "panel",
  }),
  publicSection("partnerships-built-on-clarity", "/partnerships", 50, {
    eyebrow: "A practical way to begin",
    title: "Good partnerships start with clear expectations",
    body: "The profile emphasizes quality, integrity, partnership, innovation, sustainability, excellence and a customer-first approach. Those principles shape conversations about the market, product format, timing and requirements.\n\nIkamba welcomes enquiries from hotels, restaurants, retailers, traders, roasters and international distributors.",
    imageUrl: "/images/ikamba/team-meeting.jpg",
    imageAlt: "The Ikamba team in a partnership meeting",
    layout: "reverse",
  }),
  managedSection("partner-with-us-heading", "/partner-with-us", 10, {
    eyebrow: "Partner with Ikamba",
    title: "Let's start a conversation",
  }),
  managedSection("partner-with-us-inquiry", "/partner-with-us", 20, {
    eyebrow: "Get in touch",
    title: "Tell us how we can reach you",
    body: "For orders, wholesale pricing, product tastings and partnership enquiries, contact the Ikamba team directly or send a message below.",
    formEyebrow: "GENERAL ENQUIRY",
    formTitle: "Tell us what you have in mind",
    formBody: "Tell us whether you are enquiring about an order, wholesale supply, a product tasting or a partnership.",
  }),
  publicSection("partner-with-us-what-to-share", "/partner-with-us", 30, {
    eyebrow: "A useful first conversation",
    title: "Tell us what you are building",
    body: "Ikamba welcomes enquiries from hotels, restaurants, specialty coffee shops, corporate offices, embassies and international distributors. Share your country or market, the type of coffee or partnership you have in mind, and any timing or volume considerations you already know.\n\nYou can also ask about placing an order, wholesale pricing or arranging a product tasting. Only include details you are comfortable sharing.",
    imageUrl: "/images/ikamba/team-meeting-2.jpg",
    imageAlt: "The Ikamba team discussing a new partnership",
    layout: "panel",
  }),
  publicSection("partner-with-us-next-steps", "/partner-with-us", 40, {
    eyebrow: "From enquiry to next step",
    title: "A clear conversation starts with the right details",
    body: "Once you share your enquiry, the team can review what you need and identify the most relevant information to discuss next. Availability, product specifications and partnership options are confirmed directly with Ikamba.\n\nFor an immediate question, use the contact details provided on this page.",
    imageUrl: "/images/ikamba/partnership-handshake-2.jpg",
    imageAlt: "Ikamba and partners joining hands over a new agreement",
    layout: "editorial",
  }),
  publicSection("partner-with-us-how-we-respond", "/partner-with-us", 50, {
    eyebrow: "What happens next",
    title: "A thoughtful response begins with your context",
    body: "The details you share help the team understand the kind of information that will be most useful. They can follow up on your enquiry and confirm relevant product, supply or partnership details directly with you.\n\nIf your plans are still taking shape, a short note about your questions is a good place to start.",
    imageUrl: "/images/photos/green-beans-basket.jpg",
    imageAlt: "Raw green coffee beans in a woven basket",
    layout: "feature",
  }),
  managedSection("about-principle-origin", "/about", 10, {
    groupKey: "about-principles",
    number: "01",
    title: "Quality",
    body: "We care for quality at every stage, from selecting Rwandan coffee to processing, roasting and preparing each product for its destination. Clear specifications help partners understand what they can expect in every format.",
  }),
  managedSection("about-principle-care", "/about", 11, {
    groupKey: "about-principles",
    number: "02",
    title: "Integrity",
    body: "We aim to build trust through honest communication, responsible decisions and respect for the people who grow, prepare and enjoy our coffee. We share information clearly and confirm details rather than overpromise.",
  }),
  managedSection("about-principle-connection", "/about", 12, {
    groupKey: "about-principles",
    number: "03",
    title: "Partnership",
    body: "Coffee is a shared effort. We value lasting relationships with farmers, cooperatives, buyers and other partners, listening to their needs and working together toward practical, mutually beneficial outcomes.",
  }),
  managedSection("about-principle-innovation", "/about", 13, {
    groupKey: "about-principles",
    number: "04",
    title: "Innovation",
    body: "We stay curious about better ways to process, present and bring Rwandan coffee to market. By learning from partners and changing needs, we can explore useful ideas while staying grounded in the coffee's origin.",
  }),
  managedSection("about-principle-sustainability", "/about", 14, {
    groupKey: "about-principles",
    number: "05",
    title: "Sustainability",
    body: "We believe a strong coffee future depends on responsible choices and the wellbeing of coffee-growing communities. We seek to create value that can be sustained across the journey, from origin to customer.",
  }),
  managedSection("about-principle-excellence", "/about", 15, {
    groupKey: "about-principles",
    number: "06",
    title: "Excellence",
    body: "We work to improve our products, operations and service over time. Careful attention to detail and a willingness to learn help us serve customers consistently and represent Rwandan coffee with pride.",
  }),
  managedSection("about-principle-customer-first", "/about", 16, {
    groupKey: "about-principles",
    number: "07",
    title: "Customer first",
    body: "We begin by understanding each customer's market, preferred format and questions. That context helps us discuss suitable options, share accurate information and build a dependable working relationship.",
  }),
  publicSection("about-why-origin", "/about", 20, {
    eyebrow: "Our Story",
    title: "A childhood connection, a vision for Rwanda's coffee",
    body: "Founded in 2024 by Engineer Hakizimana Celestin, Ikamba Coffee Ltd grew from a connection to coffee that began in his childhood in Rwanda's Western Province. An Agricultural Engineering graduate, Celestin grew up in a family whose livelihoods depended in part on coffee. He saw how important coffee farming was to rural households and communities.\n\nHis education and personal experience inspired him to improve the coffee value chain. Ikamba aims to transform Rwanda's agricultural heritage into a competitive business by adding value to Rwandan coffee, creating opportunities for farmers, and connecting locally sourced coffee with broader markets.",
    imageUrl: "/images/photos/mountain-coffee-farm.jpg",
    imageAlt: "Coffee shrubs with ripe cherries on a mountain hillside farm",
    layout: "feature",
  }),
  publicSection("about-people-and-care", "/about", 30, {
    eyebrow: "A belief in coffee",
    title: "A heritage and an opportunity",
    body: [
      {
        type: "quote",
        text: "Coffee is more than an agricultural product. It represents Rwanda's heritage, the hard work of its farmers, and an opportunity to create sustainable economic value for communities and businesses.",
        attribution: "",
      },
    ],
    imageUrl: "/images/photos/hands-harvesting.jpg",
    imageAlt: "Hands harvesting ripe coffee cherries from the branch",
    layout: "editorial",
  }),
  publicSection("about-made-to-be-shared", "/about", 40, {
    eyebrow: "Our purpose",
    title: "Our mission and vision",
    body: [
      { type: "heading", text: "Our Mission" },
      {
        type: "paragraph",
        text: "To source, develop, and deliver high-quality Rwandan coffee products while creating sustainable value for farmers, customers, and communities.",
      },
      { type: "heading", text: "Our Vision" },
      {
        type: "paragraph",
        text: "To become a leading internationally recognized Rwandan coffee brand, celebrated for quality, authenticity, and sustainable partnerships.",
      },
    ],
    imageUrl: "/images/ikamba/partnership-handshake.jpg",
    imageAlt: "The Ikamba team receiving a certificate at a Rwanda Coffee showcase",
    imageCredit: "",
    layout: "panel",
  }),
  managedSection("about-invitation", "/about", 50, {
    eyebrow: "Continue the conversation",
    title: "Bring the story closer to your market",
    body: "Tell us about your market and the coffee format you have in mind. The Ikamba team can help you explore a thoughtful next step.",
    imageUrl: "/images/about/ikamba-leaf-pattern.png",
    imageAlt: "Leaf linework artwork inspired by Ikamba Coffee",
    linkText: "Explore partnerships",
    linkUrl: "/partnerships",
  }),
  managedSection("about-team", "/about", 45, {
    eyebrow: "Our Team",
    title: "People who carry the work forward",
    body: "Ikamba Coffee Ltd was founded in 2024 by Engineer Hakizimana Celestin, an Agricultural Engineering graduate whose connection to coffee began in Rwanda's Western Province. Today a focused team carries that vision forward, from quality at origin to the partners who serve every cup.",
    imageUrl: "/images/ikamba/team-expo-booth.jpg",
    imageAlt: "The Ikamba Coffee team at the Ikamba stand, presenting Ikamba coffee",
    founderName: "Engineer Hakizimana Celestin",
    founderTitle: "Founder & CEO",
    founderBody: "Founded Ikamba Coffee Ltd in 2024.",
    founderImage: "",
  }),
  ...teamMembers(),
];

/*
 * Team structure for About → Our team. Each card is its own record so a name,
 * job title and portrait can be added from the admin dashboard.
 * tier "lead" opens a department column; "member" cards sit under the lead
 * whose department matches.
 */
function teamMembers(): CmsRecord[] {
  const TEAM_PHOTOS = ["operations-lead", "finance-lead", "sales-lead", "quality-control", "roasting-production", "packaging-branding", "farmer-relations", "accountant"];
  const people: Array<[string, string, string, "lead" | "member", string]> = [
    ["operations-lead", "Operations Manager", "Operations & Quality", "lead", "Leads daily operations, from sourcing at origin to quality-checked, ready-to-ship coffee."],
    ["quality-control", "Quality Control Officer", "Operations & Quality", "member", "Checks grading, moisture and cup quality for every lot."],
    ["roasting-production", "Roasting & Production Officer", "Operations & Quality", "member", "Roasts and grinds coffee to each partner's profile."],
    ["packaging-branding", "Packaging & Branding Officer", "Operations & Quality", "member", "Prepares finished packs and branded presentation."],
    ["farmer-relations", "Farmer Relations Officer", "Operations & Quality", "member", "Works with farmers and cooperatives in the Western Province."],
    ["finance-lead", "Finance & Administration Manager", "Finance & Administration", "lead", "Keeps the business organised, compliant and financially sound."],
    ["accountant", "Accountant", "Finance & Administration", "member", "Manages accounts, payments and financial reporting."],
    ["admin-hr", "Administration & HR Officer", "Finance & Administration", "member", "Supports the team, records and day-to-day administration."],
    ["sales-lead", "Sales & Marketing Manager", "Sales & Marketing", "lead", "Builds partnerships and brings Rwandan coffee to new markets."],
    ["sales-export", "Sales & Export Officer", "Sales & Marketing", "member", "Handles wholesale orders, buyers and export enquiries."],
    ["marketing-communications", "Marketing & Communications Officer", "Sales & Marketing", "member", "Shares the Ikamba story across channels and campaigns."],
  ];
  return people.map(([slug, title, department, tier, bio], index) =>
    managedSection(`about-team-member-${slug}`, "/about", 60 + index, {
      groupKey: "about-team-members",
      name: "",
      title,
      department,
      tier,
      bio,
      image: TEAM_PHOTOS.includes(slug) ? `/images/team/${slug}.jpg` : "",
    }),
  );
}

export const defaultCmsData: DefaultCmsData = {
  pages: [
    homePage,
    page(
      "page-origin",
      "/origin",
      "Origin",
      "Origin · Rwanda",
      "Remarkable coffee\nbegins with place",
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
      "From crop to final pack\nOne connected standard",
      "Careful cultivation, considered processing, precision roasting and freshness-focused packaging.",
      "Our Journey | Ikamba Coffee",
      "Follow Ikamba Coffee's connected journey from Rwanda's coffee farms to the final pack.",
    ),
    page(
      "page-coffee",
      "/coffee",
      "Coffee",
      "Coffee formats",
      "One exceptional origin\nFour ways to experience it",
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
      "Build something\nremarkable together",
      "Start a long-term coffee partnership shaped around your market.",
      "Partnerships | Ikamba Coffee",
      "Work with Ikamba on Rwandan coffee sourcing, supply, distribution and retail.",
      "",
    ),
    page(
      "page-about",
      "/about",
      "About",
      "About Ikamba",
      "A story from Rwanda\nMade to be shared",
      "Ikamba Coffee connects Rwanda's landscape, harvest and craft with the people who will enjoy each cup.",
      "About Ikamba Coffee | From Rwanda, with care",
      "Learn about Ikamba Coffee, our connection to Rwanda and the care behind each stage of the coffee journey.",
      "/images/about/coffee-sorting-team.jpg",
    ),
    page(
      "page-services",
      "/services",
      "Services",
      "Services & market focus",
      "Coffee services,\nshaped around your market",
      "From green coffee to finished packs, explore the formats and supply conversations Ikamba offers.",
      "Services | Ikamba Coffee",
      "Explore Ikamba Coffee formats and market services from Rwanda.",
      "/images/photos/roaster-drum.jpg",
    ),
    page(
      "page-media",
      "/media",
      "Media",
      "Stories & gallery",
      "A closer look\nat the Ikamba story",
      "Read stories from the coffee journey and explore imagery from Rwanda.",
      "Media | Ikamba Coffee",
      "Explore Ikamba Coffee stories and a gallery of coffee from Rwanda.",
      "/images/coffee/rwanda-coffee-hills.jpg",
    ),
  ],
  sections: defaultSections,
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
  articles: [
    {
      id: "article-gitesi-highlands",
      collection: "articles",
      slug: "gitesi-highland-origin",
      status: "published",
      updatedAt: now,
      data: {
        title: "Gitesi: coffee shaped by Rwanda's highlands",
        excerpt:
          "A look at the origin and quality profile behind Ikamba Coffee's Gitesi lots in Karongi District.",
        category: "Origin & quality",
        imageUrl: "/images/photos/mountain-coffee-farm.jpg",
        imageAlt: "Coffee shrubs with ripe cherries on a mountain hillside farm",
        body: "Ikamba Coffee’s company profile connects its coffee to Gitesi Coffee Washing Station in Karongi District, Western Province. The growing area sits approximately 1,750–1,800 metres above sea level, where volcanic soils and cool highland conditions shape the setting for coffee cultivation.\n\nThe profile reports 100% Arabica, A15+ screen grading, 10–12% moisture and cupping scores ranging from 86 to 90. These figures describe the company’s stated quality profile; current lot specifications and availability should be confirmed directly with Ikamba.",
      },
    },
    {
      id: "article-coffee-journey",
      collection: "articles",
      slug: "from-harvest-to-final-pack",
      status: "published",
      updatedAt: now,
      data: {
        title: "From harvest to the final pack",
        excerpt:
          "The coffee journey continues through processing, drying, roasting and packaging.",
        category: "The coffee journey",
        imageUrl: "/images/coffee/rwanda-drying-beds.jpg",
        imageAlt: "Coffee drying on raised beds in Rwanda",
        body: "Coffee passes through several stages between harvest and the finished pack. At origin, careful harvesting and processing prepare the coffee for drying and quality checks. Roasting and packaging then help bring it to the format intended for a partner or customer.\n\nIkamba describes its work across green coffee, roasted whole beans and roasted ground coffee. Specific processing methods, roast profiles and pack options can vary, so the team confirms details for each current offering.",
      },
    },
    {
      id: "article-farmers-communities",
      collection: "articles",
      slug: "value-travels-back-to-origin",
      status: "published",
      updatedAt: now,
      data: {
        title: "Making more room for value at origin",
        excerpt:
          "Ikamba's company profile outlines commitments to farmers, cooperatives and coffee-growing communities.",
        category: "People & partnership",
        imageUrl: "/images/photos/hand-picking.jpg",
        imageAlt: "A hand picking ripe red coffee cherries",
        body: "Ikamba's company profile describes a commitment to creating market opportunities for farmers and cooperatives, supporting quality, encouraging value addition and building sustainable partnerships. It also names global promotion of Rwandan coffee and community development among its priorities.\n\nThese commitments reflect the company's stated direction. The profile does not list individual farmer organizations or specific community projects, so current partnership details should be confirmed with the Ikamba team.",
      },
    },
  ],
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
        { label: "About", href: "/about" },
        { label: "Partnerships", href: "/partnerships" },
        { label: "Services", href: "/services" },
        { label: "Media", href: "/media" },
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
      contactEmail: "Ikambacoffee@gmail.com",
      contactPhone: "+250 794 982 978",
      address: "Kicukiro, Kigali City, Rwanda",
      footerDescription: "Rwandan coffee, carefully grown and crafted from farm to final pack.",
      footerTagline: "From Rwanda, with care",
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

export function ensureDefaultNavigationItems(record: CmsRecord): CmsRecord {
  const items = record.data["items"];
  if (record.collection !== "navigation" || !Array.isArray(items)) return record;
  const updatedItems = [...items];
  const additions = [
    { label: "About", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Media", href: "/media" },
  ].filter(
    ({ href }) =>
      !updatedItems.some(
        (item) =>
          typeof item === "object" &&
          item !== null &&
          !Array.isArray(item) &&
          item["href"] === href,
      ),
  );
  if (!additions.length) return record;
  const partnershipsIndex = updatedItems.findIndex(
    (item) =>
      typeof item === "object" &&
      item !== null &&
      !Array.isArray(item) &&
      item["href"] === "/partnerships",
  );
  updatedItems.splice(
    partnershipsIndex < 0 ? updatedItems.length : partnershipsIndex,
    0,
    ...additions,
  );
  return {
    ...record,
    updatedAt: new Date().toISOString(),
    data: { ...record.data, items: updatedItems },
  };
}
