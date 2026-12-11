import { createContext, useContext, type ImgHTMLAttributes, type ReactNode } from "react";
import type { CmsRecord } from "@/lib/cms-types";
import { getSiteImage, getSiteImageSlot } from "@/lib/site-images";

const SiteImagesContext = createContext<CmsRecord | null>(null);

/** Makes the saved site settings available to every <SiteImg> below it. */
export function SiteImagesProvider({
  settings,
  children,
}: {
  settings: CmsRecord | null | undefined;
  children: ReactNode;
}) {
  return <SiteImagesContext.Provider value={settings ?? null}>{children}</SiteImagesContext.Provider>;
}

/** An image whose picture can be replaced from the admin dashboard (Website images). */
export function SiteImg({
  slot,
  alt,
  ...props
}: { slot: string } & Omit<ImgHTMLAttributes<HTMLImageElement>, "src">) {
  const settings = useContext(SiteImagesContext);
  return (
    <img
      {...props}
      src={getSiteImage(settings, slot)}
      alt={alt ?? getSiteImageSlot(slot)?.alt ?? ""}
    />
  );
}
