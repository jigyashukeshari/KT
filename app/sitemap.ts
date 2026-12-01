import type { MetadataRoute } from "next";
import { getAllPackages } from "@/app/actions/package-actions";
import { getAllBlogsAction } from "@/app/actions/blog-actions";
import { getActiveHotels } from "@/app/actions/hotel-actions";
import { getJobs } from "@/lib/services/career-service";
import { absoluteUrl, hotelPath, NEPAL_HUB_PATH } from "@/lib/seo";
import type { Hotel } from "@/types/hotel";

// Rebuilt at most hourly so new packages and posts appear without a redeploy
export const revalidate = 3600;

const date = (value?: string) => (value ? new Date(value) : undefined);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [packages, blogs, hotels, jobs] = await Promise.all([
    getAllPackages({ status: "published", limit: 1000 }),
    getAllBlogsAction({ status: "published", limit: 1000 }),
    getActiveHotels() as Promise<Hotel[]>,
    getJobs({ status: "active" }).catch(() => []),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/packages"), changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl(NEPAL_HUB_PATH), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/hotels"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/blogs"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/career"), changeFrequency: "weekly", priority: 0.4 },
    { url: absoluteUrl("/privacy"), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/terms"), changeFrequency: "yearly", priority: 0.2 },
    { url: absoluteUrl("/cancellation"), changeFrequency: "yearly", priority: 0.2 },
  ];

  return [
    ...staticPages,
    ...packages.map((p) => ({
      url: absoluteUrl(`/packages/${p.slug}`),
      lastModified: date(p.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...hotels.map((h) => ({
      url: absoluteUrl(hotelPath(h)),
      lastModified: date(h.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...blogs.map((b) => ({
      url: absoluteUrl(`/blogs/${b.slug}`),
      lastModified: date(b.updatedAt || b.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...jobs.map((j) => ({
      url: absoluteUrl(`/career/${j.id}`),
      lastModified: date(j.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.3,
    })),
  ];
}
