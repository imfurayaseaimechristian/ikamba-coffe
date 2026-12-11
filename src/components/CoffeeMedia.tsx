import type { CSSProperties } from "react";

/** Ikamba's real retail packs, cut out and set on brand-coloured backdrops. */
export const PACKAGING_GOLD = "/images/ikamba/packaging-pack-gold.jpg";
export const PACKAGING_FOREST = "/images/ikamba/packaging-pack-forest.jpg";

const replacedImages: Record<string, string> = {
  // Older saved content may still point at the retired packaging mockups.
  "/images/coffee/ikamba-coffee-packaging.jpg": PACKAGING_GOLD,
  "/videos/ikamba-packaging.mp4": PACKAGING_GOLD,
  "/images/ikamba/packaging-bags.jpg": PACKAGING_GOLD,
  "/images/ikamba/packaging-pack-cream.jpg": PACKAGING_GOLD,
  "/images/ikamba/packaging-bag-closeup.jpg": PACKAGING_FOREST,
};

/** The real packaging photo in place of a retired image, or the image itself. */
export function resolveCoffeeImage(src: string) {
  return replacedImages[src] ?? src;
}

type CoffeeMediaProps = {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  loading?: "lazy" | "eager";
};

export function CoffeeMedia({ src, alt, className, style, loading = "lazy" }: CoffeeMediaProps) {
  return (
    <img
      src={resolveCoffeeImage(src)}
      alt={alt}
      className={className}
      style={style}
      loading={loading}
    />
  );
}
