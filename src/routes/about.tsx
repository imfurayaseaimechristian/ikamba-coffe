import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight, UserRound } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";

import {
  PageContentSections,
  RouteUnavailable,
  SiteFooter,
  SiteHeader,
} from "@/components/SiteChrome";
import { getCmsImageUrl } from "@/lib/cms-media";
import {
  getManagedSection,
  getManagedSectionGroup,
  getRecordLines,
  getRecordText,
  type CmsRecord,
} from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";
import { applySiteText, textData, tx } from "@/lib/site-text";
import { SiteClosing } from "@/components/SiteClosing";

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

function TeamMemberCard({ record, variant }: { record: CmsRecord; variant: "lead" | "member" }) {
  const name = getRecordText(record, "name", "").trim();
  const title = getRecordText(record, "title", "Team member");
  const bio = getRecordText(record, "bio", "");
  const photo = getCmsImageUrl(record.data["image"]);
  return (
    <div className={`org-card org-card-${variant}${photo ? "" : " is-awaiting-photo"}`}>
      <div className="org-card-photo">
        {photo ? (
          <img src={photo} alt={name ? `Portrait of ${name}` : title} loading="lazy" />
        ) : (
          <UserRound aria-hidden="true" strokeWidth={1.25} />
        )}
      </div>
      <div className="org-card-copy">
        <h4 className={name ? undefined : "is-pending"}>
          {name || tx("about.5925f0", "Name coming soon")}
        </h4>
        <p>{title}</p>
        {bio && <span>{bio}</span>}
      </div>
    </div>
  );
}

/** Save the founder portrait at public/images/team/founder-ceo.jpg, or upload one in the admin. */
const FOUNDER_PHOTO_FILE = "/images/team/founder-ceo.jpg";

function getInitials(name: string) {
  return name
    .replace(/^(Engineer|Eng\.|Dr\.|Mr\.|Mrs\.|Ms\.)\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

function AboutPage() {
  const cms = Route.useLoaderData();
  applySiteText(cms.settings);
  // The founder portrait is shown only once it has loaded; until then the monogram stays.
  const [founderPhotoReady, setFounderPhotoReady] = useState<string | null>(null);
  const founderPhotoSource =
    getCmsImageUrl(
      cms.sections.find((section) => section.slug === "about-team")?.data["founderImage"],
    ) ?? FOUNDER_PHOTO_FILE;
  useEffect(() => {
    const probe = new Image();
    probe.onload = () => setFounderPhotoReady(founderPhotoSource);
    probe.onerror = () => setFounderPhotoReady(null);
    probe.src = founderPhotoSource;
  }, [founderPhotoSource]);
  const setFounderPhotoFailed = (_failed: boolean) => setFounderPhotoReady(null);
  // Arriving from the About dropdown (e.g. /about#values): scroll to that section once the
  // page has rendered, and again after images above it have had time to settle the layout.
  const hash = useRouterState({ select: (state) => state.location.hash });
  useEffect(() => {
    if (!hash) return;
    const scroll = () =>
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
    const frame = requestAnimationFrame(scroll);
    const timer = window.setTimeout(scroll, 500);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [hash]);
  const page = cms.pages.find((item) => item.slug === "/about");
  if (!page) return <RouteUnavailable navigation={cms.navigation} settingsRecord={cms.settings} />;

  const titleLines = getRecordLines(page, "heroTitle", "A story from Rwanda.\nMade to be shared.");
  const heroImage =
    getCmsImageUrl(page.data["heroImage"]) ?? "/images/about/coffee-sorting-team.jpg";
  const principles = getManagedSectionGroup(cms.sections, "/about", "about-principles");
  const team = getManagedSection(cms.sections, "about-team");
  const teamImage = getCmsImageUrl(team?.data["imageUrl"]) ?? "/images/about/our-team.jpg";
  const storySections = cms.sections.filter(
    (section) =>
      section.slug === "about-why-origin" ||
      section.slug === "about-people-and-care" ||
      section.slug === "about-made-to-be-shared",
  );
  const founderName = getRecordText(team, "founderName", "Ikamba Coffee founder");
  const founderPhoto = getCmsImageUrl(team?.data["founderImage"]) ?? FOUNDER_PHOTO_FILE;
  const founderImage = founderPhotoReady === founderPhoto ? founderPhoto : undefined;
  const teamMembers = getManagedSectionGroup(cms.sections, "/about", "about-team-members");
  const departmentOf = (record: CmsRecord) =>
    getRecordText(record, "department", "").trim().toLowerCase();
  const teamBranches = teamMembers
    .filter((member) => getRecordText(member, "tier", "member") === "lead")
    .map((lead) => ({
      lead,
      department: getRecordText(lead, "department", "Team"),
      members: teamMembers.filter(
        (member) =>
          getRecordText(member, "tier", "member") !== "lead" &&
          departmentOf(member) === departmentOf(lead),
      ),
    }));
  const unassignedMembers = teamMembers.filter(
    (member) =>
      getRecordText(member, "tier", "member") !== "lead" &&
      !teamBranches.some((branch) => departmentOf(branch.lead) === departmentOf(member)),
  );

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
            {tx("about.d5eb02", "Read company profile ")}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <figure className="about-hero-photo">
          <img
            src={heroImage}
            alt="A farmer's hand picking ripe red coffee cherries from the branch"
            fetchPriority="high"
          />
          <figcaption>{tx("about.42ce92", "FROM RWANDA, WITH CARE")}</figcaption>
        </figure>
      </section>

      <div id="story" className="about-story-content about-anchor">
        <PageContentSections sections={storySections} pageSlug="/about" />
      </div>

      <div id="team" className="about-team-view about-anchor">
        <section className="team-intro" aria-labelledby="about-team-title">
          <div className="team-intro-copy">
            <p className="section-kicker">{getRecordText(team, "eyebrow", "Our Team")}</p>
            <h2 id="about-team-title">
              {getRecordText(team, "title", "People who carry the work forward.")}
            </h2>
            <p>
              {getRecordText(team, "body", "A team connected by a shared care for Rwandan coffee.")}
            </p>
          </div>
          <figure className="team-intro-visual">
            <img
              src={teamImage}
              alt={getRecordText(team, "imageAlt", "The Ikamba Coffee team together")}
              loading="lazy"
            />
            <figcaption>
              <span>{tx("about.e4bf98", "People · Place · Coffee")}</span>
              <strong>{tx("about.aede26", "Many hands, one cup")}</strong>
            </figcaption>
          </figure>
        </section>

        <section className="team-founder" aria-labelledby="team-founder-name">
          <div className="team-founder-portrait">
            {founderImage ? (
              <img
                src={founderImage}
                alt={`Portrait of ${founderName}`}
                loading="lazy"
                onError={() => setFounderPhotoFailed(true)}
              />
            ) : (
              <div className="team-founder-monogram" aria-hidden="true">
                <span>{getInitials(founderName)}</span>
                <small>{tx("about.f0a7c1", "Founder portrait")}</small>
              </div>
            )}
            <span className="team-founder-badge">{tx("about.3bdee6", "Est. 2024")}</span>
          </div>
          <div className="team-founder-copy">
            <p className="section-kicker">
              {getRecordText(team, "founderTitle", "Founder")}{" "}
              {tx("about.cc7381", " · Ikamba Coffee Ltd")}
            </p>
            <h3 id="team-founder-name">{founderName}</h3>
            <blockquote>
              {getRecordText(team, "founderBody", "Founded Ikamba Coffee Ltd in 2024.")}
            </blockquote>
            <dl className="team-founder-facts">
              <div>
                <dt>{tx("about.7cfbb4", "Founded")}</dt>
                <dd>2024</dd>
              </div>
              <div>
                <dt>{tx("about.64dd60", "Background")}</dt>
                <dd>{tx("about.7f2810", "Agricultural Engineering")}</dd>
              </div>
              <div>
                <dt>{tx("about.4d78ec", "Roots")}</dt>
                <dd>{tx("about.0e4266", "Western Province, Rwanda")}</dd>
              </div>
            </dl>
          </div>
        </section>

        {teamBranches.length > 0 && (
          <section className="team-org" aria-labelledby="team-org-title">
            <div className="team-org-heading">
              <p className="section-kicker">{tx("about.15fd1d", "Our structure")}</p>
              <h3 id="team-org-title">
                {tx("about.78cea7", "One team, ")}
                <em>{tx("about.56d217", "from origin to market")}</em>
              </h3>
              <p>
                {tx(
                  "about.833ff1",
                  "Every role connects back to one promise: Rwandan coffee, handled with care at each step.",
                )}
              </p>
              <ul className="team-org-stats" aria-label="Team at a glance">
                <li>
                  <strong>{teamMembers.length + 1}</strong> {tx("about.ee0183", " people")}
                </li>
                <li>
                  <strong>{teamBranches.length}</strong> {tx("about.060139", " departments")}
                </li>
                <li>
                  <strong>1</strong> {tx("about.132ca0", " shared standard")}
                </li>
              </ul>
            </div>

            <div className="team-org-chart">
              <div className="org-root">
                <div className="org-root-photo">
                  {founderImage ? (
                    <img
                      src={founderImage}
                      alt={`Portrait of ${founderName}`}
                      loading="lazy"
                      onError={() => setFounderPhotoFailed(true)}
                    />
                  ) : (
                    <span aria-hidden="true">{getInitials(founderName)}</span>
                  )}
                </div>
                <div className="org-root-copy">
                  <span>{getRecordText(team, "founderTitle", "Founder & CEO")}</span>
                  <strong>{founderName}</strong>
                </div>
              </div>

              <ol
                className="org-branches"
                style={{ "--branches": teamBranches.length } as CSSProperties}
              >
                {teamBranches.map((branch, branchIndex) => (
                  <li className="org-branch" key={branch.lead.id}>
                    <p className="org-branch-label">
                      <span>{String(branchIndex + 1).padStart(2, "0")}</span>
                      {branch.department}
                    </p>
                    <TeamMemberCard record={branch.lead} variant="lead" />
                    {branch.members.length > 0 && (
                      <ul className="org-members">
                        {branch.members.map((member) => (
                          <li key={member.id}>
                            <TeamMemberCard record={member} variant="member" />
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ol>

              {unassignedMembers.length > 0 && (
                <ul className="org-members org-members-extra">
                  {unassignedMembers.map((member) => (
                    <li key={member.id}>
                      <TeamMemberCard record={member} variant="member" />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}
      </div>

      <section
        id="values"
        className="about-principles about-anchor"
        aria-labelledby="about-principles-title"
      >
        <div className="about-principles-heading">
          <p className="section-kicker">{tx("about.4d7262", "Our Core Values")}</p>
          <h2 id="about-principles-title">{tx("about.ab3a84", "What guides the work")}</h2>
        </div>
        {principles.map((principle) => (
          <article className="about-principle-card" key={principle.id}>
            <span>{getRecordText(principle, "number", "")}</span>
            <h3>{getRecordText(principle, "title", "")}</h3>
            <p>{getRecordText(principle, "body", "")}</p>
          </article>
        ))}
      </section>
      <SiteClosing page="about" settings={cms.settings} />
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
