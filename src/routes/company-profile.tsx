import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Handshake,
  HeartHandshake,
  Leaf,
  Lightbulb,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import officialDarkLogo from "@/assets/official-logo-dark.png";
import { SiteImagesProvider, SiteImg } from "@/components/SiteImage";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getRecordText } from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";
import { applySiteText, textData, tx } from "@/lib/site-text";
import { SiteClosing } from "@/components/SiteClosing";

export const Route = createFileRoute("/company-profile")({
  loader: () => getPublicCmsData(),
  head: ({ loaderData }) => {
    const page = loaderData?.pages.find((item) => item.slug === "/about");
    return {
      meta: [
        { title: "Company Profile | Ikamba Coffee" },
        {
          name: "description",
          content: getRecordText(
            page,
            "seoDescription",
            "Read the Ikamba Coffee company profile: our story, coffee origin, products, services and values.",
          ),
        },
      ],
    };
  },
  component: CompanyProfilePage,
});

const PHONE = "+250 794 982 978";
const EMAIL = "Ikambacoffee@gmail.com";

/** Staggered entrance index for the elements of a page. */
const rise = (i: number) => ({ "--i": i }) as CSSProperties;

type Chapter = { id: string; title: string; teaser?: string; render: () => ReactNode };

const chapters: Chapter[] = textData("profile.chapters", [
  {
    id: "cover",
    title: "Ikamba Coffee Ltd",
    render: () => (
      <div className="cp-cover">
        <SiteImg className="cp-cover-bg" slot="profile.cover" alt="" />
        <div className="cp-cover-inner">
          <img
            className="cp-cover-logo cp-rise"
            style={rise(0)}
            src={officialDarkLogo}
            alt="Ikamba Coffee"
          />
          <p className="cp-label cp-rise" style={rise(1)}>
            {tx("profile.d24dd8", "Company profile · Est. 2024")}</p>
          <h1 className="cp-rise" style={rise(2)}>
            {tx("profile.3b3cf4", "Ikamba Coffee Ltd")}</h1>
          <p className="cp-cover-tagline cp-rise" style={rise(3)}>
            {tx("profile.58a3a7", "Promoting Rwandan coffee to the world")}</p>
          <span className="cp-motif cp-rise" style={rise(4)} aria-hidden="true" />
          <p className="cp-cover-place cp-rise" style={rise(5)}>
            {tx("profile.b8872e", "Gitesi · Karongi District · Western Province · Rwanda")}</p>
          <blockquote className="cp-cover-quote cp-rise" style={rise(6)}>
            {tx("profile.1be191", "Rwanda’s coffee heritage. Our passion. Your experience.")}</blockquote>
        </div>
      </div>
    ),
  },
  {
    id: "overview",
    teaser: "Who we are, where we work and how to reach us.",
    title: "Company overview",
    render: () => (
      <div className="cp-page cp-split">
        <header className="cp-head">
          <h2 className="cp-rise" style={rise(1)}>
            {tx("profile.9069bf", "Company ")}<em>{tx("profile.fed758", "overview")}</em>
          </h2>
          <p className="cp-lede cp-rise" style={rise(2)}>
            {tx("profile.94dfe0", "A Rwandan coffee company adding value from origin to market, with roots in the highlands of the Western Province.")}</p>
          <figure className="cp-photo cp-photo-arch cp-rise" style={rise(3)}>
            <SiteImg slot="profile.overview" />
          </figure>
        </header>
        <dl className="cp-facts">
          {[
            [tx("profile.1e5f7d", "Company name"), tx("profile.3b3cf4", "Ikamba Coffee Ltd")],
            [tx("profile.916d8e", "Trademark / brand"), tx("profile.b46d9b", "IKAMBA COFFEE")],
            [tx("profile.a8fdc3", "Founder & CEO"), tx("profile.9cd23c", "Engineer Hakizimana Celestin")],
            [tx("profile.622225", "Headquarters"), tx("profile.307e59", "Kigali, Rwanda")],
            [tx("profile.73e9d3", "Business sector"), tx("profile.e628aa", "Coffee value addition, processing, trading & marketing")],
            [
              tx("profile.8b4e13", "Origin processing partner"),
              tx("profile.f40d44", "Gitesi Coffee Washing Station, Karongi District, Western Province"),
            ],
            [tx("profile.22786d", "Altitude"), tx("profile.faa75a", "1,750 – 1,800 metres above sea level")],
            [tx("profile.8da2e3", "Tax identification (TIN)"), "139797754"],
          ].map(([term, value], index) => (
            <div className="cp-rise" style={rise(index + 2)} key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          <div className="cp-rise" style={rise(10)}>
            <dt>{tx("profile.77064d", "Phone")}</dt>
            <dd>
              <a href={`tel:${PHONE.replace(/\s/g, "")}`}>{PHONE}</a>
            </dd>
          </div>
          <div className="cp-rise" style={rise(11)}>
            <dt>{tx("profile.84add5", "Email")}</dt>
            <dd>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </dd>
          </div>
        </dl>
      </div>
    ),
  },
  {
    id: "story",
    teaser: "A childhood connection that became a vision for Rwandan coffee.",
    title: "Our story",
    render: () => (
      <div className="cp-page">
        <div className="cp-story">
          <div>
            <h2 className="cp-rise" style={rise(1)}>
              {tx("profile.bb463f", "Our ")}<em>{tx("profile.d01593", "story")}</em>
            </h2>
            <p className="cp-dropcap cp-rise" style={rise(2)}>
              {tx("profile.d50b65", "Ikamba Coffee Ltd was founded by Engineer Hakizimana Celestin in 2024, an Agricultural Engineering graduate whose passion for coffee began during his childhood in Rwanda’s Western Province.")}</p>
            <p className="cp-rise" style={rise(3)}>
              {tx("profile.f48716", "Growing up in a family where coffee played an important role in supporting livelihoods, he witnessed firsthand the importance of coffee farming to rural households and communities. His academic background in Agricultural Engineering, combined with personal experience of coffee-growing communities, inspired him to improve the coffee value chain.")}</p>
            <p className="cp-rise" style={rise(4)}>
              {tx("profile.f0ae67", "He established Ikamba Coffee Ltd with a vision of transforming Rwanda’s agricultural heritage into a competitive business that adds value to Rwandan coffee, creates opportunities for farmers, and connects locally sourced coffee with broader markets.")}</p>
          </div>
          <figure className="cp-photo cp-photo-tall cp-rise" style={rise(2)}>
            <SiteImg slot="profile.story" />
          </figure>
        </div>
        <blockquote className="cp-pullquote cp-rise" style={rise(5)}>
          {tx("profile.774457", "Coffee is more than an agricultural product. It represents Rwanda’s heritage, the hard work of its farmers, and an opportunity to create sustainable economic value for communities and businesses.")}</blockquote>
        <div className="cp-duo">
          <article className="cp-rise" style={rise(6)}>
            <p className="cp-label">{tx("profile.0f2b1d", "Our mission")}</p>
            <p>
              {tx("profile.5494a8", "To source, develop, and deliver high-quality Rwandan coffee products while creating sustainable value for farmers, customers, and communities.")}</p>
          </article>
          <article className="cp-rise" style={rise(7)}>
            <p className="cp-label">{tx("profile.d690f2", "Our vision")}</p>
            <p>
              {tx("profile.7b693d", "To become a leading internationally recognized Rwandan coffee brand, celebrated for quality, authenticity, and sustainable partnerships.")}</p>
          </article>
        </div>
      </div>
    ),
  },
  {
    id: "products",
    title: "Products & quality",
    render: () => (
      <div className="cp-divider">
        <SiteImg className="cp-cover-bg" slot="profile.products-cover" alt="" />
        <div className="cp-divider-inner">
          <p className="cp-label cp-rise" style={rise(0)}>
            {tx("profile.b11ee2", "Part two")}</p>
          <h2 className="cp-rise" style={rise(1)}>
            {tx("profile.fe0a09", "Products")}<em>{tx("profile.e15ae4", "& quality profile")}</em>
          </h2>
          <span className="cp-motif cp-rise" style={rise(2)} aria-hidden="true" />
          <p className="cp-cover-place cp-rise" style={rise(3)}>
            {tx("profile.b8872e", "Gitesi · Karongi District · Western Province · Rwanda")}</p>
        </div>
      </div>
    ),
  },
  {
    id: "origin",
    teaser: "Volcanic highlands, careful grading and a cup that scores 86 to 90.",
    title: "Origin & quality profile",
    render: () => (
      <div className="cp-page cp-page-dark">
        <header className="cp-head cp-head-wide">
          <h2 className="cp-rise" style={rise(1)}>
            {tx("profile.ce59db", "Coffee origin ")}<em>{tx("profile.e15ae4", "& quality profile")}</em>
          </h2>
        </header>
        <div className="cp-origin">
          <div>
            <p className="cp-lede cp-rise" style={rise(2)}>
              <strong>{tx("profile.2e4a21", "A single origin coffee")}</strong> {tx("profile.17ca92", " sourced from the highlands of Gitesi, Karongi District, in Rwanda’s Western Province, grown at approximately 1,750 to 1,800 metres above sea level in a high-altitude volcanic environment.")}</p>
            <p className="cp-rise" style={rise(3)}>
              {tx("profile.fdbb18", "Cool mountain conditions and fertile volcanic soils contribute to the coffee’s exceptional and distinctive character. Through our partnership with Gitesi Coffee Washing Station, every batch is carefully graded and precision-processed to preserve origin character.")}</p>
            <ul className="cp-notes cp-rise" style={rise(4)} aria-label="Flavour notes">
              {[
                tx("profile.73af2b", "Rich aroma"),
                tx("profile.01d128", "Natural sweetness"),
                tx("profile.3314f5", "Vibrant acidity"),
                tx("profile.697aca", "Smooth body"),
                tx("profile.e9a5a9", "Balanced flavour"),
                tx("profile.a0e531", "Clean finish"),
              ].map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
          <div className="cp-specs">
            {[
              [tx("profile.cc1f58", "A15+"), tx("profile.ddab53", "Screen size")],
              ["10–12%", tx("profile.2888a8", "Moisture content")],
              ["100%", tx("profile.6b387a", "Arabica")],
              ["86–90", tx("profile.0d5851", "Cupping score")],
            ].map(([value, label], index) => (
              <div className="cp-spec cp-rise" style={rise(index + 3)} key={label}>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="cp-origin-strip">
          {[
            [tx("profile.21a2fc", "1,750–1,800 m"), tx("profile.22786d", "Altitude")],
            [tx("profile.a3ad07", "Volcanic soils"), tx("profile.f2110e", "Soil type")],
            [tx("profile.71072d", "Karongi District"), tx("profile.44ab85", "Origin")],
            [tx("profile.7df025", "Gitesi Washing Station"), tx("profile.e63451", "Processing")],
          ].map(([value, label], index) => (
            <div className="cp-rise" style={rise(index + 6)} key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
        <blockquote className="cp-pullquote cp-pullquote-light cp-rise" style={rise(10)}>
          {tx("profile.9396ac", "From the volcanic highlands of Gitesi to your cup: a taste of Rwanda’s finest coffee, 100% Arabica cupping at 86 to 90 points.")}</blockquote>
      </div>
    ),
  },
  {
    id: "types",
    teaser: "Green, roasted and ground: one origin, three ways to enjoy it.",
    title: "Types of coffee delivered",
    render: () => (
      <div className="cp-page">
        <header className="cp-head cp-head-wide">
          <h2 className="cp-rise" style={rise(1)}>
            {tx("profile.7f1fde", "Types of coffee ")}<em>{tx("profile.f81891", "delivered")}</em>
          </h2>
          <p className="cp-lede cp-rise" style={rise(2)}>
            {tx("profile.6e9b4e", "From ")}<mark>{tx("profile.bc74f4", "green")}</mark> {tx("profile.edf7e0", " coffee bean to ")}<mark>{tx("profile.4b68d5", "roasted")}</mark> {tx("profile.46484f", " bean, available as whole")}{" "}
            <mark>{tx("profile.3cf7c8", "beans")}</mark> {tx("profile.439ac6", " or ")}<mark>{tx("profile.cd12af", "ground")}</mark> {tx("profile.d77540", " coffee.")}</p>
        </header>
        <div className="cp-products">
          {[
            {
              slot: "profile.product-green",
              alt: "Raw green coffee beans in a woven basket",
              title: tx("profile.190ad9", "Green coffee beans"),
              text: tx("profile.aab416", "Export-grade green beans graded by screen size and moisture content, ideal for commercial roasters and traders."),
            },
            {
              slot: "profile.product-roasted",
              alt: "Roasted coffee beans in a burlap sack with metal scoops",
              title: tx("profile.7cb36c", "Roasted coffee beans"),
              text: tx("profile.cbc5f5", "Whole bean coffee roasted from light to dark profiles, for customers who grind fresh for maximum aroma and flavour."),
            },
            {
              slot: "profile.product-ground",
              alt: "Coffee beans, fresh grounds and a finished cup",
              title: tx("profile.5fbce8", "Roasted ground coffee"),
              text: tx("profile.b69d86", "Freshly ground coffee tailored to different grind sizes for convenient brewing across preparation methods."),
            },
          ].map((product, index) => (
            <article className="cp-product cp-rise" style={rise(index + 3)} key={product.title}>
              <figure>
                <SiteImg slot={product.slot} alt={product.alt} />
              </figure>
              <span className="cp-product-num">0{index + 1}</span>
              <h3>{product.title}</h3>
              <p>{product.text}</p>
            </article>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "services",
    teaser: "Six services that carry coffee from origin to every market.",
    title: "Services & market focus",
    render: () => (
      <div className="cp-page">
        <header className="cp-head cp-head-wide">
          <h2 className="cp-rise" style={rise(1)}>
            {tx("profile.7c4a3b", "Our services ")}<em>{tx("profile.ded7f3", "& market focus")}</em>
          </h2>
        </header>
        <div className="cp-services">
          {[
            [tx("profile.c69dc4", "Coffee sourcing & trading"), tx("profile.4c65d6", "Direct from Western Province farmers and cooperatives.")],
            [tx("profile.b6f1b7", "Coffee roasting & grinding"), tx("profile.026a3c", "Small batch and custom roasting to client specifications.")],
            [tx("profile.44d875", "Packaging & branding"), tx("profile.a9a852", "Professional packaging and custom branded solutions.")],
            [tx("profile.681217", "Marketing & promotion"), tx("profile.a610d8", "Brand development and market promotion activities.")],
            [tx("profile.b05b10", "Wholesale supply"), tx("profile.b96d2d", "Bulk orders for hotels, cafés, restaurants, and distributors.")],
            [tx("profile.f81f0d", "Export support"), tx("profile.5cfc72", "Connecting Rwandan coffee with international buyers.")],
          ].map(([title, text], index) => (
            <article className="cp-service cp-rise" style={rise(index + 2)} key={title}>
              <span>0{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className="cp-markets cp-rise" style={rise(8)}>
          <p className="cp-label">{tx("profile.85dd29", "Target markets")}</p>
          <ul>
            {[
              tx("profile.e15b93", "Hotels & restaurants"),
              tx("profile.bb4c6a", "Corporate offices"),
              tx("profile.db008d", "Retail & supermarkets"),
              tx("profile.63445d", "Embassies & institutions"),
              tx("profile.424752", "Coffee traders & roasters"),
              tx("profile.c96b51", "International distributors"),
              tx("profile.985347", "Individual consumers"),
              tx("profile.734b25", "Online channels"),
            ].map((market) => (
              <li key={market}>{market}</li>
            ))}
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: "values",
    teaser: "Seven principles that guide every decision we make.",
    title: "Our core values",
    render: () => (
      <div className="cp-page cp-page-dark">
        <header className="cp-head cp-head-wide">
          <h2 className="cp-rise" style={rise(1)}>
            {tx("profile.29be00", "Our core ")}<em>{tx("profile.048b0c", "values")}</em>
          </h2>
        </header>
        <div className="cp-values">
          {[
            [Award, tx("profile.a60f2c", "Quality"), tx("profile.61eb6a", "High standards throughout sourcing, roasting, packaging, and delivery.")],
            [ShieldCheck, tx("profile.9c7de2", "Integrity"), tx("profile.61fef9", "Honesty, transparency, accountability, and respect in all we do.")],
            [Handshake, tx("profile.de4763", "Partnership"), tx("profile.f4af5e", "Long-term relationships with farmers, customers, and institutional partners.")],
            [Lightbulb, tx("profile.1adba6", "Innovation"), tx("profile.46a5ad", "Better ways to add value to Rwandan coffee and respond to market needs.")],
            [Leaf, tx("profile.31bc1b", "Sustainability"), tx("profile.9f8f58", "Responsible practices contributing to coffee-growing community development.")],
            [Sparkles, tx("profile.6d2fae", "Excellence"), tx("profile.471de0", "Continuous improvement in products, operations, and customer relationships.")],
            [HeartHandshake, tx("profile.9469d3", "Customer first"), tx("profile.f06fb7", "Understanding customer needs and providing reliable products and services.")],
          ].map(([Icon, title, text], index) => {
            const ValueIcon = Icon as typeof Award;
            return (
              <article className="cp-value cp-rise" style={rise(index + 2)} key={title as string}>
                <ValueIcon size={22} aria-hidden="true" />
                <h3>{title as string}</h3>
                <p>{text as string}</p>
              </article>
            );
          })}
        </div>
      </div>
    ),
  },
  {
    id: "commitment",
    teaser: "Why our work begins and ends with the people who grow coffee.",
    title: "Farmers & communities",
    render: () => (
      <div className="cp-page">
        <div className="cp-commit-head">
          <header className="cp-head">
            <h2 className="cp-rise" style={rise(1)}>
              {tx("profile.eb998b", "Commitment to farmers ")}<em>{tx("profile.62446b", "& communities")}</em>
            </h2>
            <p className="cp-lede cp-rise" style={rise(2)}>
              {tx("profile.fd4280", "The quality and reputation of Rwandan coffee begins with the people who cultivate it. We work with coffee farmers and cooperatives in the Western Province, strengthening the connection between coffee production and market opportunities.")}</p>
          </header>
          <figure className="cp-photo cp-photo-arch cp-rise" style={rise(2)}>
            <SiteImg slot="profile.farmers" />
          </figure>
        </div>
        <ol className="cp-commitments">
          {[
            [tx("profile.1a641c", "Creating market opportunities"), tx("profile.07896b", "Connecting coffee farmers and cooperatives with reliable buyers and broader markets, helping increase opportunities to reach consumers in Rwanda and internationally.")],
            [tx("profile.3e3825", "Promoting quality coffee"), tx("profile.941645", "Encouraging quality throughout the value chain, from farming and harvesting to processing, roasting, and marketing, to promote Rwanda's distinctive coffee reputation.")],
            [tx("profile.9ffced", "Supporting value addition"), tx("profile.02fcfa", "Through trading, roasting, grinding, packaging, and branding, contributing to adding value to Rwandan coffee and creating opportunities within the local industry.")],
            [tx("profile.c0cc2d", "Building sustainable partnerships"), tx("profile.2cb67f", "Establishing long-term, mutually beneficial relationships with farmers, cooperatives, and industry stakeholders based on trust, transparency, and shared objectives.")],
            [tx("profile.4fb329", "Promoting Rwandan coffee globally"), tx("profile.75585b", "Through the IKAMBA COFFEE brand, increasing awareness and expanding market opportunities to connect coffee-growing communities with a wider customer base.")],
            [tx("profile.ca7915", "Contributing to community development"), tx("profile.770b30", "Aspiring to contribute to improved livelihoods in coffee-growing communities by supporting responsible practices and sustainable economic opportunities.")],
          ].map(([title, text], index) => (
            <li className="cp-rise" style={rise(index + 3)} key={title}>
              <span>0{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    ),
  },
  {
    id: "contact",
    title: "Contact & partnerships",
    render: () => (
      <div className="cp-contact">
        <SiteImg className="cp-cover-bg" slot="profile.contact-cover" alt="" />
        <div className="cp-contact-inner">
          <h2 className="cp-rise" style={rise(1)}>
            {tx("profile.f07c9d", "Contact ")}<em>{tx("profile.84f5a4", "& partnership enquiries")}</em>
          </h2>
          <p className="cp-lede cp-rise" style={rise(2)}>
            {tx("profile.0e65ca", "We welcome partnerships with hotels, restaurants, specialty coffee shops, corporate offices, embassies, and international distributors. To place an order, discuss wholesale pricing, arrange a product tasting, or explore partnership opportunities, please contact us.")}</p>
          <div className="cp-contact-cards">
            <a className="cp-rise" style={rise(3)} href={`tel:${PHONE.replace(/\s/g, "")}`}>
              <Phone size={20} aria-hidden="true" />
              <span>{tx("profile.77064d", "Phone")}</span>
              <strong>{PHONE}</strong>
            </a>
            <a className="cp-rise" style={rise(4)} href={`mailto:${EMAIL}`}>
              <Mail size={20} aria-hidden="true" />
              <span>{tx("profile.84add5", "Email")}</span>
              <strong>{EMAIL}</strong>
            </a>
            <div className="cp-rise" style={rise(5)}>
              <MapPin size={20} aria-hidden="true" />
              <span>{tx("profile.d219c6", "Location")}</span>
              <strong>{tx("profile.03af03", "Kicukiro, Kigali City, Rwanda")}</strong>
            </div>
          </div>
          <p className="cp-signoff cp-rise" style={rise(6)}>
            {tx("profile.14561c", "Promoting Rwandan coffee. Empowering farmers. Connecting Rwanda to the world.")}</p>
          <Link to="/partner-with-us" className="cp-cta cp-rise" style={rise(7)}>
            {tx("profile.423427", "Start a partnership ")}<ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    ),
  },
]);

/** Chapters that open across the whole book instead of a two-page spread. */
const SPREAD_CHAPTERS = new Set(["cover", "products", "contact"]);

/** A coffee cup that fills as the reader moves through the profile. */
function ProgressCup({ value }: { value: number }) {
  const level = 34 - 24 * value;
  return (
    <svg className="cp-cup-art" viewBox="0 0 48 44" aria-hidden="true">
      <defs>
        <clipPath id="cp-cup-clip">
          <path d="M8 10h28l-3 24a6 6 0 0 1-6 5H17a6 6 0 0 1-6-5Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#cp-cup-clip)">
        <rect className="cp-cup-coffee" x="0" y={level} width="48" height="44" />
        <path
          className="cp-cup-crema"
          d={`M0 ${level} q6 -2.4 12 0 t12 0 t12 0 t12 0 v3 H0Z`}
        />
      </g>
      <path className="cp-cup-line" d="M8 10h28l-3 24a6 6 0 0 1-6 5H17a6 6 0 0 1-6-5Z" />
      <path className="cp-cup-line" d="M35.4 15h3.1a5 5 0 0 1 0 10h-4.3" />
      <path className="cp-cup-steam" d="M17 6c-2-2 2-3 0-5M23 6c-2-2 2-3 0-5M29 6c-2-2 2-3 0-5" />
    </svg>
  );
}

/** Hand-drawn coffee branch for the chapter opener. */
function BranchArt() {
  return (
    <svg className="cp-branch-art" viewBox="0 0 220 160" aria-hidden="true">
      <path className="stem" d="M6 150 C60 120 90 96 120 70 S180 22 214 8" />
      <path className="stem" d="M92 92 C96 70 110 58 128 50" />
      <path className="leaf" d="M44 128 C40 104 58 90 78 88 C78 110 66 124 44 128Z" />
      <path className="leaf" d="M150 46 C150 22 170 12 192 14 C186 34 172 46 150 46Z" />
      <path className="leaf" d="M112 76 C126 92 148 94 162 86 C150 70 130 66 112 76Z" />
      <path className="leaf leaf-soft" d="M64 116 C80 128 100 128 112 118 C100 104 80 104 64 116Z" />
      <circle className="cherry" cx="98" cy="100" r="8" />
      <circle className="cherry" cx="112" cy="96" r="7" />
      <circle className="cherry cherry-ripe" cx="104" cy="112" r="7.5" />
      <circle className="cherry cherry-green" cx="132" cy="58" r="6" />
      <circle className="cherry" cx="142" cy="64" r="6.5" />
    </svg>
  );
}

function CompanyProfilePage() {
  const cms = Route.useLoaderData();
  applySiteText(cms.settings);
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const readerRef = useRef<HTMLElement>(null);
  const touchStart = useRef<number | null>(null);
  const total = chapters.length;
  const chapter = chapters[active]!;
  const isSpread = SPREAD_CHAPTERS.has(chapter.id);
  const progress = (active + 1) / total;

  const goTo = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(total - 1, index));
      if (next === active) return;
      setDirection(next > active ? "next" : "prev");
      setActive(next);
      const top = readerRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) readerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [active, total],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      if (event.key === "ArrowRight") goTo(active + 1);
      else if (event.key === "ArrowLeft") goTo(active - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, goTo]);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <SiteImagesProvider settings={cms.settings}>
    <main className="site-page inner-page cp-page-root">
      <SiteHeader navigation={cms.navigation} />
      <section className="cp-reader" ref={readerRef} aria-label="Ikamba Coffee company profile">
        <header className="cp-topbar">
          <Link to="/about" className="cp-back">
            <ArrowLeft size={15} aria-hidden="true" /> {tx("profile.87ec2c", " About")}</Link>
          <div className="cp-topbar-title">
            <span>{tx("profile.3b3cf4", "Ikamba Coffee Ltd")}</span>
            <strong>
              {tx("profile.c9a1e2", "The company ")}<em>{tx("profile.5d45a0", "profile")}</em>
            </strong>
          </div>
          <div
            className="cp-cup"
            role="progressbar"
            aria-label="Reading progress"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={active + 1}
          >
            <ProgressCup value={progress} />
            <span>
              {pad(active + 1)}
              <small>/{pad(total)}</small>
            </span>
          </div>
        </header>

        <nav className="cp-branch" aria-label="Chapters">
          <ol>
            {chapters.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`cp-cherry${index === active ? " is-active" : index < active ? " is-read" : ""}`}
                  aria-current={index === active ? "step" : undefined}
                  onClick={() => goTo(index)}
                >
                  <i aria-hidden="true" />
                  <span>
                    <small>{pad(index + 1)}</small>
                    {item.title}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div
          className={`cp-book${isSpread ? " is-spread" : ""}`}
          onTouchStart={(event) => {
            touchStart.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            const end = event.changedTouches[0]?.clientX;
            touchStart.current = null;
            if (start === null || end === undefined || Math.abs(end - start) < 60) return;
            goTo(end < start ? active + 1 : active - 1);
          }}
        >
          {!isSpread && (
            <aside className={`cp-plate is-${direction}`} key={`plate-${chapter.id}`}>
              <span className="cp-plate-kicker">{tx("profile.46b005", "Chapter")}</span>
              <strong className="cp-plate-num">{pad(active + 1)}</strong>
              <p className="cp-plate-title">{chapter.title}</p>
              {chapter.teaser && <p className="cp-plate-teaser">{chapter.teaser}</p>}
              <BranchArt />
              <span className="cp-plate-folio">{tx("profile.272aba", "Ikamba Coffee · Company profile")}</span>
            </aside>
          )}
          <div
            role="region"
            key={chapter.id}
            className={`cp-sheet cp-sheet-${chapter.id} is-${direction}`}
            aria-label={`Page ${active + 1} of ${total}: ${chapter.title}`}
          >
            {chapter.render()}
            <footer className="cp-sheet-foot">
              <span>{tx("profile.58a3a7", "Promoting Rwandan coffee to the world")}</span>
              <span>
                {pad(active + 1)} — {pad(total)}
              </span>
            </footer>
          </div>
        </div>

        <nav className="cp-controls" aria-label="Page navigation">
          <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0}>
            <ArrowLeft size={17} aria-hidden="true" />
            <span>{tx("profile.50f942", "Previous")}</span>
          </button>
          <p className="cp-hint">{tx("profile.c0b8c6", "Use ← → keys or swipe to turn the page")}</p>
          <button
            type="button"
            className="cp-next"
            onClick={() => goTo(active + 1)}
            disabled={active === total - 1}
          >
            <span>
              <small>{active < total - 1 ? tx("profile.153dd6", "Next chapter") : tx("profile.432bea", "You've reached")}</small>
              {active < total - 1 ? chapters[active + 1]!.title : tx("profile.73e47d", "The end")}
            </span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </nav>
      </section>
      <SiteClosing page="profile" settings={cms.settings} />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
    </SiteImagesProvider>
  );
}
