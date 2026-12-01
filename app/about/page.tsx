import React from "react";
import Image from "next/image";
import { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { EnquiryForm } from "@/components/contact/EnquiryForm";
import styles from "./about.module.css";
import { MapPin, Phone, Mail } from "lucide-react";
import siteConfig from "@/data/site-config.json";

export const metadata: Metadata = buildMetadata({
  title: "About Us",
  description:
    "Meet Keshari Travels, a Gurugram and Raxaul based travel agency founded by Chandan Keshari, planning tours across India and Nepal since 2024.",
  path: "/about",
});

export default function AboutPage() {
  const hero = siteConfig.pages.about.hero;
  const heroImg = hero.img || {
    sm: hero.bg_image,
    md: hero.bg_image,
    lg: hero.bg_image,
  };

  return (
    <div className={styles.page}>
      <header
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
                {siteConfig.pages.about.hero.badge}
              </span>
              <h1 className={styles.heroTitle}>
                {siteConfig.pages.about.hero.title}
              </h1>
              <p className={styles.heroSubtitle}>
                {siteConfig.pages.about.hero.subtitle}
              </p>
            </div>
          </div>
        </Container>
      </header>

      {/* Vision & Mission */}
      <section className={styles.section}>
        <Container>
          <div className={styles.visionGrid}>
            <div className={styles.visionImage}>
              <Image
                src="https://res.cloudinary.com/dz07kiunk/image/upload/c_fill,g_auto,w_1100,h_800,q_auto,f_auto/v1782871741/keshari-travels/media/file_gptxwe.jpg"
                alt="Annapurna range above Phewa Lake, Pokhara"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                unoptimized
              />
            </div>
            <div className={styles.visionText}>
              <h3>Our Vision</h3>
              <p>
                {siteConfig.about.vision}
              </p>
              <h3>Our Mission</h3>
              <p
                dangerouslySetInnerHTML={{ __html: siteConfig.about.mission }}
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Founder Section */}
      <section className={`${styles.section} ${styles.founder}`}>
        <Container>
          <h2 className={styles.sectionTitle}>Meet the Visionary Behind Keshari Travels</h2>
          <div className={styles.founderContent}>
            <div className={styles.founderImage}>
              <Image
                src={siteConfig.about.founder.image}
                alt="Founder"
                fill
                sizes="(max-width: 768px) 56vw, 250px"
                className="object-cover"
                unoptimized
              />
            </div>
            <div className={styles.founderText}>
              <h3 className={styles.founderName}>{siteConfig.about.founder.name}</h3>
              <span className={styles.founderRole}>{siteConfig.about.founder.role}</span>
              <p
                dangerouslySetInnerHTML={{ __html: siteConfig.about.founder.description }}
              />
            </div>
          </div>
        </Container>
      </section>

      {/* <section className={`${styles.section} ${styles.founder}`}>
        <Container>
          <div className={styles.founderContent}>
            <div className={styles.founderImage}>
              <Image
                src={siteConfig.about.cofounder.image}
                alt="coFounder"
                fill
                className="object-cover"
                unoptimized
              />
            </div>
            <div className={styles.founderText}>
              <h3 className={styles.founderName}>{siteConfig.about.cofounder.name}</h3>
              <span className={styles.founderRole}>{siteConfig.about.cofounder.role}</span>
              <p
                dangerouslySetInnerHTML={{ __html: siteConfig.about.cofounder.description }}
              />
            </div>
          </div>
        </Container>
      </section> */}

      {/* Contact & Enquiry */}
      <section id="contact" className={styles.section}>
        <Container>
          <h2 className={styles.sectionTitle}>Get In Touch</h2>
          <div className={styles.contactGrid}>
            <div className={styles.contactInfo}>
              <div className={styles.contactBox}>
                <h3 className={styles.contactLabel}>Our Offices</h3>
                <div className="flex items-start gap-3 text-gray-600 mb-2">
                  <MapPin
                    size={20}
                    className="shrink-0 text-(--accent-primary)"
                  />
                  <p>
                    <strong>Gurugram:</strong> {siteConfig.contact.address.street.replace(/,+\s*$/, "")}, {siteConfig.contact.address.city}, {siteConfig.contact.address.state} {siteConfig.contact.address.pincode}
                  </p>
                </div>
                <div className="flex items-start gap-3 text-gray-600 mb-2">
                  <MapPin
                    size={20}
                    className="shrink-0 text-(--accent-primary)"
                  />
                  <p>
                    <strong>Raxaul (India–Nepal border):</strong> {siteConfig.contact.address2.street}, {siteConfig.contact.address2.state} {siteConfig.contact.address2.pincode}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-gray-600 mb-2">
                  <Phone
                    size={20}
                    className="shrink-0 text-(--accent-primary)"
                  />
                  <p>{siteConfig.contact.phone}</p>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <Mail
                    size={20}
                    className="shrink-0 text-(--accent-primary)"
                  />
                  <p>{siteConfig.contact.email}</p>
                </div>
              </div>

              {/* Map Embed (Placeholder) */}
              <div className="h-64 bg-gray-200 rounded-xl overflow-hidden relative">
                <iframe
                  src="https://maps.google.com/maps?q=28.474534801250755,77.03719760536332&z=15&output=embed"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  className="grayscale opacity-80 hover:opacity-100 transition-opacity"
                ></iframe>
              </div>
            </div>

            <div className="w-full">
              <EnquiryForm />
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
