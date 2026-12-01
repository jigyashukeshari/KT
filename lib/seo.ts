import type { Metadata } from "next";
import siteConfig from "@/data/site-config.json";

export const SITE_NAME = siteConfig.website.name;
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || siteConfig.seo.siteUrl
).replace(/\/$/, "");

/** Hosts that may be indexed. Everything else (test., vercel.app, localhost) gets noindex. */
export const PRODUCTION_HOSTS = ["kesharitravels.com", "www.kesharitravels.com"];

export const DEFAULT_OG_IMAGE = "/opengraph-image";
export const TWITTER_HANDLE = "@KeshariTra3356";

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 160;
const BRAND_SUFFIX = ` | ${SITE_NAME}`;

export function isProductionHost(host: string | null | undefined): boolean {
  return PRODUCTION_HOSTS.includes((host || "").split(":")[0].toLowerCase());
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

const ENTITIES: Record<string, string> = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&ndash;": "–",
  "&mdash;": "—",
  "&rsquo;": "’",
  "&lsquo;": "‘",
};

/** Turns rich-text HTML (including entity-escaped HTML) into plain text. */
export function stripHtml(html: string | null | undefined): string {
  if (!html) return "";
  const decode = (s: string) =>
    s.replace(/&[a-z#0-9]+;/gi, (e) => ENTITIES[e.toLowerCase()] ?? " ");
  const noTags = (s: string) => s.replace(/<[^>]*>/g, " ");
  return noTags(decode(noTags(html))).replace(/\s+/g, " ").trim();
}

/** Cuts text to `max` chars at a separator or word boundary. */
function clamp(text: string, max: number, ellipsis: boolean): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max - (ellipsis ? 1 : 0));
  // Prefer cutting at a title separator so keyword-list titles end cleanly
  const sep = Math.max(slice.lastIndexOf(" | "), slice.lastIndexOf(" – "), slice.lastIndexOf(" - "), slice.lastIndexOf(","));
  const cut = !ellipsis && sep > max * 0.5 ? sep : slice.lastIndexOf(" ");
  const result = slice.slice(0, cut > 0 ? cut : slice.length).replace(/[\s,|:;–-]+$/, "");
  return ellipsis ? `${result}…` : result;
}

export function clampDescription(text: string | null | undefined, fallback = ""): string {
  const plain = stripHtml(text) || stripHtml(fallback);
  return clamp(plain, DESCRIPTION_MAX, true);
}

/**
 * Returns a title for the root template ("%s | Keshari Travels").
 * Titles that already name the brand, or that would run past 60 chars with the
 * suffix, are returned as absolute so the brand is never doubled or truncated.
 */
export function pageTitle(text: string): Metadata["title"] {
  const clean = stripHtml(text);
  if (/keshari/i.test(clean)) return { absolute: clamp(clean, TITLE_MAX, false) };
  if (clean.length + BRAND_SUFFIX.length > TITLE_MAX) {
    return { absolute: clamp(clean, TITLE_MAX, false) };
  }
  return clean;
}

function titleText(title: Metadata["title"]): string {
  if (!title) return SITE_NAME;
  if (typeof title === "string") return `${title}${BRAND_SUFFIX}`;
  if ("absolute" in title && title.absolute) return title.absolute;
  return SITE_NAME;
}

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  type?: "website" | "article";
  keywords?: string[];
  publishedTime?: string;
  modifiedTime?: string;
}

/** Title, description, canonical, Open Graph and Twitter tags for one page. */
export function buildMetadata(input: PageMetadataInput): Metadata {
  const title = pageTitle(input.title);
  const fullTitle = titleText(title);
  const description = clampDescription(input.description);
  const image = absoluteUrl(input.image || DEFAULT_OG_IMAGE);

  return {
    title,
    description,
    keywords: input.keywords?.length ? input.keywords : undefined,
    alternates: { canonical: input.path },
    openGraph: {
      title: fullTitle,
      description,
      url: input.path,
      siteName: SITE_NAME,
      locale: "en_IN",
      type: input.type ?? "website",
      images: [{ url: image }],
      ...(input.type === "article"
        ? { publishedTime: input.publishedTime, modifiedTime: input.modifiedTime }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      site: TWITTER_HANDLE,
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

export function parseKeywords(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).map((k) => k.trim()).filter(Boolean);
  if (typeof value === "string") return value.split(",").map((k) => k.trim()).filter(Boolean);
  return [];
}

/** Resolves a media value (URL, media ID or populated object) to a URL. */
export function resolveMediaUrl(media: unknown): string | null {
  if (!media) return null;
  if (typeof media === "string") {
    const value = media.trim();
    if (!value) return null;
    if (/^https?:\/\//i.test(value) || value.startsWith("/")) return value;
    return `/api/media/${value}/url`;
  }
  if (typeof media === "object") {
    const m = media as { secureUrl?: string; url?: string; _id?: string; id?: string };
    if (m.secureUrl) return m.secureUrl;
    if (m.url) return m.url;
    if (m._id || m.id) return `/api/media/${m._id || m.id}/url`;
  }
  return null;
}

/**
 * Some posts were written with bold paragraphs instead of headings. For posts
 * with no <h2> at all, turn paragraphs that are entirely bold into headings:
 * numbered ones ("1. Tourism Permit") become <h3>, the rest <h2>. A bold line
 * that repeats the post title is dropped, since the page H1 already shows it.
 */
export function promoteBoldHeadings(html: string, title: string): string {
  if (!html || /<h2[\s>]/i.test(html)) return html;
  const norm = (s: string) => stripHtml(s).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const titleNorm = norm(title);

  return html.replace(
    /<p[^>]*>\s*<(strong|b)>([^<]{2,160})<\/\1>\s*(?:&nbsp;|<br\s*\/?>|\s)*<\/p>/gi,
    (_match, _tag, text: string) => {
      const plain = stripHtml(text);
      if (norm(plain) === titleNorm) return "";
      const level = /^\d+[.)]\s/.test(plain) ? "h3" : "h2";
      return `<${level} id="${slugify(plain)}">${text.trim()}</${level}>`;
    },
  );
}

// ---------- Nepal hub page ----------

export const NEPAL_HUB_PATH = "/nepal-tour-packages";
export const NEPAL_PATTERN = /nepal|kathmandu|pokhara|chitwan|lumbini|nagarkot|muktinath|janakpur|bhaktapur/i;

/** True when any of the given strings mention a Nepal destination. */
export function isAboutNepal(...values: (string | null | undefined)[]): boolean {
  return values.some((v) => v && NEPAL_PATTERN.test(v));
}

// ---------- Hotels: readable URLs that still carry the database ID ----------

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** e.g. /hotels/the-himalayan-monk-hotel-69a6c298e6ec954a09449a6d */
export function hotelPath(hotel: { id?: string; _id?: string; name?: string }): string {
  const id = String(hotel.id || hotel._id || "");
  const slug = slugify(hotel.name || "");
  return `/hotels/${slug ? `${slug}-${id}` : id}`;
}

/** Extracts the trailing MongoDB ID from a hotel URL segment. */
export function hotelIdFromParam(param: string): string {
  const match = param.match(/([a-f\d]{24})$/i);
  return match ? match[1] : param;
}

// ---------- JSON-LD ----------

const ORG_ID = `${SITE_URL}/#organization`;

function postalAddress(a: { street: string; city: string; state: string; pincode: string }) {
  return {
    "@type": "PostalAddress",
    streetAddress: a.street.replace(/,\s*$/, ""),
    addressLocality: a.city,
    addressRegion: a.state,
    postalCode: a.pincode,
    addressCountry: "IN",
  };
}

export function organizationJsonLd() {
  const { contact, social, website } = siteConfig;
  const phone = contact.phone.replace(/\s+/g, "");
  const openingHours = [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "19:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:00", closes: "17:00" },
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TravelAgency",
        "@id": ORG_ID,
        name: SITE_NAME,
        url: SITE_URL,
        logo: absoluteUrl(website.logo),
        image: absoluteUrl(DEFAULT_OG_IMAGE),
        description: website.description,
        foundingDate: website.foundedYear,
        email: contact.email,
        telephone: phone,
        address: postalAddress(contact.address),
        openingHoursSpecification: openingHours,
        areaServed: ["India", "Nepal"],
        sameAs: Object.values(social),
        contactPoint: [
          { "@type": "ContactPoint", telephone: phone, contactType: "customer service", areaServed: "IN", availableLanguage: ["English", "Hindi"] },
          { "@type": "ContactPoint", telephone: contact.phone2.replace(/\s+/g, ""), contactType: "sales", areaServed: "IN" },
        ],
      },
      {
        "@type": "TravelAgency",
        "@id": `${SITE_URL}/#raxaul-office`,
        name: `${SITE_NAME} – Raxaul`,
        url: SITE_URL,
        telephone: contact.phone2.replace(/\s+/g, ""),
        address: postalAddress(contact.address2),
        parentOrganization: { "@id": ORG_ID },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        publisher: { "@id": ORG_ID },
        inLanguage: "en-IN",
      },
    ],
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export const organizationRef = { "@id": ORG_ID };
