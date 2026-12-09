import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";

import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getRecordText } from "@/lib/cms-types";
import { getPublicCmsData } from "@/lib/cms-server";

const slideCount = 10;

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
            "Explore the Ikamba Coffee company profile, one page at a time.",
          ),
        },
      ],
    };
  },
  component: CompanyProfilePage,
});

function CompanyProfilePage() {
  const cms = Route.useLoaderData();
  const [activeSlide, setActiveSlide] = useState(0);
  const slideNumber = String(activeSlide + 1).padStart(2, "0");

  return (
    <main className="site-page inner-page company-profile-page">
      <SiteHeader navigation={cms.navigation} />
      <section className="company-profile-hero" aria-labelledby="company-profile-title">
        <p className="section-kicker">IKAMBA COFFEE · RWANDA</p>
        <h1 id="company-profile-title">
          From our origin,
          <br />
          <em>to your table.</em>
        </h1>
        <p>Discover our company profile, one page at a time.</p>
        <Link to="/about" className="company-profile-back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to About Ikamba
        </Link>
      </section>

      <section className="about-profile-reader" aria-label="Ikamba Coffee company profile">
        <div className="about-profile-reader-top">
          <span>COMPANY PROFILE</span>
          <span aria-live="polite">
            PAGE {slideNumber} / {String(slideCount).padStart(2, "0")}
          </span>
        </div>
        <div className="about-profile-reader-viewport">
          <div className="company-profile-slide-frame">
            <img
              key={activeSlide}
              src={`/images/company-profile/page-${slideNumber}.webp`}
              alt={`Ikamba Coffee company profile, page ${activeSlide + 1} of ${slideCount}`}
              className="company-profile-slide"
            />
          </div>
        </div>
        <div className="about-profile-reader-controls">
          <button
            type="button"
            aria-label="Previous company profile page"
            disabled={activeSlide === 0}
            onClick={() => setActiveSlide((current) => Math.max(0, current - 1))}
          >
            <ArrowLeft size={17} aria-hidden="true" />
            Previous
          </button>
          <span className="about-profile-reader-hint">Read one page at a time</span>
          <button
            type="button"
            aria-label="Next company profile page"
            disabled={activeSlide === slideCount - 1}
            onClick={() => setActiveSlide((current) => Math.min(slideCount - 1, current + 1))}
          >
            Next
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      </section>
      <SiteFooter navigation={cms.navigation} settingsRecord={cms.settings} />
    </main>
  );
}
