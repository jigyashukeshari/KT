import React from "react";
import { getJobs } from "@/lib/services/career-service";
import { Container } from "@/components/ui/Container";
import JobSearch from "@/components/career/JobSearch";
import styles from "./career.module.css";
import siteConfig from "@/data/site-config.json";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Careers",
  description:
    "Open jobs at Keshari Travels in Gurugram and Raxaul. Join our sales and travel operations team and help travellers plan trips across India and Nepal.",
  path: "/career",
});


export const revalidate = 0;

export default async function CareerPage() {
  const hero = siteConfig.pages.career.hero;
  const heroImg = hero.img || {
    sm: hero.bg_image,
    md: hero.bg_image,
    lg: hero.bg_image,
  };

  const jobs = await getJobs();
  const activeJobs = jobs.filter((job) => job.status === "active");

  return (
    <div className={styles.pageContainer}>
      {/* Hero Section */}
      <div
        className={styles.heroSection}
        style={{
          "--hero-image-sm": `url('${heroImg.sm}')`,
          "--hero-image-md": `url('${heroImg.md}')`,
          "--hero-image-lg": `url('${heroImg.lg}')`,
        } as React.CSSProperties}
      >
        <div className={styles.heroInner}>
          <div className={styles.heroText}>
            <span className={styles.badge}>
              {siteConfig.pages.career.hero.badge}
            </span>
            <h1 className={styles.heroTitle}>
              {siteConfig.pages.career.hero.title}
            </h1>
            <p className={styles.heroDescription}>
              {siteConfig.pages.career.hero.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Search & List */}
      <div style={{ marginTop: "50px" }}>
        <JobSearch jobs={activeJobs} />
      </div>

      {/* Culture / Benefits Section Tie-in */}
      <Container className={styles.cultureSection}>
        <div className={styles.cultureCard}>
          <div className="relative z-10">
            <h2 className={styles.cultureTitle}>Why Work With Us?</h2>
            <p className={styles.cultureDesc}>
              We offer competitive compensation, remote-friendly policies, and
              the chance to help thousands of travellers plan trips across India and Nepal.
            </p>
            <div className={styles.benefitsGrid}>
              <div className={styles.benefitItem}>
                <h3 className={styles.benefitTitle}>Real Impact</h3>
                <p className={styles.benefitText}>
                  Help families and pilgrims plan trips across India and Nepal.
                </p>
              </div>
              <div className={styles.benefitItem}>
                <h3 className={styles.benefitTitle}>Growth Focus</h3>
                <p className={styles.benefitText}>
                  Dedicated budget for learning, conferences, and
                  certifications.
                </p>
              </div>
              <div className={styles.benefitItem}>
                <h3 className={styles.benefitTitle}>Health & Wellness</h3>
                <p className={styles.benefitText}>
                  Comprehensive health coverage and wellness programs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
