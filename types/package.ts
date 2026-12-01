export type PackageStatus = "draft" | "published" | "archived";

export interface ItineraryDay {
  day: number;
  title: string;
  description: string; // Rich text or multiline
  image?: string;
}

export interface Package {
  id: string;
  _id: string;
  slug: string;
  title: string;

  // Media
  // Primary media: prefer `coverImage` (media id). Keep `image` for backward compatibility.
  coverImage: string; // Media ID for main cover image
  image?: string; // optional alias (media id or url)
  gallery?: string[]; // Array of Media IDs
  coverImageUrl?: string; // resolved URL from populated media
  galleryUrls?: string[]; // resolved gallery URLs from populated media
  video?: string; // YouTube URL or Media ID
  pdfBrochure?: string; // Media ID for PDF file
  pdfUpload?: string; // optional alias used in some forms

  // SEO
  metaTitle?: string;
  metaDescription?: string;
  // metaKeywords can be stored as array server-side, but admin form may use comma-separated string
  metaKeywords?: string[] | string;
  customScripts?: string;

  // Basic Info
  destination?: string;
  duration: string; // e.g., "5 Days / 4 Nights"
  days?: number;
  nights?: number;
  price: number;
  originalPrice?: number;
  currency?: string;

  // Content
  overview: string; // Rich text
  highlights: string[];
  inclusions?: string[];
  exclusions?: string[];

  // Itinerary
  itinerary: ItineraryDay[];

  // Meta / Linking
  categories: string[]; // "International", "Weekend", "Custom Label" etc.
  tags?: string[];
  isFeatured?: boolean;
  isPopular?: boolean;
  isBestSeller?: boolean;
  status: PackageStatus;

  // Timestamps
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}
