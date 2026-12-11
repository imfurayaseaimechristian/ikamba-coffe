import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  Archive,
  Bot,
  Check,
  ChevronRight,
  Copy,
  FileImage,
  FileText,
  Globe,
  ImagePlus,
  Images,
  Inbox,
  LayoutDashboard,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Mail,
  Monitor,
  type LucideIcon,
  Package,
  PanelTop,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Tablet,
  Trash2,
  TrendingUp,
  Type,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import "@/cms.css";
import {
  ImageFieldControl,
  SiteImagesManager,
  type PickerImage,
} from "@/components/admin/ImageTools";
import { SiteTextManager } from "@/components/admin/TextTools";
import { getCmsImageUrl, getCmsVideoUrl } from "@/lib/cms-media";
import { getCmsBodyBlocks, type CmsBodyBlock } from "@/lib/cms-body";
import { defaultHomeHeroSlides, getHomeHeroSlides, type HomeHeroSlide } from "@/lib/cms-home-hero";
import heroImage from "@/assets/ikamba-hero.jpg";
import roastImage from "@/assets/ikamba-roast.jpg";
import goldenOliveVine from "@/assets/golden-olive-vine.webp";
import officialDarkLogo from "@/assets/official-logo-dark.png";
import officialLightLogo from "@/assets/official-logo-light.png";
import {
  deleteCmsMedia,
  deleteCmsRecord,
  generateCmsContent,
  getCmsAnalytics,
  getCmsAdminData,
  getCmsInquiries,
  loginCms,
  logoutCms,
  saveCmsRecord,
  updateCmsInquiryStatus,
  uploadCmsImage,
  uploadCmsVideo,
} from "@/lib/cms-server";
import {
  isCmsJson,
  type CmsCollection,
  type CmsIdentity,
  type CmsInquiry,
  type CmsInquiryStatus,
  type CmsJson,
  type CmsRecord,
} from "@/lib/cms-types";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Website CMS | Ikamba Coffee" }] }),
  component: AdminPage,
});

type Section =
  | "overview"
  | "analytics"
  | "inquiries"
  | "images"
  | "text"
  | CmsCollection
  | "partners"
  | "ai";
type EditableCmsRecord = Omit<CmsRecord, "collection"> & {
  collection: Exclude<CmsCollection, "media">;
};
type BuiltInImage = { name: string; url: string };

const builtInImages: BuiltInImage[] = [
  { name: "Rwanda coffee hills", url: "/images/coffee/rwanda-coffee-hills.jpg" },
  { name: "Rwandan drying beds", url: "/images/coffee/rwanda-drying-beds.jpg" },
  { name: "Coffee roasting", url: "/images/coffee/coffee-roasting.jpg" },
  { name: "Ikamba retail pack on gold", url: "/images/ikamba/packaging-pack-gold.jpg" },
  { name: "Ikamba retail pack on forest green", url: "/images/ikamba/packaging-pack-forest.jpg" },
  { name: "Rwanda coffee hero", url: heroImage },
  { name: "Coffee roasting", url: roastImage },
  { name: "Golden olive botanical pattern", url: goldenOliveVine },
  { name: "Ikamba leaf artwork", url: "/images/about/ikamba-leaf-pattern.png" },
  { name: "Ikamba team at the expo stand", url: "/images/ikamba/team-expo-booth.jpg" },
  { name: "Ikamba team at the expo stand (2)", url: "/images/ikamba/team-expo-booth-2.jpg" },
  { name: "Ikamba roaster at work", url: "/images/ikamba/roaster-at-work.jpg" },
  { name: "Ikamba roast level jars", url: "/images/ikamba/roast-levels-jars.jpg" },
  { name: "Ikamba roast lineup", url: "/images/ikamba/roast-levels-lineup.jpg" },
  { name: "Green beans and roast jars", url: "/images/ikamba/roast-levels-green-beans.jpg" },
  { name: "Partnership handshake", url: "/images/ikamba/partnership-handshake.jpg" },
  { name: "Partnership handshake (2)", url: "/images/ikamba/partnership-handshake-2.jpg" },
  { name: "Ikamba team meeting", url: "/images/ikamba/team-meeting.jpg" },
  { name: "Ikamba team meeting (2)", url: "/images/ikamba/team-meeting-2.jpg" },
  { name: "Hand picking coffee cherries", url: "/images/about/coffee-sorting-team.jpg" },
  { name: "Coffee blossom on the hillside", url: "/images/photos/blossom-hillside.jpg" },
  { name: "Coffee cherries on the branch", url: "/images/photos/cherries-branch.jpg" },
  { name: "Hand picking ripe cherries", url: "/images/photos/hand-picking.jpg" },
  { name: "Hands harvesting cherries", url: "/images/photos/hands-harvesting.jpg" },
  { name: "Cherries in the washing channel", url: "/images/photos/cherries-soaking.jpg" },
  { name: "Raking coffee to dry", url: "/images/photos/raking-drying.jpg" },
  { name: "Green coffee in a basket", url: "/images/photos/green-beans-basket.jpg" },
  { name: "Roaster drum", url: "/images/photos/roaster-drum.jpg" },
  { name: "Roasted beans in a sack", url: "/images/photos/beans-in-sack.jpg" },
  { name: "Beans, grounds and a cup", url: "/images/photos/beans-and-grounds.jpg" },
  { name: "Espresso pour", url: "/images/photos/espresso-pour.jpg" },
  { name: "Coffee rows on the hillside", url: "/images/photos/hillside-rows.jpg" },
  { name: "Roasted beans with scoops", url: "/images/photos/roasted-scoops.jpg" },
  { name: "Green to roasted, hand to hand", url: "/images/photos/green-to-roasted-hands.jpg" },
  { name: "Mountain coffee farm", url: "/images/photos/mountain-coffee-farm.jpg" },
  { name: "From flower to cup", url: "/images/photos/flower-to-cup.jpg" },
  { name: "Hero · Cherries and mountains (HD)", url: "/images/hero/cherries-mountains.jpg" },
  { name: "Hero · Coffee farm on the hills (HD)", url: "/images/hero/coffee-farm-hills.jpg" },
  { name: "Hero · Beans pouring into the roaster (HD)", url: "/images/hero/roaster-pour.jpg" },
  { name: "Our team (group photo)", url: "/images/about/our-team.jpg" },
  { name: "Team · Operations Manager", url: "/images/team/operations-lead.jpg" },
  { name: "Team · Finance & Administration Manager", url: "/images/team/finance-lead.jpg" },
  { name: "Team · Sales & Marketing Manager", url: "/images/team/sales-lead.jpg" },
  { name: "Team · Quality Control Officer", url: "/images/team/quality-control.jpg" },
  { name: "Team · Roasting & Production Officer", url: "/images/team/roasting-production.jpg" },
  { name: "Team · Packaging & Branding Officer", url: "/images/team/packaging-branding.jpg" },
  { name: "Team · Farmer Relations Officer", url: "/images/team/farmer-relations.jpg" },
  { name: "Team · Accountant", url: "/images/team/accountant.jpg" },
  { name: "Ikamba dark logo", url: officialDarkLogo },
  { name: "Ikamba light logo", url: officialLightLogo },
];

/** Website photos for the visual picker, sorted into easy-to-scan groups. */
const pickerImages: PickerImage[] = builtInImages
  // Only files in public/images have a stable address on the live site.
  .filter((image) => image.url.startsWith("/images/"))
  .map((image) => ({
  ...image,
  group: image.url.includes("/hero/")
    ? "Slider photos (HD)"
    : image.url.includes("/team/") || image.url.includes("our-team")
      ? "Team"
      : /logo|leaf|botanical|vine/i.test(image.name)
        ? "Brand & artwork"
        : "Website photos",
}));

const cmsPageOptions = [
  { slug: "/", label: "Home" },
  { slug: "/origin", label: "Origin" },
  { slug: "/journey", label: "Journey" },
  { slug: "/coffee", label: "Coffee" },
  { slug: "/about", label: "About" },
  { slug: "/partnerships", label: "Partnerships" },
  { slug: "/services", label: "Services" },
  { slug: "/media", label: "Media" },
  { slug: "/partner-with-us", label: "Partner with us" },
];

const sectionLayoutOptions = [
  { value: "split", label: "Balanced split" },
  { value: "reverse", label: "Image on the opposite side" },
  { value: "feature", label: "Full-width image feature" },
  { value: "editorial", label: "Editorial layout" },
  { value: "panel", label: "Dark panel" },
];

function getDefaultHeroImage(index: number) {
  return defaultHomeHeroSlides[index % defaultHomeHeroSlides.length]!.imageUrl;
}

function readFileAsBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("The selected file could not be read."));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("The selected file could not be read."));
        return;
      }
      const separator = reader.result.indexOf(",");
      if (separator < 0) {
        reject(new Error("The selected file could not be read."));
        return;
      }
      resolve(reader.result.slice(separator + 1));
    };
    reader.readAsDataURL(file);
  });
}

function getDefaultRecordImage(record: CmsRecord, field: string): string | undefined {
  if (record.collection === "sections" && field === "imageUrl") {
    const sectionImages: Record<string, string> = {
      "home-overview-origin": "/images/coffee/rwanda-coffee-hills.jpg",
      "home-overview-journey": "/images/photos/green-to-roasted-hands.jpg",
      "home-overview-coffee": "/images/photos/beans-in-sack.jpg",
      "home-about": "/images/coffee/rwanda-coffee-hills.jpg",
      "home-process": "/images/photos/roaster-drum.jpg",
      "home-market": "/images/ikamba/packaging-pack-forest.jpg",
      "journey-precision": "/images/coffee/coffee-roasting.jpg",
      "coffee-cta": "/images/ikamba/packaging-pack-gold.jpg",
      "home-origin-story": "/images/photos/blossom-hillside.jpg",
      "home-coffee-formats": "/images/photos/flower-to-cup.jpg",
      "origin-growing-conditions": "/images/photos/hillside-rows.jpg",
      "origin-people-and-harvest": "/images/photos/hands-harvesting.jpg",
      "origin-careful-selection": "/images/photos/hands-harvesting.jpg",
      "journey-connected-craft": "/images/photos/green-to-roasted-hands.jpg",
      "journey-ready-for-market": "/images/photos/beans-in-sack.jpg",
      "journey-cherry-to-bean": "/images/photos/flower-to-cup.jpg",
      "journey-step-harvesting": "/images/photos/hand-picking.jpg",
      "journey-step-processing": "/images/photos/cherries-soaking.jpg",
      "journey-step-drying": "/images/coffee/rwanda-drying-beds.jpg",
      "journey-step-roasting": "/images/coffee/coffee-roasting.jpg",
      "journey-step-packaging": "/images/ikamba/packaging-pack-forest.jpg",
      "coffee-choose-a-format": "/images/photos/roaster-drum.jpg",
      "coffee-market-ready": "/images/photos/espresso-pour.jpg",
      "coffee-from-origin-to-format": "/images/coffee/rwanda-drying-beds.jpg",
      "partnerships-market-fit": "/images/photos/espresso-pour.jpg",
      "partnerships-origin-connection": "/images/photos/cherries-branch.jpg",
      "partnerships-built-on-clarity": "/images/photos/green-to-roasted-hands.jpg",
      "partner-with-us-what-to-share": "/images/ikamba/team-meeting-2.jpg",
      "partner-with-us-next-steps": "/images/photos/beans-and-grounds.jpg",
      "partner-with-us-how-we-respond": "/images/photos/green-beans-basket.jpg",
      "about-why-origin": "/images/photos/mountain-coffee-farm.jpg",
      "about-people-and-care": "/images/photos/hands-harvesting.jpg",
      "about-made-to-be-shared": "/images/photos/espresso-pour.jpg",
      "about-team": "/images/about/our-team.jpg",
    };
    return sectionImages[record.slug];
  }
  if (record.collection === "pages" && field === "heroImage") {
    const pageImages: Record<string, string> = {
      "/": heroImage,
      "/origin": "/images/coffee/rwanda-coffee-hills.jpg",
      "/journey": "/images/photos/hands-harvesting.jpg",
      "/coffee": "/images/photos/beans-in-sack.jpg",
      "/partnerships": "/images/photos/beans-and-grounds.jpg",
      "/services": "/images/photos/roaster-drum.jpg",
      "/media": "/images/coffee/rwanda-coffee-hills.jpg",
      "/about": "/images/about/coffee-sorting-team.jpg",
    };
    return pageImages[record.slug];
  }
  if (record.collection === "products" && field === "imageUrl") {
    const category = `${String(record.data["name"] ?? "")} ${String(record.data["category"] ?? "")}`;
    if (/green|origin/i.test(category)) return "/images/photos/green-beans-basket.jpg";
    if (/retail|pack/i.test(category)) return "/images/ikamba/packaging-pack-gold.jpg";
    if (/ground/i.test(category)) return "/images/photos/beans-and-grounds.jpg";
    return "/images/photos/roaster-drum.jpg";
  }
  return undefined;
}

const copyMediaUrl = async (
  url: string,
  setError: (message: string) => void,
  setNotice: (message: string) => void,
) => {
  if (!url.trim()) {
    setError("This media record does not have a public URL.");
    return;
  }
  try {
    await navigator.clipboard.writeText(new URL(url, window.location.origin).toString());
    setNotice("Image URL copied. Paste it into a page, product or section image field.");
    setError("");
  } catch {
    setError("Could not copy the image URL. Open the image and copy its address manually.");
  }
};

/** A small preview image for a record in the content lists. */
function recordThumbnail(record: CmsRecord): string | undefined {
  if (record.collection === "pages" && record.slug === "/") {
    return getCmsImageUrl(getHomeHeroSlides(record)[0]?.imageUrl) ?? getDefaultHeroImage(0);
  }
  for (const field of ["image", "imageUrl", "heroImage", "logoUrl", "thumbnail", "founderImage"]) {
    if (!(field in record.data)) continue;
    const url = getCmsImageUrl(record.data[field]) ?? getDefaultRecordImage(record, field);
    if (url) return url;
  }
  return undefined;
}

function isEditableCmsRecord(record: CmsRecord): record is EditableCmsRecord {
  return record.collection !== "media";
}

const navigation: { id: Section; label: string; icon: LucideIcon; group: string }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, group: "Workspace" },
  { id: "analytics", label: "Visit analytics", icon: TrendingUp, group: "Workspace" },
  { id: "inquiries", label: "Inquiry inbox", icon: Inbox, group: "Workspace" },
  { id: "text", label: "Website text", icon: Type, group: "Content" },
  { id: "images", label: "Website images", icon: Images, group: "Content" },
  { id: "pages", label: "Pages", icon: FileText, group: "Content" },
  { id: "sections", label: "Page sections", icon: PanelTop, group: "Content" },
  { id: "products", label: "Products", icon: Package, group: "Content" },
  { id: "articles", label: "Articles", icon: FileText, group: "Content" },
  { id: "testimonials", label: "Testimonials", icon: Star, group: "Content" },
  { id: "partners", label: "Partners", icon: Store, group: "Content" },
  { id: "navigation", label: "Navigation", icon: Globe, group: "Website" },
  { id: "settings", label: "Contact & settings", icon: Settings2, group: "Website" },
  { id: "media", label: "Media library", icon: FileImage, group: "Website" },
  { id: "users", label: "Team & access", icon: Users, group: "Administration" },
  { id: "ai", label: "AI writing assistant", icon: Bot, group: "Administration" },
];

const collectionLabels: Record<CmsCollection, string> = {
  pages: "Page",
  sections: "Page section",
  products: "Product",
  articles: "Article",
  testimonials: "Testimonial",
  navigation: "Navigation",
  settings: "Settings",
  media: "Image",
  users: "Team member",
};

function titleOf(record: CmsRecord) {
  for (const field of ["title", "name", "email", "label"]) {
    const value = record.data[field];
    if (typeof value === "string" && value.trim()) return value;
  }
  if (record.collection === "sections" && record.data["managed"] === true) {
    return record.slug
      .split("-")
      .map((word) => word.replace(/^./, (letter) => letter.toUpperCase()))
      .join(" ");
  }
  return record.slug;
}

function createRecord(
  collection: CmsCollection,
  testimonialType: "partner" | "testimonial" = "testimonial",
): CmsRecord {
  const id = crypto.randomUUID();
  const data: Record<string, CmsJson> =
    collection === "pages"
      ? {
          title: "New page",
          eyebrow: "",
          heroTitle: "",
          heroIntro: "",
          heroImage: "",
          seoTitle: "",
          seoDescription: "",
        }
      : collection === "products"
        ? {
            name: "New product",
            description: "",
            format: "",
            category: "",
            imageUrl: "",
            story: "",
            details: "",
          }
        : collection === "sections"
          ? {
              title: "New section",
              eyebrow: "",
              body: "",
              imageUrl: "",
              pageSlug: "/",
              position: 1,
            }
          : collection === "articles"
            ? {
                title: "New article",
                excerpt: "",
                body: "",
                author: "",
                seoTitle: "",
                seoDescription: "",
              }
            : collection === "testimonials"
              ? testimonialType === "partner"
                ? {
                    type: "partner",
                    name: "New partner",
                    organization: "",
                    logoUrl: "",
                    websiteUrl: "",
                    description: "",
                  }
                : { type: "testimonial", quote: "", name: "", organization: "", role: "" }
              : collection === "navigation"
                ? { items: [] }
                : collection === "users"
                  ? { email: "", name: "", role: "editor" }
                  : {};
  return {
    id: `${collection.slice(0, -1)}-${id}`,
    collection,
    slug: collection === "navigation" ? "main" : "",
    status: collection === "navigation" ? "published" : "draft",
    data,
    updatedAt: new Date().toISOString(),
  };
}

function CmsLogin({
  onError,
  onSuccess,
}: {
  onError: (message: string) => void;
  onSuccess: () => Promise<void>;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    onError("");
    try {
      await loginCms({ data: { username, password } });
      setPassword("");
      await onSuccess();
    } catch (reason) {
      onError(reason instanceof Error ? reason.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="cms-login-card">
      <img className="cms-login-logo" src={officialLightLogo} alt="Ikamba Coffee" />
      <div className="cms-login-heading">
        <span className="cms-login-icon">
          <LockKeyhole size={21} />
        </span>
        <div>
          <span className="cms-eyebrow">PRIVATE WORKSPACE</span>
          <h2>Welcome back</h2>
          <p>Sign in to manage the Ikamba Coffee website.</p>
        </div>
      </div>
      <form className="cms-login-form" onSubmit={(event) => void submit(event)}>
        <label>
          Username
          <input
            type="text"
            name="username"
            autoComplete="username"
            maxLength={200}
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            maxLength={256}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <button className="cms-login-submit" type="submit" disabled={busy}>
          {busy ? <LoaderCircle size={16} className="cms-spinner" /> : <LockKeyhole size={15} />}
          {busy ? "Signing in…" : "Sign in securely"}
        </button>
      </form>
      <p className="cms-login-note">
        Set <code>CMS_LOGIN_USERNAME</code>, <code>CMS_LOGIN_PASSWORD</code> (12+ characters), and{" "}
        <code>CMS_SESSION_SECRET</code> (32+ bytes) as server-only secrets. Never share them in chat
        or store them in website content.
      </p>
    </section>
  );
}

function AdminPage() {
  const router = useRouter();
  const [section, setSection] = useState<Section>("overview");
  const [records, setRecords] = useState<CmsRecord[]>([]);
  const [identity, setIdentity] = useState<CmsIdentity | null>(null);
  const [storage, setStorage] = useState<"local" | "cloudflare" | null>(null);
  const [authMode, setAuthMode] = useState<"password" | "access" | null>(null);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [activeId, setActiveId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const reload = async () => {
    setError("");
    try {
      const result = await getCmsAdminData();
      setRecords(result.records);
      setIdentity(result.identity);
      setStorage(result.storage);
      setAuthMode(result.authMode);
      setAiConfigured(result.aiConfigured);
      setActiveId((previous) =>
        result.records.some((record) => record.id === previous) ? previous : "",
      );
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Could not load the CMS.";
      if (
        message.includes("Please sign in") ||
        message.includes("Cloudflare Access identity could not be verified")
      ) {
        setIdentity(null);
        setError("");
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void reload();
  }, []);

  const currentCollection =
    section === "partners" || section === "testimonials"
      ? "testimonials"
      : section !== "overview" &&
          section !== "analytics" &&
          section !== "inquiries" &&
          section !== "images" &&
          section !== "text" &&
          section !== "ai"
        ? section
        : null;
  const currentRecords = useMemo(
    () =>
      currentCollection
        ? records.filter(
            (record) =>
              record.collection === currentCollection &&
              (section === "partners" ? record.data["type"] === "partner" : true),
          )
        : [],
    [currentCollection, records, section],
  );
  const activeRecord =
    currentRecords.find((record) => record.id === activeId) ??
    (section === "navigation" ? (currentRecords[0] ?? null) : null);
  const mediaRecords = records.filter((record) => record.collection === "media");
  const publishedPages = records.filter(
    (record) => record.collection === "pages" && record.status === "published",
  ).length;
  const drafts = records.filter((record) => record.status === "draft").length;

  const updateRecord = (record: CmsRecord) => {
    setRecords((items) => {
      const index = items.findIndex((item) => item.id === record.id);
      return index < 0
        ? [...items, record]
        : items.map((item) => (item.id === record.id ? record : item));
    });
  };

  const save = async (record: CmsRecord) => {
    if (!isEditableCmsRecord(record)) {
      setError("Media records can only be replaced or deleted through the media library.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const normalized =
        record.collection === "users"
          ? {
              ...record,
              slug: String(record.data["email"] ?? "")
                .trim()
                .toLowerCase(),
            }
          : record;
      const saved = await saveCmsRecord({
        data: normalized,
      });
      updateRecord(saved);
      setNotice(
        saved.collection === "sections" && saved.status !== "published"
          ? "Section hidden. Publish it to restore it to the website."
          : saved.status === "published"
            ? storage === "local"
              ? "Published to your local website preview."
              : "Saved and published to the live website."
            : "Draft saved.",
      );
      await router.invalidate();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The record could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (record: CmsRecord) => {
    if (record.collection === "sections") {
      await save({
        ...record,
        status: record.status === "published" ? "draft" : "published",
      });
      return;
    }
    const label = titleOf(record);
    if (!window.confirm(`Permanently delete "${label}"? This cannot be undone.`)) return;
    setSaving(true);
    setError("");
    try {
      if (record.collection === "media") {
        await deleteCmsMedia({ data: { id: record.id } });
      } else {
        await deleteCmsRecord({ data: { id: record.id, collection: record.collection } });
      }
      setRecords((items) => items.filter((item) => item.id !== record.id));
      setActiveId("");
      setNotice("Item deleted.");
      await router.invalidate();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The item could not be deleted.");
    } finally {
      setSaving(false);
    }
  };

  const create = (collection: CmsCollection, testimonialType?: "partner" | "testimonial") => {
    const record = createRecord(collection, testimonialType);
    setRecords((items) => [...items, record]);
    setActiveId(record.id);
  };

  const upload = async (
    event: ChangeEvent<HTMLInputElement>,
    onUploaded?: (url: string) => void,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
      setError("Choose a JPEG, PNG, WebP or AVIF image.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("Images must be 4 MB or smaller.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const base64 = await readFileAsBase64(file);
      const saved = await uploadCmsImage({
        data: {
          name: file.name,
          contentType: file.type as "image/jpeg" | "image/png" | "image/webp" | "image/avif",
          base64,
        },
      });
      const uploadedUrl = saved.data["url"];
      if (onUploaded && typeof uploadedUrl !== "string") {
        throw new Error("The uploaded image did not return a usable URL.");
      }
      updateRecord(saved);
      if (typeof uploadedUrl === "string") onUploaded?.(uploadedUrl);
      setNotice(
        onUploaded
          ? "Image uploaded and selected for this field."
          : "Image uploaded to the media library.",
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The image could not be uploaded.");
    } finally {
      setSaving(false);
    }
  };

  const uploadVideo = async (
    event: ChangeEvent<HTMLInputElement>,
    onUploaded?: (url: string) => void,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.type !== "video/mp4" && file.type !== "video/webm") {
      setError("Choose an MP4 or WebM video.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("Videos must be 15 MB or smaller.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const saved = await uploadCmsVideo({
        data: {
          name: file.name,
          contentType: file.type,
          base64: await readFileAsBase64(file),
        },
      });
      const uploadedUrl = saved.data["url"];
      if (typeof uploadedUrl !== "string") {
        throw new Error("The uploaded video did not return a usable URL.");
      }
      updateRecord(saved);
      onUploaded?.(uploadedUrl);
      setNotice("Video uploaded and selected for the homepage.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The video could not be uploaded.");
    } finally {
      setSaving(false);
    }
  };

  const selectedNavigation = navigation.find((item) => item.id === section);
  const setupRequired =
    error.includes("not connected") || error.includes("DATABASE_URL") || error.includes("IKAMBA_DB");

  const signOut = async () => {
    setSaving(true);
    setError("");
    try {
      await logoutCms();
      setIdentity(null);
      setRecords([]);
      setAuthMode(null);
      setAiConfigured(false);
      setLoading(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign out.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className={`cms-shell ${identity ? "" : "cms-shell-auth"}`}>
      <aside className="cms-sidebar">
        <Link to="/" className="cms-brand" aria-label="Return to Ikamba Coffee website">
          <img className="cms-brand-logo" src={officialLightLogo} alt="Ikamba Coffee" />
          <small className="cms-brand-label">Content studio</small>
        </Link>
        <div className="cms-nav-groups">
          {["Workspace", "Content", "Website", "Administration"].map((group) => (
            <section key={group} className="cms-nav-group">
              <span className="cms-nav-heading">{group}</span>
              {navigation
                .filter((item) => item.group === group)
                .map(({ id, label, icon: Icon }) => (
                  <button
                    type="button"
                    key={id}
                    className={`cms-nav-item ${section === id ? "is-active" : ""}`}
                    onClick={() => {
                      setSection(id);
                      setActiveId("");
                      setNotice("");
                      setError("");
                    }}
                  >
                    <Icon size={17} strokeWidth={1.8} />
                    <span>{label}</span>
                    {section === id && <ChevronRight className="cms-nav-chevron" size={15} />}
                  </button>
                ))}
            </section>
          ))}
        </div>
        <div className="cms-sidebar-bottom">
          <div className="cms-access-chip">
            <ShieldCheck size={16} />
            <span>{storage === "local" ? "Local workspace" : "Protected workspace"}</span>
          </div>
          <Link to="/" className="cms-back-link">
            <ArrowLeft size={16} /> View website preview
          </Link>
        </div>
      </aside>

      <section className="cms-main">
        <header className="cms-topbar">
          <div className="cms-topbar-brand">
            {!identity && (
              <img className="cms-topbar-logo" src={officialLightLogo} alt="Ikamba Coffee" />
            )}
            <span className="cms-breadcrumb">Content studio</span>
          </div>
          <div className="cms-user-pill">
            <span className="cms-avatar">{identity?.email.slice(0, 1).toUpperCase() ?? "I"}</span>
            <span>
              <strong>{identity?.email ?? (loading ? "Connecting…" : "Access required")}</strong>
              <small>
                {identity?.role ??
                  (authMode === "password" ? "Password sign-in" : "Cloudflare Access")}
              </small>
            </span>
            {identity && authMode === "password" && (
              <button
                type="button"
                className="cms-logout-button"
                onClick={() => void signOut()}
                disabled={saving}
                aria-label="Sign out of the admin dashboard"
                title="Sign out"
              >
                <LogOut size={15} />
              </button>
            )}
          </div>
        </header>

        <div className="cms-workspace">
          <div className="cms-page-heading">
            <div>
              <span className="cms-eyebrow">IKAMBA · WEBSITE MANAGEMENT</span>
              <h1>{section === "overview" ? "Content overview" : selectedNavigation?.label}</h1>
              <p>
                {section === "overview"
                  ? storage === "local"
                    ? "A clear view of the content powering your local preview."
                    : "A clear view of the content powering your live website."
                  : sectionDescription(section)}
              </p>
            </div>
            <a className="cms-preview-link" href="/" target="_blank" rel="noreferrer">
              {storage === "local" ? "Preview site" : "View website"} <ArrowUpRight size={16} />
            </a>
          </div>

          {storage === "local" && identity && (
            <aside className="cms-local-banner" role="status">
              <span className="cms-local-mark" aria-hidden="true">
                I
              </span>
              <div>
                <strong>Local preview workspace</strong>
                <p>
                  Changes save on this computer and update this preview only. Connect Cloudflare D1
                  to publish content to your live site.
                </p>
              </div>
              <span className="cms-local-path">.local-cms / records.json</span>
            </aside>
          )}

          {(error || notice) && (
            <div
              className={`cms-alert ${error ? "cms-alert-error" : "cms-alert-success"}`}
              role="status"
            >
              {error ? <ShieldCheck size={18} /> : <Check size={18} />}
              <span>{error || notice}</span>
              {error && (
                <button type="button" onClick={() => void reload()}>
                  Retry
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="cms-loading">
              <LoaderCircle size={22} className="cms-spinner" /> Loading secure workspace…
            </div>
          ) : !identity ? (
            setupRequired ? (
              <section className="cms-connection-card">
                <div className="cms-connection-icon">
                  <ShieldCheck size={23} />
                </div>
                <div>
                  <span className="cms-eyebrow">DATABASE SETUP NEEDED</span>
                  <h2>Connect the CMS database</h2>
                  <p>
                    The admin login is separate from the content database. Set
                    <code> DATABASE_URL </code>
                    to your PostgreSQL connection string to load and manage website content.
                  </p>
                  <a
                    href="https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNSTRING-URIS"
                    target="_blank"
                    rel="noreferrer"
                  >
                    PostgreSQL connection strings <ArrowUpRight size={15} />
                  </a>
                </div>
              </section>
            ) : (
              <CmsLogin
                onError={setError}
                onSuccess={async () => {
                  setError("");
                  await reload();
                }}
              />
            )
          ) : section === "overview" ? (
            <Overview
              records={records}
              publishedPages={publishedPages}
              drafts={drafts}
              storage={storage ?? "cloudflare"}
              onSelect={(next) => {
                setSection(next);
                setActiveId("");
              }}
            />
          ) : section === "analytics" ? (
            <AnalyticsPanel />
          ) : section === "inquiries" ? (
            <InquiryInbox />
          ) : section === "ai" ? (
            <AiAssistant
              records={records}
              aiConfigured={aiConfigured}
              onError={setError}
              onNotice={setNotice}
              onApply={(record, field, value) => {
                updateRecord({ ...record, data: { ...record.data, [field]: value } });
                setSection(record.collection);
                setActiveId(record.id);
                setNotice("Draft inserted into the selected field. Review and save it to publish.");
              }}
            />
          ) : section === "text" ? (
            <SiteTextManager
              settings={records.find(
                (record) => record.collection === "settings" && record.slug === "global",
              )}
              busy={saving}
              onSave={save}
            />
          ) : section === "images" ? (
            <SiteImagesManager
              records={records}
              mediaRecords={mediaRecords}
              images={pickerImages}
              busy={saving}
              getDefault={getDefaultRecordImage}
              titleOf={titleOf}
              onUpload={upload}
              onSave={save}
              onOpenRecord={(record) => {
                setSection(
                  record.collection === "testimonials" && record.data["type"] === "partner"
                    ? "partners"
                    : record.collection,
                );
                setActiveId(record.id);
                setNotice("");
                setError("");
              }}
            />
          ) : section === "media" ? (
            <MediaLibrary
              records={mediaRecords}
              builtInImages={builtInImages}
              busy={saving}
              storage={storage ?? "cloudflare"}
              onUpload={upload}
              onDelete={remove}
              onCopy={(url) => void copyMediaUrl(url, setError, setNotice)}
            />
          ) : section === "navigation" ? (
            <NavigationEditor
              record={activeRecord}
              busy={saving}
              onCreate={() => create("navigation")}
              onUpdate={updateRecord}
              onSave={save}
            />
          ) : currentCollection ? (
            <CollectionEditor
              collection={currentCollection}
              {...(section === "partners" ? { labelOverride: "Partner" } : {})}
              records={currentRecords}
              mediaRecords={mediaRecords}
              builtInImages={builtInImages}
              storage={storage ?? "cloudflare"}
              activeRecord={activeRecord}
              busy={saving}
              onUpload={upload}
              onUploadVideo={uploadVideo}
              onSelect={setActiveId}
              onCreate={() =>
                create(currentCollection, section === "partners" ? "partner" : "testimonial")
              }
              onUpdate={updateRecord}
              onSave={save}
              onDelete={remove}
            />
          ) : null}
        </div>
      </section>
    </main>
  );
}

function sectionDescription(section: Section) {
  const descriptions: Partial<Record<Section, string>> = {
    text: "Every heading, label, button and paragraph on the website. Search for the words you see, type the new wording and save.",
    images:
      "Every photo on the website in one place. Click a photo to replace it, upload your own, or go back to the original.",
    pages: "Edit page messaging, publication status and search metadata.",
    analytics: "Compare aggregated page views over 7, 30 or 90 days.",
    inquiries: "Review partnership messages and keep follow-up status up to date.",
    sections: "Edit, reorder, publish or hide each public page section and its images.",
    products: "Manage the coffee formats and descriptions shown to visitors.",
    articles: "Create and publish news, stories and editorial content.",
    testimonials:
      "Manage customer quotes and partner stories; partner records also appear in Partnerships.",
    partners: "Add partner names, logos and links for the partnership page.",
    navigation: "Update the destinations shown in your site navigation.",
    settings: "Control the public contact details and footer content.",
    media: "Upload and reuse optimized brand and coffee photography.",
    users: "Manage Cloudflare Access identities and CMS permissions.",
    ai: "Draft and refine brand content with the server-side Gemini integration.",
  };
  return descriptions[section] ?? "Manage your website content.";
}

function Overview({
  records,
  publishedPages,
  drafts,
  storage,
  onSelect,
}: {
  records: CmsRecord[];
  publishedPages: number;
  drafts: number;
  storage: "local" | "cloudflare";
  onSelect: (section: Section) => void;
}) {
  const publicCollections: CmsCollection[] = [
    "pages",
    "sections",
    "products",
    "articles",
    "testimonials",
  ];
  const publishedItems = records.filter(
    (record) => record.status === "published" && publicCollections.includes(record.collection),
  ).length;
  const publishedArticles = records.filter(
    (record) => record.collection === "articles" && record.status === "published",
  ).length;
  const publishedTestimonials = records.filter(
    (record) => record.collection === "testimonials" && record.status === "published",
  ).length;
  const recent = [...records].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);
  return (
    <div className="cms-overview">
      <div className="cms-welcome-band">
        <div>
          <span className="cms-eyebrow">YOUR WEBSITE, AT A GLANCE</span>
          <h2>Good stories start at origin.</h2>
          <p>
            Keep every detail of the Ikamba story current, from the first headline to the final
            pack.
          </p>
        </div>
        <span className="cms-band-mark" aria-hidden="true">
          ik
        </span>
      </div>
      <div className="cms-stat-grid">
        <StatCard
          label="Published items"
          value={publishedItems}
          detail={storage === "local" ? "Visible in this preview" : "Visible on your website"}
          icon={Globe}
        />
        <StatCard
          label={storage === "local" ? "Published pages" : "Live pages"}
          value={publishedPages}
          detail={storage === "local" ? "Visible in this preview" : "Published website pages"}
          icon={FileText}
        />
        <StatCard
          label="Articles"
          value={publishedArticles}
          detail="View and edit journal stories"
          icon={FileText}
          onClick={() => onSelect("articles")}
        />
        <StatCard
          label="Testimonials"
          value={publishedTestimonials}
          detail="View quotes and partner stories"
          icon={Star}
          onClick={() => onSelect("testimonials")}
        />
        <StatCard
          label="Drafts"
          value={drafts}
          detail="Not yet visible to visitors"
          icon={FileText}
        />
        <StatCard
          label="Media assets"
          value={records.filter((item) => item.collection === "media").length}
          detail={storage === "local" ? "Images in this library" : "Images stored in R2"}
          icon={FileImage}
        />
      </div>
      <div className="cms-overview-columns">
        <section className="cms-panel">
          <div className="cms-panel-heading">
            <div>
              <span className="cms-eyebrow">CONTENT ACTIVITY</span>
              <h3>Recently updated</h3>
            </div>
            <span className={`cms-live-label ${storage === "local" ? "cms-local-label" : ""}`}>
              <i /> {storage === "local" ? "Local preview" : "Live CMS"}
            </span>
          </div>
          {recent.length ? (
            <div className="cms-activity-list">
              {recent.map((record) => (
                <div key={record.id} className="cms-activity-row">
                  <span className="cms-activity-icon">
                    <FileText size={17} />
                  </span>
                  <span>
                    <strong>{titleOf(record)}</strong>
                    <small>
                      {collectionLabels[record.collection]} ·{" "}
                      {new Date(record.updatedAt).toLocaleDateString()}
                    </small>
                  </span>
                  <span className={`cms-status cms-status-${record.status}`}>{record.status}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="cms-empty">No content has been added.</p>
          )}
        </section>
        <section className="cms-panel cms-quick-panel">
          <div className="cms-panel-heading">
            <div>
              <span className="cms-eyebrow">QUICK ACTIONS</span>
              <h3>Make an update</h3>
            </div>
          </div>
          <button type="button" onClick={() => onSelect("pages")}>
            <span>
              <FileText size={17} />
              Edit a page
            </span>
            <ChevronRight size={16} />
          </button>
          <button type="button" onClick={() => onSelect("sections")}>
            <span>
              <PanelTop size={17} />
              Organize page sections
            </span>
            <ChevronRight size={16} />
          </button>
          <button type="button" onClick={() => onSelect("products")}>
            <span>
              <Package size={17} />
              Manage coffee formats
            </span>
            <ChevronRight size={16} />
          </button>
          <button type="button" onClick={() => onSelect("media")}>
            <span>
              <ImagePlus size={17} />
              Open media library
            </span>
            <ChevronRight size={16} />
          </button>
          <button type="button" onClick={() => onSelect("ai")}>
            <span>
              <Sparkles size={17} />
              Draft with AI
            </span>
            <ChevronRight size={16} />
          </button>
          <button type="button" onClick={() => onSelect("analytics")}>
            <span>
              <TrendingUp size={17} />
              View visit analytics
            </span>
            <ChevronRight size={16} />
          </button>
          <button type="button" onClick={() => onSelect("inquiries")}>
            <span>
              <Inbox size={17} />
              Review inquiries
            </span>
            <ChevronRight size={16} />
          </button>
        </section>
      </div>
    </div>
  );
}

function AnalyticsPanel() {
  type AnalyticsData = Awaited<ReturnType<typeof getCmsAnalytics>>;
  type AnalyticsPeriod = 7 | 30 | 90;
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [days, setDays] = useState<AnalyticsPeriod>(30);
  const [selectedDate, setSelectedDate] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    void getCmsAnalytics({ data: { days, ...(selectedDate ? { date: selectedDate } : {}) } })
      .then((result) => {
        if (active) setData(result);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(reason instanceof Error ? reason.message : "Could not load visit analytics.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [days, refreshKey, selectedDate]);

  const maximum = Math.max(1, ...(data?.daily.map((item) => item.views) ?? []));
  const points =
    data?.daily
      .map((item, index) => {
        const x = (index / Math.max(1, data.daily.length - 1)) * 100;
        const y = 94 - (item.views / maximum) * 84;
        return `${x},${y}`;
      })
      .join(" ") ?? "";
  const areaPoints = points ? `0,100 ${points} 100,100` : "";
  const topPageMaximum = Math.max(1, ...(data?.topPages.map((item) => item.views) ?? []));
  const deviceTotal = data?.deviceViews.reduce((total, item) => total + item.views, 0) ?? 0;
  const deviceLabels = { phone: "Phone", tablet: "Tablet", desktop: "Desktop" };
  const deviceIcons = { phone: Smartphone, tablet: Tablet, desktop: Monitor };

  return (
    <div className="cms-analytics">
      <div className="cms-analytics-heading">
        <div>
          <span className="cms-eyebrow">
            AUDIENCE · {selectedDate ? selectedDate : `LAST ${days} DAYS`}
          </span>
          <h2>Visit analytics</h2>
          <p>
            Page views, not unique people. Device type is estimated from screen width; no visitor
            profiles or identifiers are stored.
          </p>
        </div>
        <div className="cms-analytics-actions">
          <div className="cms-analytics-range" role="group" aria-label="Analytics date range">
            {([7, 30, 90] as const).map((period) => (
              <button
                type="button"
                key={period}
                className={days === period ? "is-active" : ""}
                aria-pressed={days === period}
                onClick={() => setDays(period)}
                disabled={loading || Boolean(selectedDate)}
              >
                {period} days
              </button>
            ))}
          </div>
          <label className="cms-analytics-date">
            <span>Choose a day</span>
            <input
              type="date"
              value={selectedDate}
              max={new Date().toISOString().slice(0, 10)}
              onChange={(event) => setSelectedDate(event.target.value)}
              disabled={loading}
            />
          </label>
          {selectedDate && (
            <button
              type="button"
              className="cms-secondary-button"
              onClick={() => setSelectedDate("")}
              disabled={loading}
            >
              Clear date
            </button>
          )}
          <button
            type="button"
            className="cms-secondary-button"
            onClick={() => setRefreshKey((value) => value + 1)}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? "cms-spinner" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="cms-alert cms-alert-error" role="alert">
          <ShieldCheck size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="cms-loading">
          <LoaderCircle size={22} className="cms-spinner" /> Loading {days}-day analytics…
        </div>
      ) : data ? (
        <>
          <div className="cms-analytics-stats">
            <article className="cms-analytics-stat">
              <span>Page views · {selectedDate ? selectedDate : `${days} days`}</span>
              <strong>{data.totalViews.toLocaleString()}</strong>
              <small>
                {selectedDate
                  ? "Recorded on the selected date"
                  : data.changePercent === null
                    ? "No previous-period baseline"
                    : `${data.changePercent > 0 ? "+" : ""}${data.changePercent}% vs previous ${days} days`}
              </small>
            </article>
            <article className="cms-analytics-stat">
              <span>{selectedDate ? "Selected date" : "Page views · today"}</span>
              <strong>
                {selectedDate ? data.totalViews.toLocaleString() : data.todayViews.toLocaleString()}
              </strong>
              <small>
                {selectedDate ? "Total recorded for this day" : "Recorded so far today"}
              </small>
            </article>
            <article className="cms-analytics-stat">
              <span>Average views · daily</span>
              <strong>{data.averageDailyViews.toLocaleString()}</strong>
              <small>Across the selected range</small>
            </article>
            <article className="cms-analytics-stat">
              <span>Pages visited</span>
              <strong>{data.activePages.toLocaleString()}</strong>
              <small>Distinct page paths</small>
            </article>
          </div>
          <div className="cms-analytics-grid">
            <section className="cms-panel cms-analytics-chart-panel">
              <div className="cms-panel-heading">
                <div>
                  <span className="cms-eyebrow">DAILY ACTIVITY</span>
                  <h3>{selectedDate ? `Page views on ${selectedDate}` : "Page views over time"}</h3>
                </div>
                <span className="cms-analytics-period">{days} days</span>
              </div>
              {data.totalViews ? (
                <>
                  <div className="cms-analytics-chart">
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      role="img"
                      aria-label={
                        selectedDate
                          ? `Page views on ${selectedDate}.`
                          : `Daily page views over the last ${days} days.`
                      }
                    >
                      <line x1="0" x2="100" y1="10" y2="10" />
                      <line x1="0" x2="100" y1="50" y2="50" />
                      <line x1="0" x2="100" y1="94" y2="94" />
                      <polygon className="cms-analytics-area" points={areaPoints} />
                      <polyline className="cms-analytics-line" points={points} />
                    </svg>
                  </div>
                  <div className="cms-analytics-axis">
                    <span>{data.daily[0]?.day}</span>
                    <span>{data.daily[data.daily.length - 1]?.day}</span>
                  </div>
                  <div className="cms-analytics-busiest-day">
                    <span>Busiest day</span>
                    <strong>{data.busiestDay.day}</strong>
                    <small>{data.busiestDay.views.toLocaleString()} page views</small>
                  </div>
                </>
              ) : (
                <p className="cms-analytics-empty">
                  No page views were recorded in this range. Public visits will appear here.
                </p>
              )}
            </section>

            <section className="cms-panel cms-analytics-pages">
              <div className="cms-panel-heading">
                <div>
                  <span className="cms-eyebrow">MOST VISITED</span>
                  <h3>Top pages</h3>
                </div>
              </div>
              {data.topPages.length ? (
                <ol>
                  {data.topPages.map((page) => (
                    <li key={page.path}>
                      <div className="cms-analytics-page-label">
                        <span>{page.path === "/" ? "Homepage" : page.path}</span>
                        <strong>{page.views.toLocaleString()}</strong>
                      </div>
                      <div className="cms-analytics-bar" aria-hidden="true">
                        <span style={{ width: `${(page.views / topPageMaximum) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="cms-analytics-empty">
                  Top pages will appear after visits are recorded in this range.
                </p>
              )}
            </section>
          </div>
          <section className="cms-panel cms-analytics-devices">
            <div className="cms-panel-heading">
              <div>
                <span className="cms-eyebrow">DEVICE · LAST {days} DAYS</span>
                <h3>Page views by device</h3>
              </div>
              <span className="cms-analytics-period">
                {deviceTotal.toLocaleString()} {deviceTotal === 1 ? "page view" : "page views"}
              </span>
            </div>
            <p className="cms-analytics-device-note">
              Estimated from the visitor’s viewport: phone under 768px, tablet under 1024px, desktop
              at 1024px and above. Older visits can’t be classified.
            </p>
            {deviceTotal === 0 && (
              <p className="cms-analytics-device-empty">
                Device totals will appear as new page views are recorded.
              </p>
            )}
            <div className="cms-analytics-device-grid">
              {data.deviceViews.map(({ device, views }) => {
                const DeviceIcon = deviceIcons[device];
                const percentage = deviceTotal ? Math.round((views / deviceTotal) * 100) : 0;
                return (
                  <article className="cms-analytics-device-card" key={device}>
                    <div className="cms-analytics-device-heading">
                      <span>
                        <DeviceIcon size={16} aria-hidden="true" />
                        {deviceLabels[device]}
                      </span>
                      <strong>{views.toLocaleString()}</strong>
                    </div>
                    <div
                      className="cms-analytics-device-bar"
                      role="progressbar"
                      aria-label={`${deviceLabels[device]} page views`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={percentage}
                      aria-valuetext={`${percentage}% of classified page views`}
                    >
                      <span style={{ width: `${percentage}%` }} />
                    </div>
                    <small>{percentage}% of classified page views</small>
                  </article>
                );
              })}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

function InquiryInbox() {
  const [inquiries, setInquiries] = useState<CmsInquiry[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | CmsInquiryStatus>("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const visibleInquiries = useMemo(() => {
    const query = search.trim().toLowerCase();
    return inquiries.filter((inquiry) => {
      if (statusFilter !== "all" && inquiry.status !== statusFilter) return false;
      if (!query) return true;
      return [
        inquiry.name,
        inquiry.email,
        inquiry.organization,
        inquiry.country ?? "",
        inquiry.interest,
        inquiry.message,
      ].some((value) => value.toLowerCase().includes(query));
    });
  }, [inquiries, search, statusFilter]);
  const selected = visibleInquiries.find((inquiry) => inquiry.id === selectedId) ?? null;

  const loadInquiries = async () => {
    setError("");
    try {
      const result = await getCmsInquiries();
      setInquiries(result);
      setSelectedId((previous) =>
        result.some((inquiry) => inquiry.id === previous) ? previous : (result[0]?.id ?? ""),
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load inquiries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadInquiries();
  }, []);

  const setStatus = async (status: CmsInquiryStatus) => {
    if (!selected) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const saved = await updateCmsInquiryStatus({ data: { id: selected.id, status } });
      setInquiries((items) =>
        items.map((inquiry) =>
          inquiry.id === saved.id
            ? { ...inquiry, status: saved.status, updatedAt: saved.updatedAt }
            : inquiry,
        ),
      );
      setNotice(`Inquiry marked ${status}.`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update inquiry status.");
    } finally {
      setSaving(false);
    }
  };

  const newCount = inquiries.filter((inquiry) => inquiry.status === "new").length;
  const replyHref = selected
    ? `mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.interest}`)}`
    : undefined;

  return (
    <div className="cms-inbox">
      <div className="cms-inbox-summary">
        <div>
          <span className="cms-eyebrow">PARTNERSHIPS · INBOUND</span>
          <h2>Inquiry inbox</h2>
          <p>Messages submitted through the website partnership form.</p>
        </div>
        <div className="cms-inbox-count">
          <strong>{newCount}</strong>
          <span>new</span>
        </div>
      </div>
      {(error || notice) && (
        <div
          className={`cms-alert ${error ? "cms-alert-error" : "cms-alert-success"}`}
          role="status"
        >
          {error ? <ShieldCheck size={18} /> : <Check size={18} />}
          <span>{error || notice}</span>
          {error && (
            <button type="button" onClick={() => void loadInquiries()}>
              Retry
            </button>
          )}
        </div>
      )}
      {loading ? (
        <div className="cms-loading">
          <LoaderCircle size={22} className="cms-spinner" /> Loading inquiries…
        </div>
      ) : (
        <div className="cms-inbox-layout">
          <section className="cms-inbox-list" aria-label="Website inquiries">
            <div className="cms-inbox-list-heading">
              <strong>Recent messages</strong>
              <span>{visibleInquiries.length}</span>
            </div>
            <div className="cms-inbox-filters">
              <label>
                <span className="sr-only">Search inquiries</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name, company or message"
                />
              </label>
              <label>
                <span className="sr-only">Filter inquiries by status</span>
                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value as "all" | CmsInquiryStatus)
                  }
                >
                  <option value="all">All statuses</option>
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="responded">Replied</option>
                  <option value="archived">Archived</option>
                </select>
              </label>
            </div>
            {visibleInquiries.length ? (
              visibleInquiries.map((inquiry) => (
                <button
                  type="button"
                  key={inquiry.id}
                  className={`cms-inquiry-item ${selectedId === inquiry.id ? "is-selected" : ""}`}
                  onClick={() => setSelectedId(inquiry.id)}
                  aria-pressed={selectedId === inquiry.id}
                >
                  <span className="cms-inquiry-item-top">
                    <strong>{inquiry.name}</strong>
                    <small>{new Date(inquiry.createdAt).toLocaleDateString()}</small>
                  </span>
                  <span className="cms-inquiry-interest">{inquiry.interest}</span>
                  <span className="cms-inquiry-item-bottom">
                    <span className={`cms-inquiry-status cms-inquiry-status-${inquiry.status}`}>
                      {inquiry.status}
                    </span>
                    <span>{inquiry.email}</span>
                  </span>
                </button>
              ))
            ) : (
              <div className="cms-inbox-empty">
                <Mail size={24} />
                <strong>{inquiries.length ? "No matching inquiries" : "No inquiries yet"}</strong>
                <p>
                  {inquiries.length
                    ? "Adjust your search or status filter."
                    : "Website submissions will appear here."}
                </p>
              </div>
            )}
          </section>
          <section className="cms-inquiry-detail" aria-label="Selected inquiry">
            {selected ? (
              <>
                <div className="cms-inquiry-detail-head">
                  <div>
                    <span className="cms-eyebrow">INQUIRY DETAILS</span>
                    <h3>{selected.name}</h3>
                    <p>{new Date(selected.createdAt).toLocaleString()}</p>
                  </div>
                  <span className={`cms-inquiry-status cms-inquiry-status-${selected.status}`}>
                    {selected.status}
                  </span>
                </div>
                <dl className="cms-inquiry-meta">
                  <div>
                    <dt>Email</dt>
                    <dd>
                      <a href={`mailto:${selected.email}`}>{selected.email}</a>
                    </dd>
                  </div>
                  {selected.organization && (
                    <div>
                      <dt>Company</dt>
                      <dd>{selected.organization}</dd>
                    </div>
                  )}
                  {selected.country && (
                    <div>
                      <dt>Country</dt>
                      <dd>{selected.country}</dd>
                    </div>
                  )}
                  {selected.orderVolume && (
                    <div>
                      <dt>Estimated volume</dt>
                      <dd>{selected.orderVolume}</dd>
                    </div>
                  )}
                  <div>
                    <dt>Interest</dt>
                    <dd>{selected.interest}</dd>
                  </div>
                </dl>
                <div className="cms-inquiry-message">
                  <span className="cms-eyebrow">MESSAGE</span>
                  {selected.message.length > 420 ? (
                    <>
                      <p>{selected.message.slice(0, 360).trimEnd()}…</p>
                      <details>
                        <summary>Read full message</summary>
                        <p>{selected.message}</p>
                      </details>
                    </>
                  ) : (
                    <p>{selected.message}</p>
                  )}
                </div>
                <div className="cms-inquiry-actions">
                  {replyHref && (
                    <a className="cms-primary-button" href={replyHref}>
                      <Mail size={16} /> Reply by email
                    </a>
                  )}
                  {selected.status !== "read" && selected.status !== "responded" && (
                    <button
                      type="button"
                      className="cms-secondary-button"
                      disabled={saving}
                      onClick={() => void setStatus("read")}
                    >
                      Mark read
                    </button>
                  )}
                  {selected.status !== "responded" && (
                    <button
                      type="button"
                      className="cms-secondary-button"
                      disabled={saving}
                      onClick={() => void setStatus("responded")}
                    >
                      Mark replied
                    </button>
                  )}
                  {selected.status !== "archived" && (
                    <button
                      type="button"
                      className="cms-secondary-button"
                      disabled={saving}
                      onClick={() => void setStatus("archived")}
                    >
                      <Archive size={15} /> Archive
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="cms-editor-empty">
                <span>
                  <Inbox size={23} />
                </span>
                <h2>Select a message</h2>
                <p>Choose an inquiry to read and reply.</p>
              </div>
            )}
          </section>
        </div>
      )}
      <p className="cms-form-hint">
        Replies open your configured email application. Mark a message as replied after you send it.
      </p>
    </div>
  );
}

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  onClick,
}: {
  label: string;
  value: number;
  detail: string;
  icon: LucideIcon;
  onClick?: () => void;
}) {
  const contents = (
    <>
      <span className="cms-stat-icon">
        <Icon size={18} />
      </span>
      <span className="cms-stat-label">{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </>
  );
  return onClick ? (
    <button
      type="button"
      className="cms-stat-card cms-stat-card-action"
      onClick={onClick}
      aria-label={`${label}: ${value}. ${detail}`}
    >
      {contents}
      <ChevronRight className="cms-stat-link-icon" size={16} aria-hidden="true" />
    </button>
  ) : (
    <article className="cms-stat-card">{contents}</article>
  );
}

function CollectionEditor({
  collection,
  labelOverride,
  records,
  mediaRecords,
  builtInImages,
  storage,
  activeRecord,
  busy,
  onUpload,
  onUploadVideo,
  onSelect,
  onCreate,
  onUpdate,
  onSave,
  onDelete,
}: {
  collection: CmsCollection;
  labelOverride?: string;
  records: CmsRecord[];
  mediaRecords: CmsRecord[];
  builtInImages: BuiltInImage[];
  storage: "local" | "cloudflare";
  activeRecord: CmsRecord | null;
  busy: boolean;
  onUpload: (event: ChangeEvent<HTMLInputElement>, onUploaded?: (url: string) => void) => void;
  onUploadVideo: (event: ChangeEvent<HTMLInputElement>, onUploaded?: (url: string) => void) => void;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onUpdate: (record: CmsRecord) => void;
  onSave: (record: CmsRecord) => void;
  onDelete: (record: CmsRecord) => void;
}) {
  const [pageFilter, setPageFilter] = useState("all");
  const [query, setQuery] = useState("");
  const canCreate = collection !== "navigation" && collection !== "settings";
  const pageOf = (record: CmsRecord) => String(record.data["pageSlug"] ?? "/");
  const pageLabel = (slug: string) =>
    cmsPageOptions.find((page) => page.slug === slug)?.label ??
    (slug === "/"
      ? "Home"
      : slug
          .split("/")
          .filter(Boolean)
          .map((part) => part.replace(/-/g, " ").replace(/^./, (letter) => letter.toUpperCase()))
          .join(" / "));
  const pageOrder = (slug: string) => {
    const index = cmsPageOptions.findIndex((page) => page.slug === slug);
    return index < 0 ? 99 : index;
  };
  const pageSlugs =
    collection === "sections"
      ? [...new Set(records.map(pageOf))].sort((a, b) => pageOrder(a) - pageOrder(b))
      : [];
  const needle = query.trim().toLowerCase();
  const visibleRecords = records
    .filter((record) => collection !== "sections" || pageFilter === "all" || pageOf(record) === pageFilter)
    .filter(
      (record) =>
        !needle ||
        `${titleOf(record)} ${record.slug} ${String(record.data["title"] ?? "")} ${String(record.data["department"] ?? "")}`
          .toLowerCase()
          .includes(needle),
    )
    .sort((a, b) =>
      collection === "sections"
        ? pageOrder(pageOf(a)) - pageOrder(pageOf(b)) ||
          Number(a.data["position"] ?? 0) - Number(b.data["position"] ?? 0)
        : 0,
    );
  const groups =
    collection === "sections"
      ? pageSlugs
          .map((slug) => ({ slug, items: visibleRecords.filter((record) => pageOf(record) === slug) }))
          .filter((group) => group.items.length)
      : [{ slug: "", items: visibleRecords }];
  const renderItem = (record: CmsRecord) => {
    const thumb = recordThumbnail(record);
    const isTeam = record.data["groupKey"] === "about-team-members";
    const name = String(record.data["name"] ?? "").trim();
    return (
      <button
        type="button"
        key={record.id}
        className={`cms-record-item cms-x-item ${activeRecord?.id === record.id ? "is-active" : ""}`}
        onClick={() => onSelect(record.id)}
      >
        <span className="cms-x-item-thumb" aria-hidden="true">
          {thumb ? <img src={thumb} alt="" loading="lazy" /> : <FileText size={16} />}
        </span>
        <span className="cms-x-item-text">
          <span className="cms-record-item-title">
            {isTeam ? `${String(record.data["title"] ?? titleOf(record))}` : titleOf(record)}
          </span>
          <span className="cms-record-item-meta">
            <i className={`cms-status-dot cms-status-dot-${record.status}`} />
            {isTeam
              ? name || "Name not added yet"
              : collection === "sections"
                ? `Order ${String(record.data["position"] ?? "—")} · ${record.status === "published" ? "visible" : "hidden"}`
                : `${record.status}${record.slug ? ` · ${record.slug}` : ""}`}
          </span>
        </span>
      </button>
    );
  };
  return (
    <div className="cms-editor-layout">
      <aside className="cms-record-list">
        <div className="cms-record-list-head">
          <strong>
            {labelOverride
              ? `${labelOverride}s`
              : collection === "sections"
                ? "Page sections"
                : `${collectionLabels[collection]}s`}
            <span className="cms-x-count">{records.length}</span>
          </strong>
          {canCreate && (
            <button
              type="button"
              className="cms-icon-button"
              onClick={onCreate}
              aria-label={`Add ${labelOverride ?? collectionLabels[collection]}`}
            >
              <Plus size={18} />
            </button>
          )}
        </div>
        {records.length > 4 && (
          <label className="cms-x-search cms-x-list-search">
            <Search size={15} aria-hidden="true" />
            <input
              placeholder={collection === "sections" ? "Search sections…" : "Search…"}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        )}
        {collection === "sections" && (
          <div className="cms-x-chips cms-x-list-chips" role="tablist" aria-label="Filter by page">
            <button
              type="button"
              className={pageFilter === "all" ? "is-active" : ""}
              onClick={() => setPageFilter("all")}
            >
              All
            </button>
            {pageSlugs.map((slug) => (
              <button
                type="button"
                key={slug}
                className={pageFilter === slug ? "is-active" : ""}
                onClick={() => {
                  setPageFilter(slug);
                  onSelect("");
                }}
              >
                {pageLabel(slug)}
              </button>
            ))}
          </div>
        )}
        <div className="cms-x-list-scroll">
          {visibleRecords.length ? (
            groups.map((group) =>
              group.slug ? (
                <div className="cms-x-list-group" key={group.slug}>
                  <div className="cms-x-list-group-head">
                    <span>{pageLabel(group.slug)}</span>
                    <small>{group.items.length}</small>
                  </div>
                  {group.items.map(renderItem)}
                </div>
              ) : (
                group.items.map(renderItem)
              ),
            )
          ) : (
            <p className="cms-empty cms-list-empty">
              {needle
                ? "Nothing matches your search."
                : collection === "sections" && pageFilter !== "all"
                  ? `No sections are classified under ${pageLabel(pageFilter)} yet.`
                  : collection === "articles" && storage === "local"
                    ? "No articles are saved in this local preview. Connect this CMS to the live Cloudflare D1 database to edit live-site articles here."
                    : collection === "testimonials" && storage === "local"
                      ? labelOverride
                        ? "No partner records are saved in this local preview. Connect this CMS to the live Cloudflare D1 database to edit live-site partners here."
                        : "No testimonials are saved in this local preview. Connect this CMS to the live Cloudflare D1 database to edit live-site testimonials here."
                      : `No ${labelOverride?.toLowerCase() ?? collectionLabels[collection].toLowerCase()} items yet.${canCreate ? " Add the first one." : ""}`}
            </p>
          )}
        </div>
      </aside>
      <section className="cms-form-panel">
        {activeRecord ? (
          <RecordForm
            key={activeRecord.id}
            record={activeRecord}
            mediaRecords={mediaRecords}
            builtInImages={builtInImages}
            busy={busy}
            onUpload={onUpload}
            onUploadVideo={onUploadVideo}
            onUpdate={onUpdate}
            onSave={onSave}
            onDelete={onDelete}
          />
        ) : (
          <div className="cms-editor-empty">
            <span>
              <FileText size={23} />
            </span>
            <h2>Select content to edit</h2>
            <p>Choose an item from the list{canCreate ? " or create a new one" : ""}.</p>
            {canCreate && (
              <button className="cms-primary-button" type="button" onClick={onCreate}>
                <Plus size={16} />
                New {labelOverride ?? collectionLabels[collection]}
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

type EditableNavigationItem = {
  label: string;
  href: string;
  visible: boolean;
};

const navigationDestinations = [
  { href: "/origin", label: "Origin" },
  { href: "/journey", label: "Journey" },
  { href: "/coffee", label: "Coffee" },
  { href: "/about", label: "About" },
  { href: "/partnerships", label: "Partnerships" },
  { href: "/services", label: "Services" },
  { href: "/media", label: "Media" },
  { href: "/partner-with-us", label: "Partner with us" },
] as const;

function NavigationEditor({
  record,
  busy,
  onCreate,
  onUpdate,
  onSave,
}: {
  record: CmsRecord | null;
  busy: boolean;
  onCreate: () => void;
  onUpdate: (record: CmsRecord) => void;
  onSave: (record: CmsRecord) => void;
}) {
  if (!record) {
    return (
      <section className="cms-panel cms-navigation-empty">
        <h2>Set up your website navigation</h2>
        <p>Create a navigation menu to choose which destinations appear in the header.</p>
        <button type="button" className="cms-primary-button" onClick={onCreate}>
          <Plus size={16} /> Create navigation
        </button>
      </section>
    );
  }

  const savedItems: EditableNavigationItem[] = Array.isArray(record.data["items"])
    ? record.data["items"].flatMap((item) => {
        if (typeof item !== "object" || item === null || Array.isArray(item)) return [];
        const label = item["label"];
        const href = item["href"];
        const visible = item["visible"];
        if (typeof label !== "string" || typeof href !== "string") return [];
        if (!navigationDestinations.some((destination) => destination.href === href)) return [];
        return [{ label, href, visible: visible !== false }];
      })
    : [];
  const items = savedItems;

  const setItems = (nextItems: EditableNavigationItem[]) => {
    onUpdate({
      ...record,
      data: { ...record.data, items: nextItems },
    });
  };
  const moveItem = (index: number, offset: -1 | 1) => {
    const target = index + offset;
    const nextItems = [...items];
    const current = nextItems[index];
    const adjacent = nextItems[target];
    if (!current || !adjacent) return;
    nextItems[index] = adjacent;
    nextItems[target] = current;
    setItems(nextItems);
  };

  return (
    <form
      className="cms-panel cms-navigation-editor"
      onSubmit={(event) => {
        event.preventDefault();
        onSave({ ...record, data: { ...record.data, items } });
      }}
    >
      <div className="cms-panel-heading">
        <div>
          <span className="cms-eyebrow">WEBSITE · HEADER LINKS</span>
          <h2>Navigation menu</h2>
          <p>Choose the links visitors see. Home remains a fixed link in the header.</p>
        </div>
        <button
          type="button"
          className="cms-secondary-button"
          onClick={() => {
            const destination = navigationDestinations[0];
            setItems([...items, { label: "New link", href: destination.href, visible: true }]);
          }}
        >
          <Plus size={15} /> Add link
        </button>
      </div>
      {items.length ? (
        <ol className="cms-navigation-list">
          {items.map((item, index) => (
            <li className="cms-navigation-row" key={`${index}-${item.href}`}>
              <span className="cms-navigation-order">{String(index + 1).padStart(2, "0")}</span>
              <label className="cms-field">
                <span>Label</span>
                <input
                  value={item.label}
                  required
                  maxLength={50}
                  onChange={(event) =>
                    setItems(
                      items.map((current, position) =>
                        position === index ? { ...current, label: event.target.value } : current,
                      ),
                    )
                  }
                />
              </label>
              <label className="cms-field">
                <span>Destination</span>
                <select
                  value={item.href}
                  required
                  onChange={(event) =>
                    setItems(
                      items.map((current, position) =>
                        position === index ? { ...current, href: event.target.value } : current,
                      ),
                    )
                  }
                >
                  <option value="" disabled>
                    Choose a page
                  </option>
                  {navigationDestinations.map((destination) => (
                    <option key={destination.href} value={destination.href}>
                      {destination.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="cms-navigation-visibility">
                <input
                  type="checkbox"
                  checked={item.visible}
                  onChange={(event) =>
                    setItems(
                      items.map((current, position) =>
                        position === index
                          ? { ...current, visible: event.target.checked }
                          : current,
                      ),
                    )
                  }
                />
                Visible
              </label>
              <div className="cms-navigation-actions">
                <button
                  type="button"
                  className="cms-icon-button"
                  aria-label={`Move ${item.label || "link"} up`}
                  disabled={index === 0}
                  onClick={() => moveItem(index, -1)}
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  className="cms-icon-button"
                  aria-label={`Move ${item.label || "link"} down`}
                  disabled={index === items.length - 1}
                  onClick={() => moveItem(index, 1)}
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  className="cms-icon-button cms-delete-icon"
                  aria-label={`Remove ${item.label || "link"}`}
                  onClick={() => setItems(items.filter((_, position) => position !== index))}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="cms-empty">There are no navigation links yet. Add a link to get started.</p>
      )}
      <div className="cms-form-actions">
        <button type="submit" className="cms-primary-button" disabled={busy}>
          <Save size={16} /> {busy ? "Saving…" : "Save navigation"}
        </button>
      </div>
      <p className="cms-form-hint">
        Changes update the public desktop and mobile menus after saving.
      </p>
    </form>
  );
}

function RecordForm({
  record,
  mediaRecords,
  builtInImages,
  busy,
  onUpload,
  onUploadVideo,
  onUpdate,
  onSave,
  onDelete,
}: {
  record: CmsRecord;
  mediaRecords: CmsRecord[];
  builtInImages: BuiltInImage[];
  busy: boolean;
  onUpload: (event: ChangeEvent<HTMLInputElement>, onUploaded?: (url: string) => void) => void;
  onUploadVideo: (event: ChangeEvent<HTMLInputElement>, onUploaded?: (url: string) => void) => void;
  onUpdate: (record: CmsRecord) => void;
  onSave: (record: CmsRecord) => void;
  onDelete: (record: CmsRecord) => void;
}) {
  const isSection = record.collection === "sections";
  const isManagedSection = isSection && record.data["managed"] === true;
  const isHomePage = record.collection === "pages" && record.slug === "/";
  const legacyImpactFields = new Set([
    "impactEnabled",
    "impactFarmers",
    "impactCoffeeProduced",
    "impactCountriesReached",
  ]);
  const fields = Object.entries(record.data).filter(
    ([field]) =>
      field !== "managed" &&
      field !== "siteImages" &&
      field !== "siteText" &&
      (!isManagedSection || (field !== "pageSlug" && field !== "groupKey")) &&
      (!isHomePage ||
        ![
          "eyebrow",
          "heroTitle",
          "heroIntro",
          "heroImage",
          "heroMode",
          "heroSlides",
          "heroVideoUrl",
          "heroVideoPoster",
        ].includes(field)) &&
      (!isHomePage || !legacyImpactFields.has(field)),
  );
  const updateField = (field: string, value: string) => {
    let parsed: CmsJson = value;
    const currentValue = record.data[field];
    if (typeof currentValue === "number") {
      const numericValue = Number(value);
      parsed = Number.isFinite(numericValue) ? numericValue : value;
    } else if (
      Array.isArray(currentValue) ||
      (typeof currentValue === "object" && currentValue !== null)
    ) {
      try {
        const json: unknown = JSON.parse(value);
        parsed = isCmsJson(json) ? json : value;
      } catch {
        parsed = value;
      }
    }
    onUpdate({ ...record, data: { ...record.data, [field]: parsed } });
  };
  return (
    <form
      className="cms-record-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(record);
      }}
    >
      <div className="cms-form-top">
        <div>
          <span className="cms-eyebrow">
            {record.collection === "testimonials" && record.data["type"] === "partner"
              ? "PARTNER"
              : collectionLabels[record.collection].toUpperCase()}{" "}
            DETAILS
          </span>
          <h2>{titleOf(record)}</h2>
        </div>
        <span className={`cms-status cms-status-${record.status}`}>{record.status}</span>
      </div>
      {isSection && (
        <div className="cms-section-editor-note">
          <PanelTop size={17} aria-hidden="true" />
          <p>
            Edit this section’s page, display order, layout, images and content. Lower order numbers
            appear earlier on the page.
          </p>
        </div>
      )}
      <label className="cms-field">
        <span>{isManagedSection ? "Section ID" : "URL slug / identifier"}</span>
        <input
          value={record.slug}
          onChange={(event) => onUpdate({ ...record, slug: event.target.value })}
          disabled={isManagedSection}
          required
          maxLength={160}
        />
      </label>
      <label className="cms-field">
        <span>Publication</span>
        <select
          value={record.status}
          onChange={(event) =>
            onUpdate({ ...record, status: event.target.value as CmsRecord["status"] })
          }
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </label>
      {isHomePage && (
        <HomeHeroEditor
          record={record}
          builtInImages={builtInImages}
          mediaRecords={mediaRecords}
          busy={busy}
          onUpload={onUpload}
          onUploadVideo={onUploadVideo}
          onUpdate={onUpdate}
        />
      )}
      <div className="cms-form-fields">
        {fields.map(([field, value]) => {
          if (field === "key" || field === "url")
            return (
              <p className="cms-readonly-note" key={field}>
                {field}: {String(value)}
              </p>
            );
          if (
            field === "body" &&
            (record.collection === "articles" || (isSection && !isManagedSection))
          ) {
            return (
              <div className="cms-field-wide" key={field}>
                <CmsBodyEditor
                  value={value}
                  builtInImages={builtInImages}
                  mediaRecords={mediaRecords}
                  busy={busy}
                  onUpload={onUpload}
                  onChange={(blocks) =>
                    onUpdate({ ...record, data: { ...record.data, body: blocks } })
                  }
                />
              </div>
            );
          }
          const renderedValue = typeof value === "string" ? value : JSON.stringify(value, null, 2);
          const isLong =
            [
              "body",
              "description",
              "heroIntro",
              "seoDescription",
              "excerpt",
              "quote",
              "footerDescription",
              "items",
              "socialLinks",
            ].includes(field) || renderedValue.length > 120;
          const isImageField =
            ["heroImage", "imageUrl", "image", "thumbnail", "logoUrl", "founderImage"].includes(field) &&
            typeof value === "string";
          if (isImageField) {
            return (
              <ImageFieldControl
                key={field}
                label={formatFieldName(field)}
                value={renderedValue}
                fallback={getDefaultRecordImage(record, field)}
                images={pickerImages}
                mediaRecords={mediaRecords}
                busy={busy}
                onUpload={onUpload}
                onChange={(url) => updateField(field, url)}
              />
            );
          }
          return (
            <label key={field} className={`cms-field ${isLong ? "cms-field-wide" : ""}`}>
              <span>{formatFieldName(field)}</span>
              {field === "role" && record.collection === "users" ? (
                <select
                  value={renderedValue}
                  onChange={(event) => updateField(field, event.target.value)}
                >
                  <option value="editor">Editor</option>
                  <option value="seo">SEO editor</option>
                  <option value="admin">Administrator</option>
                </select>
              ) : field === "pageSlug" && isSection ? (
                <>
                  <select
                    value={renderedValue}
                    onChange={(event) => updateField(field, event.target.value)}
                  >
                    {!cmsPageOptions.some((page) => page.slug === renderedValue) && (
                      <option value={renderedValue}>{renderedValue}</option>
                    )}
                    {cmsPageOptions.map((page) => (
                      <option key={page.slug} value={page.slug}>
                        {page.label}
                      </option>
                    ))}
                  </select>
                  <small className="cms-field-hint">
                    Choose which public page displays this section.
                  </small>
                </>
              ) : field === "layout" && isSection && !isManagedSection ? (
                <select
                  value={renderedValue}
                  onChange={(event) => updateField(field, event.target.value)}
                >
                  {sectionLayoutOptions.map((layout) => (
                    <option key={layout.value} value={layout.value}>
                      {layout.label}
                    </option>
                  ))}
                </select>
              ) : field === "position" && isSection ? (
                <>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={renderedValue}
                    onChange={(event) => updateField(field, event.target.value)}
                  />
                  <small className="cms-field-hint">
                    Use a smaller number to move this section higher on the page.
                  </small>
                </>
              ) : field === "tier" && record.data["groupKey"] === "about-team-members" ? (
                <>
                  <select
                    value={renderedValue}
                    onChange={(event) => updateField(field, event.target.value)}
                  >
                    <option value="lead">Department lead (top of a column)</option>
                    <option value="member">Team member (under the lead)</option>
                  </select>
                  <small className="cms-field-hint">
                    Members appear under the lead with the same department name.
                  </small>
                </>
              ) : field === "type" && record.collection === "testimonials" ? (
                <select
                  value={renderedValue}
                  onChange={(event) => updateField(field, event.target.value)}
                >
                  <option value="testimonial">Testimonial</option>
                  <option value="partner">Partner</option>
                </select>
              ) : isLong ? (
                <textarea
                  rows={field === "items" ? 9 : 5}
                  value={renderedValue}
                  onChange={(event) => updateField(field, event.target.value)}
                />
              ) : (
                <input
                  type={typeof value === "number" ? "number" : "text"}
                  value={renderedValue}
                  onChange={(event) => updateField(field, event.target.value)}
                />
              )}
            </label>
          );
        })}
      </div>
      <div className="cms-form-actions">
        <button type="submit" className="cms-primary-button" disabled={busy}>
          <Save size={16} />
          {busy ? "Saving…" : record.status === "published" ? "Save & publish" : "Save draft"}
        </button>
        {record.collection !== "settings" && record.collection !== "navigation" && (
          <button
            type="button"
            className="cms-danger-button"
            disabled={busy}
            onClick={() => onDelete(record)}
          >
            <Trash2 size={16} />
            {isSection
              ? record.status === "published"
                ? "Hide section"
                : "Restore section"
              : "Delete"}
          </button>
        )}
      </div>
      <p className="cms-form-hint">
        Changes to published content appear on the website after saving.
      </p>
    </form>
  );
}

function CmsBodyEditor({
  value,
  builtInImages,
  mediaRecords,
  busy,
  onUpload,
  onChange,
}: {
  value: CmsJson;
  builtInImages: BuiltInImage[];
  mediaRecords: CmsRecord[];
  busy: boolean;
  onUpload: (event: ChangeEvent<HTMLInputElement>, onUploaded?: (url: string) => void) => void;
  onChange: (blocks: CmsBodyBlock[]) => void;
}) {
  const blocks = getCmsBodyBlocks(value);
  const uploadedImages = mediaRecords.filter((media) =>
    String(media.data["contentType"] ?? "").startsWith("image/"),
  );
  const updateBlock = (index: number, block: CmsBodyBlock) => {
    onChange(blocks.map((current, position) => (position === index ? block : current)));
  };
  const moveBlock = (index: number, offset: -1 | 1) => {
    const target = index + offset;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[target]] = [next[target]!, next[index]!];
    onChange(next);
  };
  const addBlock = (type: CmsBodyBlock["type"]) => {
    const block: CmsBodyBlock =
      type === "image"
        ? { type, imageUrl: "", alt: "", caption: "" }
        : type === "quote"
          ? { type, text: "", attribution: "" }
          : { type, text: "" };
    onChange([...blocks, block]);
  };
  const blockLabel = (block: CmsBodyBlock) =>
    block.type === "paragraph"
      ? "Paragraph"
      : block.type === "heading"
        ? "Subheading"
        : block.type === "quote"
          ? "Quote"
          : "Image";

  return (
    <section className="cms-body-editor" aria-label="Story body editor">
      <div className="cms-body-editor-heading">
        <div>
          <span className="cms-eyebrow">STORY BUILDER</span>
          <h3>Body content</h3>
          <p>Add text, subheadings, quotes or images, then arrange them in reading order.</p>
        </div>
        <div className="cms-body-editor-add">
          <button
            type="button"
            className="cms-secondary-button"
            onClick={() => addBlock("paragraph")}
            disabled={busy}
          >
            <Plus size={14} /> Paragraph
          </button>
          <button
            type="button"
            className="cms-secondary-button"
            onClick={() => addBlock("heading")}
            disabled={busy}
          >
            <Plus size={14} /> Subheading
          </button>
          <button
            type="button"
            className="cms-secondary-button"
            onClick={() => addBlock("quote")}
            disabled={busy}
          >
            <Plus size={14} /> Quote
          </button>
          <button
            type="button"
            className="cms-secondary-button"
            onClick={() => addBlock("image")}
            disabled={busy}
          >
            <ImagePlus size={14} /> Image
          </button>
        </div>
      </div>
      {blocks.length ? (
        <ol className="cms-body-block-list">
          {blocks.map((block, index) => (
            <li className="cms-body-block-card" key={`${index}-${block.type}`}>
              <div className="cms-body-block-card-heading">
                <div>
                  <span>BLOCK {String(index + 1).padStart(2, "0")}</span>
                  <strong>{blockLabel(block)}</strong>
                </div>
                <div className="cms-body-block-actions">
                  <button
                    type="button"
                    className="cms-icon-button"
                    aria-label={`Move ${blockLabel(block).toLowerCase()} up`}
                    onClick={() => moveBlock(index, -1)}
                    disabled={busy || index === 0}
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    className="cms-icon-button"
                    aria-label={`Move ${blockLabel(block).toLowerCase()} down`}
                    onClick={() => moveBlock(index, 1)}
                    disabled={busy || index === blocks.length - 1}
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    type="button"
                    className="cms-icon-button cms-delete-icon"
                    aria-label={`Remove ${blockLabel(block).toLowerCase()}`}
                    onClick={() => onChange(blocks.filter((_, position) => position !== index))}
                    disabled={busy}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              {block.type === "image" ? (
                <div className="cms-body-image-fields">
                  <label className="cms-field">
                    <span>Choose an image</span>
                    <select
                      value={block.imageUrl}
                      disabled={busy}
                      onChange={(event) =>
                        updateBlock(index, { ...block, imageUrl: event.target.value })
                      }
                    >
                      <option value="">Select from the image library</option>
                      {block.imageUrl &&
                        !builtInImages.some((image) => image.url === block.imageUrl) &&
                        !uploadedImages.some((image) => image.data["url"] === block.imageUrl) && (
                          <option value={block.imageUrl}>Current image</option>
                        )}
                      <optgroup label="Website images">
                        {builtInImages.map((image) => (
                          <option key={image.url} value={image.url}>
                            {image.name}
                          </option>
                        ))}
                      </optgroup>
                      {uploadedImages.length > 0 && (
                        <optgroup label="Uploaded images">
                          {uploadedImages.map((image) => (
                            <option key={image.id} value={String(image.data["url"] ?? "")}>
                              {String(image.data["name"] ?? image.slug)}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                  </label>
                  <label className="cms-primary-button cms-upload-button cms-field-upload">
                    <ImagePlus size={14} />
                    Upload image
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      aria-label="Upload an image for this body block"
                      disabled={busy}
                      onChange={(event) =>
                        onUpload(event, (url) => updateBlock(index, { ...block, imageUrl: url }))
                      }
                    />
                  </label>
                  {getCmsImageUrl(block.imageUrl) && (
                    <img
                      className="cms-body-image-preview"
                      src={getCmsImageUrl(block.imageUrl)}
                      alt={block.alt || "Selected image preview"}
                    />
                  )}
                  <label className="cms-field cms-body-image-alt">
                    <span>Image description (alt text)</span>
                    <input
                      value={block.alt}
                      maxLength={240}
                      disabled={busy}
                      onChange={(event) =>
                        updateBlock(index, { ...block, alt: event.target.value })
                      }
                    />
                  </label>
                  <label className="cms-field cms-body-image-caption">
                    <span>Caption (optional)</span>
                    <input
                      value={block.caption}
                      maxLength={240}
                      disabled={busy}
                      onChange={(event) =>
                        updateBlock(index, { ...block, caption: event.target.value })
                      }
                    />
                  </label>
                  <small className="cms-field-hint">
                    Choose an existing image or upload a JPEG, PNG, WebP or AVIF file (up to 4 MB).
                  </small>
                </div>
              ) : (
                <div className="cms-body-text-fields">
                  <label className="cms-field">
                    <span>{block.type === "heading" ? "Subheading text" : "Text"}</span>
                    {block.type === "heading" ? (
                      <input
                        value={block.text}
                        maxLength={180}
                        disabled={busy}
                        onChange={(event) =>
                          updateBlock(index, { ...block, text: event.target.value })
                        }
                      />
                    ) : (
                      <textarea
                        rows={block.type === "quote" ? 3 : 5}
                        value={block.text}
                        disabled={busy}
                        onChange={(event) =>
                          updateBlock(index, { ...block, text: event.target.value })
                        }
                      />
                    )}
                  </label>
                  {block.type === "quote" && (
                    <label className="cms-field">
                      <span>Attribution (optional)</span>
                      <input
                        value={block.attribution}
                        maxLength={120}
                        disabled={busy}
                        onChange={(event) =>
                          updateBlock(index, { ...block, attribution: event.target.value })
                        }
                      />
                    </label>
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p className="cms-body-editor-empty">
          This story has no body blocks yet. Add a paragraph or image to begin.
        </p>
      )}
    </section>
  );
}

function HomeHeroEditor({
  record,
  builtInImages,
  mediaRecords,
  busy,
  onUpload,
  onUploadVideo,
  onUpdate,
}: {
  record: CmsRecord;
  builtInImages: BuiltInImage[];
  mediaRecords: CmsRecord[];
  busy: boolean;
  onUpload: (event: ChangeEvent<HTMLInputElement>, onUploaded?: (url: string) => void) => void;
  onUploadVideo: (event: ChangeEvent<HTMLInputElement>, onUploaded?: (url: string) => void) => void;
  onUpdate: (record: CmsRecord) => void;
}) {
  const slides = getHomeHeroSlides(record);
  const heroMode = record.data["heroMode"] === "video" ? "video" : "slides";
  const videoUrl =
    typeof record.data["heroVideoUrl"] === "string" ? record.data["heroVideoUrl"] : "";
  const videoPoster =
    typeof record.data["heroVideoPoster"] === "string" ? record.data["heroVideoPoster"] : "";
  const imageOptions = builtInImages.filter((image) =>
    [heroImage, roastImage].includes(image.url),
  );
  const uploadedImages = mediaRecords.filter((media) =>
    String(media.data["contentType"] ?? "").startsWith("image/"),
  );
  const uploadedVideos = mediaRecords.filter((media) =>
    String(media.data["contentType"] ?? "").startsWith("video/"),
  );

  const updateField = (field: string, value: CmsJson) =>
    onUpdate({ ...record, data: { ...record.data, [field]: value } });
  const updateSlide = (index: number, field: keyof HomeHeroSlide, value: string) => {
    updateField(
      "heroSlides",
      slides.map((slide, slideIndex) =>
        slideIndex === index ? { ...slide, [field]: value } : slide,
      ),
    );
  };
  const addSlide = () => {
    if (slides.length >= 6) return;
    updateField("heroSlides", [
      ...slides,
      {
        eyebrow: "From Rwanda, with care",
        title: "Add a new story.",
        copy: "Write a short, accurate message connected to Ikamba Coffee.",
        imageUrl: "",
        imageAlt: "Rwandan coffee",
      },
    ]);
  };
  const removeSlide = (index: number) => {
    if (slides.length <= 1) return;
    updateField(
      "heroSlides",
      slides.filter((_, slideIndex) => slideIndex !== index),
    );
  };
  const safeVideoUrl = getCmsVideoUrl(videoUrl);

  return (
    <section className="cms-home-hero-editor">
      <div className="cms-home-hero-heading">
        <div>
          <span className="cms-eyebrow">HOMEPAGE HERO</span>
          <h3>Choose the first impression</h3>
          <p>Manage the moving image and matching words visitors see first.</p>
        </div>
      </div>
      <label className="cms-field">
        <span>Hero experience</span>
        <select value={heroMode} onChange={(event) => updateField("heroMode", event.target.value)}>
          <option value="slides">Animated image slideshow</option>
          <option value="video">One background video</option>
        </select>
      </label>

      {heroMode === "video" ? (
        <div className="cms-home-hero-video">
          <label className="cms-field">
            <span>Upload the homepage video</span>
            <span className="cms-primary-button cms-upload-button cms-field-upload">
              <ImagePlus size={14} />
              {busy ? "Uploading…" : "Choose MP4 or WebM video"}
              <input
                type="file"
                accept="video/mp4,video/webm"
                aria-label="Upload a homepage MP4 or WebM video"
                onChange={(event) =>
                  onUploadVideo(event, (url) => updateField("heroVideoUrl", url))
                }
                disabled={busy}
              />
            </span>
            <small className="cms-field-hint">
              MP4 or WebM · Up to 15 MB. The homepage video is muted and loops automatically.
            </small>
          </label>
          {uploadedVideos.length > 0 && (
            <label className="cms-field">
              <span>Or choose an uploaded video</span>
              <select
                value={videoUrl}
                onChange={(event) => updateField("heroVideoUrl", event.target.value)}
              >
                <option value="">Select a video</option>
                {uploadedVideos.map((video) => (
                  <option key={video.id} value={String(video.data["url"] ?? "")}>
                    {String(video.data["name"] ?? video.slug)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {safeVideoUrl ? (
            <video
              className="cms-home-hero-video-preview"
              src={safeVideoUrl}
              poster={getCmsImageUrl(videoPoster) ?? getDefaultHeroImage(0)}
              controls
              muted
              playsInline
              preload="metadata"
            />
          ) : (
            <p className="cms-home-hero-note">
              Upload a video to preview and select it for the homepage.
            </p>
          )}
          <label className="cms-field">
            <span>Poster image shown while the video loads</span>
            <select
              value={videoPoster}
              onChange={(event) => updateField("heroVideoPoster", event.target.value)}
            >
              <option value="">Use the recommended coffee image</option>
              {imageOptions.map((image) => (
                <option key={image.url} value={image.url}>
                  {image.name}
                </option>
              ))}
              {uploadedImages.map((image) => (
                <option key={image.id} value={String(image.data["url"] ?? "")}>
                  {String(image.data["name"] ?? image.slug)}
                </option>
              ))}
            </select>
            <span className="cms-primary-button cms-upload-button cms-field-upload">
              <ImagePlus size={14} />
              Upload poster image
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                aria-label="Upload a poster image for the homepage video"
                onChange={(event) => onUpload(event, (url) => updateField("heroVideoPoster", url))}
                disabled={busy}
              />
            </span>
          </label>
        </div>
      ) : (
        <div className="cms-home-hero-slides">
          {slides.map((slide, index) => {
            const imagePreview = getCmsImageUrl(slide.imageUrl) ?? getDefaultHeroImage(index);
            return (
              <article className="cms-home-hero-slide" key={`${index}-${slide.title}`}>
                <div className="cms-home-hero-slide-heading">
                  <strong>Slide {String(index + 1).padStart(2, "0")}</strong>
                  <button
                    type="button"
                    className="cms-danger-button"
                    onClick={() => removeSlide(index)}
                    disabled={busy || slides.length <= 1}
                  >
                    Remove slide
                  </button>
                </div>
                <div className="cms-home-hero-slide-fields">
                  <label className="cms-field">
                    <span>Eyebrow</span>
                    <input
                      value={slide.eyebrow}
                      maxLength={100}
                      onChange={(event) => updateSlide(index, "eyebrow", event.target.value)}
                    />
                  </label>
                  <label className="cms-field">
                    <span>Headline (use a new line to create a second line)</span>
                    <textarea
                      rows={2}
                      value={slide.title}
                      maxLength={160}
                      onChange={(event) => updateSlide(index, "title", event.target.value)}
                    />
                  </label>
                  <label className="cms-field">
                    <span>Supporting text</span>
                    <textarea
                      rows={3}
                      value={slide.copy}
                      maxLength={500}
                      onChange={(event) => updateSlide(index, "copy", event.target.value)}
                    />
                  </label>
                  <label className="cms-field">
                    <span>Image description for accessibility</span>
                    <input
                      value={slide.imageAlt}
                      maxLength={180}
                      onChange={(event) => updateSlide(index, "imageAlt", event.target.value)}
                    />
                  </label>
                  <label className="cms-field">
                    <span>Slide image</span>
                    <select
                      value={slide.imageUrl}
                      onChange={(event) => updateSlide(index, "imageUrl", event.target.value)}
                    >
                      <option value="">Use recommended image</option>
                      {imageOptions.map((image) => (
                        <option key={image.url} value={image.url}>
                          {image.name}
                        </option>
                      ))}
                      {uploadedImages.map((image) => (
                        <option key={image.id} value={String(image.data["url"] ?? "")}>
                          {String(image.data["name"] ?? image.slug)}
                        </option>
                      ))}
                    </select>
                    <span className="cms-primary-button cms-upload-button cms-field-upload">
                      <ImagePlus size={14} />
                      Upload slide image
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        aria-label={`Upload image for slide ${index + 1}`}
                        onChange={(event) =>
                          onUpload(event, (url) => updateSlide(index, "imageUrl", url))
                        }
                        disabled={busy}
                      />
                    </span>
                    <img
                      className="cms-image-field-preview"
                      src={imagePreview}
                      alt={`Preview for slide ${index + 1}`}
                    />
                  </label>
                </div>
              </article>
            );
          })}
          <button
            type="button"
            className="cms-secondary-button"
            onClick={addSlide}
            disabled={busy || slides.length >= 6}
          >
            Add another slide{slides.length >= 6 ? " · Maximum 6" : ""}
          </button>
          <p className="cms-home-hero-note">
            Slides share one consistent layout and change automatically. Visitors can also move
            between slides manually. Keep headlines and descriptions concise for mobile.
          </p>
        </div>
      )}
    </section>
  );
}

function formatFieldName(field: string) {
  return field.replace(/([A-Z])/g, " $1").replace(/^./, (character) => character.toUpperCase());
}

function MediaLibrary({
  records,
  builtInImages,
  busy,
  storage,
  onUpload,
  onDelete,
  onCopy,
}: {
  records: CmsRecord[];
  builtInImages: BuiltInImage[];
  busy: boolean;
  storage: "local" | "cloudflare";
  onUpload: (event: ChangeEvent<HTMLInputElement>) => void;
  onDelete: (record: CmsRecord) => void;
  onCopy: (url: string) => void;
}) {
  return (
    <section className="cms-panel cms-media-panel">
      <div className="cms-panel-heading">
        <div>
          <span className="cms-eyebrow">MEDIA LIBRARY</span>
          <h3>Brand & website media</h3>
          <p>
            {storage === "local"
              ? "Images and homepage videos stay on this computer. Upload images here; manage the hero video under Pages → Home."
              : "Images and homepage videos are stored in Cloudflare R2. Manage the hero video under Pages → Home."}
          </p>
        </div>
        <label className="cms-primary-button cms-upload-button">
          <ImagePlus size={16} />
          {busy ? "Uploading…" : "Choose image from computer"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={onUpload}
            disabled={busy}
          />
        </label>
      </div>
      {records.length || builtInImages.length ? (
        <div className="cms-media-grid">
          {builtInImages.map((image) => (
            <article className="cms-media-card" key={image.url}>
              <div className="cms-media-preview">
                <img
                  src={image.url}
                  alt={image.name}
                  className={image.name.includes("logo") ? "is-logo" : undefined}
                  loading="lazy"
                />
              </div>
              <div className="cms-media-meta">
                <span>
                  <strong>{image.name}</strong>
                  <small>Built-in website image</small>
                </span>
                <span className="cms-media-actions">
                  <button
                    type="button"
                    aria-label={`Copy ${image.name} URL`}
                    className="cms-icon-button"
                    onClick={() => onCopy(image.url)}
                  >
                    <Copy size={15} />
                  </button>
                </span>
              </div>
            </article>
          ))}
          {records.map((record) => {
            const src = typeof record.data["url"] === "string" ? record.data["url"] : "";
            const isVideo = String(record.data["contentType"] ?? "").startsWith("video/");
            return (
              <article className="cms-media-card" key={record.id}>
                <div className="cms-media-preview">
                  {src &&
                    (isVideo ? (
                      <video src={src} aria-label={String(record.data["name"] ?? "")} muted />
                    ) : (
                      <img src={src} alt={String(record.data["name"] ?? "")} loading="lazy" />
                    ))}
                </div>
                <div className="cms-media-meta">
                  <span>
                    <strong>{String(record.data["name"] ?? record.slug)}</strong>
                    <small>
                      {isVideo ? "Homepage video" : String(record.data["url"] ?? record.slug)}
                    </small>
                  </span>
                  <span className="cms-media-actions">
                    <button
                      type="button"
                      aria-label={`Copy ${isVideo ? "video" : "image"} URL`}
                      className="cms-icon-button"
                      onClick={() => void onCopy(src)}
                    >
                      <Copy size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${String(record.data["name"] ?? "media")}`}
                      className="cms-icon-button cms-delete-icon"
                      onClick={() => onDelete(record)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="cms-media-empty">
          <ImagePlus size={26} />
          <h3>Your media library is ready</h3>
          <p>
            {storage === "local"
              ? "Upload images here to use them across your local website preview."
              : "Upload an image to store it in your connected Cloudflare R2 bucket."}
          </p>
        </div>
      )}
    </section>
  );
}

function AiAssistant({
  records,
  aiConfigured,
  onError,
  onNotice,
  onApply,
}: {
  records: CmsRecord[];
  aiConfigured: boolean;
  onError: (message: string) => void;
  onNotice: (message: string) => void;
  onApply: (record: CmsRecord, field: string, value: string) => void;
}) {
  const [task, setTask] = useState<"improve" | "headline" | "product" | "article" | "seo">(
    "improve",
  );
  const [prompt, setPrompt] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [output, setOutput] = useState("");
  const [working, setWorking] = useState(false);
  const [targetId, setTargetId] = useState("");
  const [targetField, setTargetField] = useState("");
  const targets = records.filter((record) =>
    ["pages", "products", "articles"].includes(record.collection),
  );
  const selectedTarget = targets.find((record) => record.id === targetId);

  const generate = async (event: React.FormEvent) => {
    event.preventDefault();
    setWorking(true);
    onError("");
    onNotice("");
    try {
      const result = await generateCmsContent({ data: { task, prompt, sourceText } });
      setOutput(result.text);
    } catch (reason) {
      onError(reason instanceof Error ? reason.message : "Content generation failed.");
    } finally {
      setWorking(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(output);
      onNotice("Generated text copied to clipboard.");
    } catch {
      onError("Could not access the clipboard. Select and copy the generated text manually.");
    }
  };

  return (
    <div className="cms-ai-layout">
      <section className="cms-ai-intro">
        <span className="cms-ai-orb">
          <Sparkles size={22} />
        </span>
        <div>
          <span className="cms-eyebrow">IKAMBA EDITORIAL ASSISTANT</span>
          <h2>Thoughtful words, at origin.</h2>
          <p>
            Use Gemini to shape clear, brand-aligned writing. AI suggestions are drafts; review
            factual claims before publishing.
          </p>
        </div>
        <div className={`cms-ai-model ${aiConfigured ? "is-ready" : "is-unavailable"}`}>
          <i /> {aiConfigured ? "Gemini key configured · server-side" : "Gemini key required"}
        </div>
      </section>
      {!aiConfigured && (
        <aside className="cms-ai-connection" role="status">
          <strong>AI isn’t configured yet</strong>
          <span>
            For local preview, add your rotated key as <code>GEMINI_API_KEY</code> in the ignored{" "}
            <code>.env.local</code> file, then restart the preview. For production, set it as a
            Cloudflare Worker secret and redeploy. Never paste the key into the dashboard or commit
            it to source control.
          </span>
        </aside>
      )}
      <div className="cms-ai-columns">
        <form className="cms-panel cms-ai-form" onSubmit={generate}>
          <label className="cms-field">
            <span>What are you creating?</span>
            <select value={task} onChange={(event) => setTask(event.target.value as typeof task)}>
              <option value="improve">Improve existing copy</option>
              <option value="headline">Headline ideas</option>
              <option value="product">Product description</option>
              <option value="article">Article draft</option>
              <option value="seo">SEO title & description</option>
            </select>
          </label>
          <label className="cms-field">
            <span>Brief</span>
            <textarea
              rows={4}
              required
              maxLength={3000}
              placeholder="Tell Gemini about the audience, tone and key message…"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
            />
          </label>
          <label className="cms-field">
            <span>
              Source copy <small>(optional)</small>
            </span>
            <textarea
              rows={5}
              maxLength={5000}
              placeholder="Paste existing text or product details. Gemini will not invent facts."
              value={sourceText}
              onChange={(event) => setSourceText(event.target.value)}
            />
          </label>
          <button type="submit" className="cms-primary-button" disabled={working || !prompt.trim()}>
            {working ? <LoaderCircle size={16} className="cms-spinner" /> : <Sparkles size={16} />}
            {working ? "Generating…" : "Generate draft"}
          </button>
        </form>
        <section className="cms-panel cms-ai-result">
          <div className="cms-panel-heading">
            <div>
              <span className="cms-eyebrow">YOUR DRAFT</span>
              <h3>Review & use</h3>
            </div>
            {output && (
              <button
                type="button"
                className="cms-text-button"
                onClick={() => void copyToClipboard()}
              >
                Copy text
              </button>
            )}
          </div>
          {output ? (
            <>
              <div className="cms-ai-output" aria-live="polite">
                {output}
              </div>
              <div className="cms-ai-insert">
                <label className="cms-field">
                  <span>Apply to content</span>
                  <select
                    value={targetId}
                    onChange={(event) => {
                      setTargetId(event.target.value);
                      setTargetField("");
                    }}
                  >
                    <option value="">Choose a page or item</option>
                    {targets.map((record) => (
                      <option key={record.id} value={record.id}>
                        {titleOf(record)}
                      </option>
                    ))}
                  </select>
                </label>
                {selectedTarget && (
                  <>
                    <label className="cms-field">
                      <span>Content field</span>
                      <select
                        value={targetField}
                        onChange={(event) => setTargetField(event.target.value)}
                      >
                        <option value="">Choose a field</option>
                        {Object.entries(selectedTarget.data)
                          .filter(([, value]) => typeof value === "string")
                          .map(([field]) => (
                            <option value={field} key={field}>
                              {formatFieldName(field)}
                            </option>
                          ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      className="cms-primary-button"
                      disabled={!targetField}
                      onClick={() => onApply(selectedTarget, targetField, output)}
                    >
                      Insert as draft
                    </button>
                  </>
                )}
                <p>
                  AI suggestions are never published automatically. Review your copy before saving.
                </p>
              </div>
            </>
          ) : (
            <div className="cms-ai-placeholder">
              <Bot size={27} />
              <p>Your generated copy will appear here.</p>
              <small>Requires a server-side Gemini API key.</small>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
