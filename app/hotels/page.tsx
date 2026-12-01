import React from "react";
import { Container } from "@/components/ui/Container";
import { getActiveHotels } from "@/app/actions/hotel-actions";
import styles from "./hotels.module.css";
import { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { HotelList } from "@/components/hotels/HotelList";
import siteConfig from "@/data/site-config.json";

export const metadata: Metadata = buildMetadata({
  title: "Hotels & Resorts in Uttarakhand",
  description:
    "Book hand-picked hotels and resorts in Bhimtal, Nainital, Jim Corbett and Guptkashi through Keshari Travels, with direct WhatsApp booking support.",
  path: "/hotels",
});

export const dynamic = "force-dynamic"; // Always SSR — never pre-render at build time

interface PageProps {
  searchParams?: Promise<{ unavailable?: string }>;
}

export default async function HotelsPage({ searchParams }: PageProps) {
  const hero = siteConfig.pages.hotels.hero;
  const heroImg = hero.img || {
    sm: hero.bg_image,
    md: hero.bg_image,
    lg: hero.bg_image,
  };

  const hotels = await getActiveHotels();
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const showUnavailableMessage = resolvedSearchParams?.unavailable === "1";

  return (
    <div className={styles.page}>
      <section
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
                {siteConfig.pages.hotels.hero.badge}
              </span>
              <h1 className={styles.heroTitle}>
                {siteConfig.pages.hotels.hero.title}
              </h1>
              <p className={styles.heroSubtitle}>
                {siteConfig.pages.hotels.hero.subtitle}
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Container>
        {showUnavailableMessage && (
          <div className={styles.noticeBox} role="status" aria-live="polite">
            This hotel is currently unavailable or removed by admin. Please explore other active hotels.
          </div>
        )}

        <div className={styles.listSection}>
          <HotelList initialHotels={hotels} />
        </div>
      </Container>
    </div>
  );
}
