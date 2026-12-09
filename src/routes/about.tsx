import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CircleUserRound } from "lucide-react";
import { useState } from "react";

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

const aboutTabs = [
  { id: "story", label: "Our story", description: "How Ikamba began in Rwanda." },
  { id: "team", label: "Our team", description: "The people behind the coffee." },
  { id: "values", label: "Core values", description: "What guides the way we work." },
] as const;

type AboutTab = (typeof aboutTabs)[number]["id"];

type TeamMember = {
  name: string;
  role: string;
  description: string;
  initials: string;
  isFounder: boolean;
};

function AboutPage() {
  const cms = Route.useLoaderData();
  const [activeTab, setActiveTab] = useState<AboutTab>("story");
  const page = cms.pages.find((item) => item.slug === "/about");
  if (!page) return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;

  const titleLines = getRecordLines(page, "heroTitle", "A story from Rwanda.\nMade to be shared.");
  const heroImage =
    getCmsImageUrl(page.data["heroImage"]) ?? "/images/coffee/coffee-cherries-hands.jpg";
  const principles = getManagedSectionGroup(cms.sections, "/about", "about-principles");
  const team = getManagedSection(cms.sections, "about-team");
  const invitation = getManagedSection(cms.sections, "about-invitation");
  const invitationImage = invitation ? getCmsImageUrl(invitation.data["imageUrl"]) : undefined;
  const teamImage =
    getCmsImageUrl(team?.data["imageUrl"]) ?? "/images/about/coffee-sorting-team.jpg";
  const storySections = cms.sections.filter(
    (section) =>
      section.slug === "about-why-origin" ||
      section.slug === "about-people-and-care" ||
      section.slug === "about-made-to-be-shared",
  );
  const teamMembers: TeamMember[] = [
    {
      name: getRecordText(team, "founderName", "Ikamba Coffee founder"),
      role: getRecordText(team, "founderTitle", "Founder"),
      description: getRecordText(team, "founderBody", "Founded Ikamba Coffee Ltd in 2024."),
      initials: "HC",
      isFounder: true,
    },
  ];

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
          <Link to="/company-profile" className="button-primary-new">
            Read company profile <ArrowRight size={17} aria-hidden="true" />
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

      <nav className="about-section-nav" role="tablist" aria-label="About Ikamba sections">
        {aboutTabs.map((tab) => (
          <button
            type="button"
            role="tab"
            id={`about-tab-${tab.id}`}
            aria-selected={activeTab === tab.id}
            aria-controls={`about-panel-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            data-about-tab={tab.id}
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={(event) => {
              const index = aboutTabs.findIndex((item) => item.id === tab.id);
              let nextIndex = index;
              if (event.key === "ArrowRight") nextIndex = (index + 1) % aboutTabs.length;
              else if (event.key === "ArrowLeft")
                nextIndex = (index - 1 + aboutTabs.length) % aboutTabs.length;
              else if (event.key === "Home") nextIndex = 0;
              else if (event.key === "End") nextIndex = aboutTabs.length - 1;
              else return;

              event.preventDefault();
              const nextTab = aboutTabs[nextIndex]!;
              setActiveTab(nextTab.id);
              event.currentTarget.parentElement
                ?.querySelector<HTMLButtonElement>(`[data-about-tab="${nextTab.id}"]`)
                ?.focus();
            }}
          >
            <strong>{tab.label}</strong>
            <small>{tab.description}</small>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        ))}
      </nav>

      <div
        className="about-tab-panel"
        role="tabpanel"
        id={`about-panel-${activeTab}`}
        aria-labelledby={`about-tab-${activeTab}`}
        tabIndex={0}
      >
        <>
          {activeTab === "story" && (
            <div className="about-story-content">
              <PageContentSections sections={storySections} pageSlug="/about" />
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
            </div>
          )}

          {activeTab === "team" && (
            <div className="about-team-view">
              <section className="about-team-hero" aria-labelledby="about-team-title">
                <img
                  src={teamImage}
                  alt={getRecordText(
                    team,
                    "imageAlt",
                    "Coffee workers sorting cherries together at harvest",
                  )}
                  fetchPriority="high"
                />
                <div className="about-team-hero-copy">
                  <p>PEOPLE · PLACE · COFFEE</p>
                  <h2 id="about-team-title">The people behind Ikamba.</h2>
                </div>
              </section>
              <div className="about-team-summary">
                <p className="section-kicker">{getRecordText(team, "eyebrow", "OUR TEAM")}</p>
                <h3>{getRecordText(team, "title", "People who carry the work forward.")}</h3>
                <p>
                  {getRecordText(
                    team,
                    "body",
                    "A team connected by a shared care for Rwandan coffee.",
                  )}
                </p>
              </div>
              <section className="about-team-roster" aria-labelledby="about-team-roster-title">
                <div className="about-team-roster-heading">
                  <p className="section-kicker">MEET THE PEOPLE</p>
                  <h3 id="about-team-roster-title">The Ikamba team</h3>
                </div>
                <div className="about-team-chain">
                  {Array.from({ length: Math.ceil(teamMembers.length / 3) }, (_, groupIndex) => {
                    const groupMembers = teamMembers.slice(groupIndex * 3, groupIndex * 3 + 3);
                    return (
                      <div className="about-team-chain-group" key={groupIndex}>
                        {groupMembers.map((member, memberIndex) => (
                          <article
                            className={`about-team-member${memberIndex === 0 ? " is-featured" : ""}`}
                            key={member.name}
                          >
                            <div className="about-team-avatar" aria-hidden="true">
                              {member.initials || <CircleUserRound size={32} strokeWidth={1.2} />}
                              <span>{member.isFounder ? "FOUNDER" : "ADD PHOTO"}</span>
                            </div>
                            <h4>{member.name}</h4>
                            <p className="about-team-member-role">{member.role}</p>
                            <p className="about-team-member-description">{member.description}</p>
                          </article>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {activeTab === "values" && (
            <section className="about-principles" aria-labelledby="about-principles-title">
              <div className="about-principles-heading">
                <p className="section-kicker">Our Core Values</p>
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
        </>
      </div>
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
