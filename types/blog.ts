export type BlogStatus = "draft" | "published";

export interface Blog {
  _id?: string;
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string; // HTML content

  // SEO
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string; // Comma separated
  customScripts?: string; // Pixel/Analytics

  image: string; // Cover image media ID
  imageUrl?: string; // resolved URL from media
  imageData?: {
    _id: string;
    secureUrl: string;
  };
  category: string;
  tags?: string[];
  segment?: string; // Optional segment/subtitle
  readingTime?: string; // e.g. "5 min read"
  author: string;
  createdBy?: string;
  updatedBy?: string;
  status: BlogStatus;
  viewCount?: number;
  commentsCount?: number;
  publishedAt: string; // ISO Date
  createdAt: string;
  updatedAt: string;
}
