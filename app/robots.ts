import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { SITE_URL, isProductionHost } from "@/lib/seo";

// Search and AI assistant crawlers we want to see the site, so it can be cited in answers.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Google-Extended",
  "Applebot-Extended",
];

const PRIVATE_PATHS = ["/admin", "/login", "/api/"];

export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get("host");

  // test.kesharitravels.com, *.vercel.app previews and localhost must never be indexed
  if (!isProductionHost(host)) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: [
      // Images served through the media API must stay crawlable for image search
      { userAgent: "*", allow: ["/", "/api/media/"], disallow: PRIVATE_PATHS },
      { userAgent: AI_CRAWLERS, allow: ["/", "/api/media/"], disallow: PRIVATE_PATHS },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
