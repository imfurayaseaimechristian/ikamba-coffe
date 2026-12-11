import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import type { CmsRecord } from "@/lib/cms-types";
import { getSiteImage } from "@/lib/site-images";
import { CoffeeMedia } from "@/components/CoffeeMedia";
import { textData } from "@/lib/site-text";

export type ClosingPage =
  | "home"
  | "origin"
  | "journey"
  | "coffee"
  | "about"
  | "services"
  | "media"
  | "partnerships"
  | "partnerWithUs"
  | "profile"
  | "product"
  | "service"
  | "article";

type ClosingCopy = {
  kicker: string;
  title: string;
  emphasis: string;
  body: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};

/** Text for the closing invitation above the footer, per page (editable in Website text). */
export const closingContent = textData("closing", {
  shared: {
    seal: "From Rwanda · With care · Grown with purpose · ",
    noteTitle: "1,750–1,800 m",
    noteText: "Gitesi washing station · Karongi District",
    contactHeading: "Talk to the team",
  },
  pages: {
    home: {
      kicker: "Partnerships & supply",
      title: "Bring Rwandan coffee",
      emphasis: "closer to your market",
      body: "Work with Ikamba across supply, distribution, retail and long-term partnerships, from graded green beans to retail-ready packs.",
      primaryLabel: "Start a conversation",
      primaryHref: "/partner-with-us",
      secondaryLabel: "Explore our coffee",
      secondaryHref: "/coffee",
    },
    origin: {
      kicker: "Continue the journey",
      title: "From the hills of Karongi",
      emphasis: "to every careful step",
      body: "See how cherries picked around Gitesi become graded green coffee, roasted beans and finished packs ready for market.",
      primaryLabel: "Follow the journey",
      primaryHref: "/journey",
      secondaryLabel: "Partner with us",
      secondaryHref: "/partner-with-us",
    },
    journey: {
      kicker: "Ready for market",
      title: "From crop to craft,",
      emphasis: "now in your hands",
      body: "Explore green coffee, roasted beans, ground coffee and retail-ready formats shaped by every stage of this journey.",
      primaryLabel: "Explore our coffee",
      primaryHref: "/coffee",
      secondaryLabel: "Talk to Ikamba",
      secondaryHref: "/partner-with-us",
    },
    coffee: {
      kicker: "Custom requirements",
      title: "Need a format built",
      emphasis: "around your market?",
      body: "Tell us about volumes, roast profiles, grind sizes and packaging. We will help you find the right Ikamba coffee for your customers.",
      primaryLabel: "Talk with Ikamba",
      primaryHref: "/partner-with-us",
      secondaryLabel: "See our services",
      secondaryHref: "/services",
    },
    about: {
      kicker: "Continue the conversation",
      title: "Bring the story closer",
      emphasis: "to your market",
      body: "Tell us about your market and the coffee format you have in mind. The Ikamba team can help you explore a thoughtful next step.",
      primaryLabel: "Explore partnerships",
      primaryHref: "/partnerships",
      secondaryLabel: "Read the company profile",
      secondaryHref: "/company-profile",
    },
    services: {
      kicker: "A partnership that starts with listening",
      title: "Let’s find the right format",
      emphasis: "for your next step",
      body: "Tell us about your market, the coffee format you are considering and the details you would like to confirm. The team can help you explore a practical way forward.",
      primaryLabel: "Start a conversation",
      primaryHref: "/partner-with-us",
      secondaryLabel: "Explore our coffee",
      secondaryHref: "/coffee",
    },
    media: {
      kicker: "Stories from origin",
      title: "Have a story to share",
      emphasis: "or a question to ask?",
      body: "Press, partners and coffee lovers are welcome. Reach out for photos, interviews or details about Ikamba coffee.",
      primaryLabel: "Contact Ikamba",
      primaryHref: "/partner-with-us",
      secondaryLabel: "Discover our origin",
      secondaryHref: "/origin",
    },
    partnerships: {
      kicker: "Where to next",
      title: "Taste the origin",
      emphasis: "before you partner",
      body: "Explore the coffee formats and services Ikamba prepares for hotels, offices, retailers and international buyers.",
      primaryLabel: "Explore our coffee",
      primaryHref: "/coffee",
      secondaryLabel: "See our services",
      secondaryHref: "/services",
    },
    partnerWithUs: {
      kicker: "Before you write",
      title: "Get to know",
      emphasis: "the coffee behind Ikamba",
      body: "Read the company profile for our origin, quality indicators, services and the team leading Ikamba.",
      primaryLabel: "Read the company profile",
      primaryHref: "/company-profile",
      secondaryLabel: "Explore our coffee",
      secondaryHref: "/coffee",
    },
    profile: {
      kicker: "Thank you for reading",
      title: "Let’s grow something",
      emphasis: "remarkable together",
      body: "Partner with Ikamba for green coffee, roasting, packaging and export support, carefully sourced in Rwanda.",
      primaryLabel: "Partner with us",
      primaryHref: "/partner-with-us",
      secondaryLabel: "Explore our coffee",
      secondaryHref: "/coffee",
    },
    product: {
      kicker: "Rooted in origin",
      title: "Made to be shared,",
      emphasis: "ready for your market",
      body: "Ask about current lots, roast profiles, grind sizes, packaging and availability for this coffee.",
      primaryLabel: "Enquire about this coffee",
      primaryHref: "/partner-with-us",
      secondaryLabel: "See all coffee",
      secondaryHref: "/coffee",
    },
    service: {
      kicker: "Start with a conversation",
      title: "Let’s explore",
      emphasis: "what fits your market",
      body: "Share your requirements with Ikamba. Current availability, specifications and timing can be confirmed directly for your enquiry.",
      primaryLabel: "Contact Ikamba",
      primaryHref: "/partner-with-us",
      secondaryLabel: "All services",
      secondaryHref: "/services",
    },
    article: {
      kicker: "From Rwanda, with care",
      title: "Discover the coffee",
      emphasis: "behind the story",
      body: "Explore Ikamba’s coffee formats or start a conversation with the team about your market.",
      primaryLabel: "Explore our coffee",
      primaryHref: "/coffee",
      secondaryLabel: "Partner with us",
      secondaryHref: "/partner-with-us",
    },
  } satisfies Record<ClosingPage, ClosingCopy>,
});

function settingText(settings: CmsRecord | null | undefined, field: string, fallback: string) {
  const value = settings?.data[field];
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

/** The closing invitation shown above the footer on every page. */
export function SiteClosing({
  page,
  settings,
}: {
  page: ClosingPage;
  settings: CmsRecord | null | undefined;
}) {
  const copy = closingContent.pages[page];
  const shared = closingContent.shared;
  const email = settingText(settings, "contactEmail", "Ikambacoffee@gmail.com");
  const phone = settingText(settings, "contactPhone", "+250 794 982 978");
  const address = settingText(settings, "address", "Kicukiro, Kigali City, Rwanda");
  const seal = shared.seal;
  return (
    <section className="site-closing" aria-labelledby={`site-closing-${page}`}>
      <div className="site-closing-inner">
        <div className="site-closing-copy">
          <p className="site-closing-kicker">
            <span aria-hidden="true" />
            {copy.kicker}
          </p>
          <h2 id={`site-closing-${page}`}>
            {copy.title} <em>{copy.emphasis}</em>
          </h2>
          <p className="site-closing-body">{copy.body}</p>
          <div className="site-closing-actions">
            <a className="site-closing-primary" href={copy.primaryHref}>
              {copy.primaryLabel}
              <span aria-hidden="true">
                <ArrowRight size={17} />
              </span>
            </a>
            <a className="site-closing-secondary" href={copy.secondaryHref}>
              {copy.secondaryLabel} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="site-closing-contact">
            <span className="site-closing-contact-heading">{shared.contactHeading}</span>
            <ul>
              <li>
                <a href={`mailto:${email}`}>
                  <Mail size={15} aria-hidden="true" /> {email}
                </a>
              </li>
              <li>
                <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>
                  <Phone size={15} aria-hidden="true" /> {phone}
                </a>
              </li>
              <li>
                <span>
                  <MapPin size={15} aria-hidden="true" /> {address}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-closing-visual">
          <figure className="site-closing-photo">
            <CoffeeMedia src={getSiteImage(settings, `closing.${page}`)} alt="" />
          </figure>
          <div className="site-closing-seal" aria-hidden="true">
            <svg viewBox="0 0 160 160">
              <defs>
                <path id={`seal-${page}`} d="M80 80 m-62 0 a62 62 0 1 1 124 0 a62 62 0 1 1 -124 0" />
              </defs>
              <text>
                <textPath href={`#seal-${page}`} textLength="386">
                  {seal.toUpperCase()}
                </textPath>
              </text>
            </svg>
            <span className="site-closing-bean">
              <svg viewBox="0 0 40 52">
                <ellipse cx="20" cy="26" rx="15" ry="22" />
                <path d="M20 6c-7 9 7 19 0 40" />
              </svg>
            </span>
          </div>
          <div className="site-closing-note">
            <strong>{shared.noteTitle}</strong>
            <span>{shared.noteText}</span>
          </div>
        </div>
      </div>

      <svg
        className="site-closing-hills"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          className="hill-far"
          d="M0 70 C140 30 260 40 380 62 S620 30 760 48 S1020 86 1160 52 S1360 34 1440 50 V120 H0Z"
        />
        <path
          className="hill-mid"
          d="M0 92 C120 66 250 70 360 84 S600 58 740 76 S980 102 1120 80 S1340 62 1440 78 V120 H0Z"
        />
        <path
          className="hill-near"
          d="M0 120 V104 C160 90 300 96 420 104 S700 88 860 100 S1140 116 1280 102 S1400 96 1440 100 V120Z"
        />
      </svg>
    </section>
  );
}
