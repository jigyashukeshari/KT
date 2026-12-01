import React from "react";
import { Container } from "@/components/ui/Container";
// import { PackageCard } from "@/components/packages/PackageCard";
import { PackageCategorySection } from "@/components/packages/PackageCategorySection";
import { getAllPackages } from "@/app/actions/package-actions";
import styles from "./packages.module.css";
import siteConfig from "@/data/site-config.json";
import type { Package } from "@/types/package";
// Import metadata if needed, but page.tsx handles it via export metadata usually in Next.js layout or page
import { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Tour Packages",
  description:
    "Browse Keshari Travels tour packages: Nepal, Char Dham Yatra, Kashmir, Manali, Kasol treks, Jim Corbett safaris and honeymoon trips, with day-wise itineraries.",
  path: "/packages",
});

export const dynamic = "force-dynamic"; // Always SSR — never pre-render at build time

export default async function PackagesPage() {
  const hero = siteConfig.pages.packages.hero;
  const heroImg = hero.img || {
    sm: hero.bg_image,
    md: hero.bg_image,
    lg: hero.bg_image,
  };

  // Serialize Mongoose documents into plain objects before any filtering
  // so they can cross the Server → Client Component boundary without errors.
  const allPackages: Package[] = JSON.parse(JSON.stringify(await getAllPackages()));

  // Filter only published packages
  const publishedPackages = allPackages.filter((p) => p.status === "published");

  // Featured section data
  const featuredPackages = publishedPackages.filter((p) => p.isFeatured);

  // Get unique categories from all published packages
  const allCategories = new Set<string>();
  publishedPackages.forEach((pkg) => {
    pkg.categories?.forEach((cat: string) => allCategories.add(cat));
  });
  const categoriesList = Array.from(allCategories).sort();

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
                {siteConfig.pages.packages.hero.badge}
              </span>
              <h1 className={styles.heroTitle}>
                {siteConfig.pages.packages.hero.title}
              </h1>
              <p className={styles.heroSubtitle}>
                {siteConfig.pages.packages.hero.subtitle}
              </p>
            </div>
          </div>
        </Container>
      </div>

      <Container>
        <div className={styles.sectionsWrap}>
          {/* Featured Packages Section */}
          {featuredPackages.length > 0 && (
            <PackageCategorySection
              key="featured"
              id="featured"
              category="Featured"
              packages={featuredPackages}
            />
          )}

          {/* All Packages by Category (including featured ones) */}
          {categoriesList.map((category) => {
            const categoryPackages = publishedPackages.filter((p) =>
              p.categories?.includes(category),
            );
            if (categoryPackages.length === 0) return null;

            return (
              <PackageCategorySection
                key={category}
                id={category}
                category={category}
                packages={categoryPackages}
              />
            );
          })}

          {/* Fallback if no packages exist */}
          {publishedPackages.length === 0 && (
            <div className={styles.emptyState}>
              <p className={styles.emptyTitle}>No packages available right now</p>
              <p className={styles.emptySubtitle}>
                No packages available at the moment. Please check back soon!
              </p>
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
