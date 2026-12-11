import { getRecordText, type CmsRecord } from "./cms-types";

export type HomeHeroSlide = {
  eyebrow: string;
  title: string;
  copy: string;
  imageUrl: string;
  imageAlt: string;
};

export const defaultHomeHeroSlides: HomeHeroSlide[] = [
  {
    eyebrow: "A story shaped by place",
    title: "Raised in the hills\nHandled with care",
    copy: "Rwanda is where the Ikamba story begins. Each coffee connects the landscape, the harvest and the work that follows.",
    imageUrl: "/images/hero/coffee-farm-hills.jpg",
    imageAlt: "Rows of coffee trees on a green hillside farm",
  },
  {
    eyebrow: "From crop to craft",
    title: "From harvest\ninto every cup",
    copy: "Explore green coffee, roasted beans, ground coffee and retail-ready formats from Ikamba.",
    imageUrl: "/images/hero/roaster-pour.jpg",
    imageAlt: "Freshly roasted coffee beans pouring into a roaster",
  },
  {
    eyebrow: "Coffee of Rwanda · Grown with purpose",
    title: "Rooted in Rwanda\nMade for the world",
    copy: "A connected coffee journey — from fertile hillsides to careful processing, precision roasting and a final pack made ready for every market.",
    imageUrl: "/images/ikamba/partnership-handshake-2.jpg",
    imageAlt: "The Ikamba Coffee team at their stand at a Rwanda Coffee trade fair",
  },
];

/** The slide that carries the home page's main headline; it is shown last. */
const MAIN_SLIDE_INDEX = 2;
/** Where each slide of the earlier default order now sits. */
const previousSlidePosition = [MAIN_SLIDE_INDEX, 0, 1];

const previousDefaultSlides: HomeHeroSlide[] = [
  {
    eyebrow: "Coffee of Rwanda · Grown with purpose",
    title: "Rooted in Rwanda\nMade for the world",
    copy: "A connected coffee journey — from fertile hillsides to careful processing, precision roasting and a final pack made ready for every market.",
    imageUrl: "",
    imageAlt: "Rwandan coffee landscape",
  },
  {
    eyebrow: "A story shaped by place",
    title: "Begin with origin\nCarry it with care",
    copy: "Rwanda is where the Ikamba story begins. Each coffee connects the landscape, the harvest and the work that follows.",
    imageUrl: "",
    imageAlt: "Coffee growing across Rwanda",
  },
  {
    eyebrow: "From crop to craft",
    title: "Every stage\nOne considered journey",
    copy: "Explore green coffee, roasted beans, ground coffee and retail-ready formats from Ikamba.",
    imageUrl: "",
    imageAlt: "Ikamba coffee prepared for its final format",
  },
];

export function getHomeHeroSlides(page: CmsRecord | undefined): HomeHeroSlide[] {
  const savedSlides = page?.data["heroSlides"];
  if (Array.isArray(savedSlides)) {
    const slides = savedSlides.flatMap((value, index): HomeHeroSlide[] => {
      if (typeof value !== "object" || value === null || Array.isArray(value)) return [];
      const { eyebrow, title, copy, imageUrl, imageAlt } = value;
      if (
        typeof eyebrow !== "string" ||
        typeof title !== "string" ||
        !title.trim() ||
        typeof copy !== "string" ||
        typeof imageUrl !== "string" ||
        typeof imageAlt !== "string"
      ) {
        return [];
      }
      const previousDefault = previousDefaultSlides[index];
      if (
        previousDefault &&
        eyebrow === previousDefault.eyebrow &&
        title === previousDefault.title &&
        copy === previousDefault.copy &&
        imageUrl === previousDefault.imageUrl &&
        imageAlt === previousDefault.imageAlt
      ) {
        return [defaultHomeHeroSlides[previousSlidePosition[index] ?? index]!];
      }
      const fallbackSlide =
        defaultHomeHeroSlides[previousSlidePosition[index] ?? index % defaultHomeHeroSlides.length]!;
      const hasImage = Boolean(imageUrl.trim());
      return [
        {
          eyebrow,
          title,
          copy,
          imageUrl: hasImage ? imageUrl : fallbackSlide.imageUrl,
          imageAlt: hasImage && imageAlt.trim() ? imageAlt : fallbackSlide.imageAlt,
        },
      ];
    });
    if (slides.length) return slides.slice(0, 6);
  }

  return defaultHomeHeroSlides.map((slide, index) =>
    index === MAIN_SLIDE_INDEX
      ? {
          eyebrow: getRecordText(page, "eyebrow", slide.eyebrow),
          title: getRecordText(page, "heroTitle", slide.title),
          copy: getRecordText(page, "heroIntro", slide.copy),
          imageUrl: getRecordText(page, "heroImage", "") || slide.imageUrl,
          imageAlt: slide.imageAlt,
        }
      : slide,
  );
}
