import React from "react";
import { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { BlogCard } from "@/components/blogs/BlogCard";
import { getAllBlogsAction } from "@/app/actions/blog-actions";
import styles from "./blogs.module.css";
import siteConfig from "@/data/site-config.json";

// Always SSR — never pre-render at build time, data is always fresh from the API
export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Travel Guides & Tips",
  description:
    "Travel guides from Keshari Travels: permits, routes, best time to visit and things to do in Kedarnath, Rohtang Pass, Kathmandu and more.",
  path: "/blogs",
});

export default async function BlogsPage() {
  const hero = siteConfig.pages.blogs.hero;
  const heroImg = hero.img || {
    sm: hero.bg_image,
    md: hero.bg_image,
    lg: hero.bg_image,
  };

  // Fetch only published blogs directly from the API (DB-level filter)
  const blogs = await getAllBlogsAction({ status: "published", limit: 100, sortBy: "publishedAt", sortOrder: "desc" });

  const resolveImage = (image: string, imageUrl?: string) => {
    if (imageUrl) return imageUrl;
    if (/^[a-f\d]{24}$/i.test(image || "")) return `/api/media/${image}/url`;
    return image || "/images/placeholder.jpg";
  };

  return (
    <div className={styles.page}>
      <div
        className={styles.hero}
        style={{
          "--hero-image-sm": `url('${heroImg.sm}')`,
          "--hero-image-md": `url('${heroImg.md}')`,
          "--hero-image-lg": `url('${heroImg.lg}')`,
        } as React.CSSProperties}
      >
        <Container>
          <div className={styles.heroInner}>
            <div className={styles.heroText}>
              <span className={styles.heroBadge}>
                {siteConfig.pages.blogs.hero.badge}
              </span>
              <h1 className={styles.heroTitle}>
                {siteConfig.pages.blogs.hero.title}
              </h1>
              <p className={styles.heroSubtitle}>
                {siteConfig.pages.blogs.hero.subtitle}
              </p>
            </div>
          </div>
        </Container>
      </div>

      <Container>
        <div className={styles.grid}>
          {blogs.map((blog) => (
            <BlogCard
              key={blog.id}
              slug={blog.slug}
              title={blog.title}
              excerpt={blog.excerpt}
              category={blog.category}
              image={resolveImage(blog.image, blog.imageUrl)}
              date={new Date(blog.publishedAt || blog.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
                timeZone: "Asia/Kolkata",
              })}
            />
          ))}
        </div>
      </Container>
    </div>
  );
}
