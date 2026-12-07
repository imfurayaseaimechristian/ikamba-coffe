import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import {
  PageContentSections,
  RouteUnavailable,
  SiteFooter,
  SiteHeader,
} from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import {
  getInternalRecordHref,
  getManagedSection,
  getManagedSectionGroup,
  getRecordLines,
  getRecordText,
} from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";

export const Route = createFileRoute("/about")({
  loader: () => getPublicCmsData(),
  head: ({ loaderData }) => {
    const page = loaderData?.pages.find((item) => item.slug === "/about");
    return {
      meta: [
        { title: getRecordText(page, "seoTitle", "About Ikamba Coffee | From Rwanda, with care") },
        {
          name: "description",
          content: getRecordText(
            page,
            "seoDescription",
            "Learn about Ikamba Coffee, our connection to Rwanda and the care behind each stage of the coffee journey.",
          ),
        },
      ],
    };
  },
  component: AboutPage,
});

function AboutPage() {
  const cms = Route.useLoaderData();
  const page = cms.pages.find((item) => item.slug === "/about");
  if (!page) return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;

  const titleLines = getRecordLines(page, "heroTitle", "A story from Rwanda.\nMade to be shared.");
  const heroImage =
    getCmsImageUrl(page.data["heroImage"]) ?? "/images/coffee/coffee-cherries-hands.jpg";
  const principles = getManagedSectionGroup(cms.sections, "/about", "about-principles");
  const invitation = getManagedSection(cms.sections, "about-invitation");
  const invitationImage = invitation ? getCmsImageUrl(invitation.data["imageUrl"]) : undefined;

  return (
    <main className="site-page inner-page about-page">
      <SiteHeader navigation={cms.navigation} />
      <section className="about-hero" aria-labelledby="about-title">
        <div className="about-hero-copy">
          <p>{getRecordText(page, "eyebrow", "About Ikamba")}</p>
          <h1 id="about-title">
            {titleLines[0]}
            {titleLines.length > 1 && (
              <>
                <br />
                <em>{titleLines.slice(1).join(" ")}</em>
              </>
            )}
          </h1>
          <p>{getRecordText(page, "heroIntro", "")}</p>
          <Link to="/journey" className="button-primary-new">
            Explore our journey <ArrowRight size={17} />
          </Link>
        </div>
        <figure className="about-hero-photo">
          <img
            src={heroImage}
            alt="Freshly picked coffee cherries held carefully at harvest"
            fetchPriority="high"
          />
          <figcaption>FROM RWANDA, WITH CARE</figcaption>
        </figure>
      </section>

      {principles.length > 0 && (
        <section className="about-principles" aria-labelledby="about-principles-title">
          <div className="about-principles-heading">
            <p className="section-kicker">The Ikamba approach</p>
            <h2 id="about-principles-title">What guides the work.</h2>
          </div>
          {principles.map((principle) => (
            <article className="about-principle-card" key={principle.id}>
              <span>{getRecordText(principle, "number", "")}</span>
              <h3>{getRecordText(principle, "title", "")}</h3>
              <p>{getRecordText(principle, "body", "")}</p>
            </article>
          ))}
        </section>
      )}

      <PageContentSections sections={cms.sections} pageSlug="/about" />

      {invitation && invitation.status === "published" && (
        <section
          className={`about-invitation${invitationImage ? "" : " about-invitation-no-image"}`}
          aria-labelledby="about-invitation-title"
        >
          {invitationImage && (
            <figure className="about-invitation-visual">
              <img
                src={invitationImage}
                alt={getRecordText(
                  invitation,
                  "imageAlt",
                  "Leaf linework artwork inspired by Ikamba Coffee",
                )}
                loading="lazy"
              />
            </figure>
          )}
          <div className="about-invitation-copy">
            <p className="section-kicker">{getRecordText(invitation, "eyebrow", "")}</p>
            <h2 id="about-invitation-title">{getRecordText(invitation, "title", "")}</h2>
            <p>{getRecordText(invitation, "body", "")}</p>
            <a
              href={getInternalRecordHref(invitation, "linkUrl", "/partnerships")}
              className="button-light-new"
            >
              {getRecordText(invitation, "linkText", "Explore partnerships")}{" "}
              <ArrowRight size={17} />
            </a>
          </div>
        </section>
      )}
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
