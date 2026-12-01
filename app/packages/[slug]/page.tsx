import React from "react";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";

// Always SSR — never pre-render at build time, data is always fresh from the API
export const dynamic = "force-dynamic";
import { Itinerary } from "@/components/packages/Itinerary";
import { getAllPackages, getPackageBySlugAction } from "@/app/actions/package-actions";
import styles from "./detail.module.css";
import { Check, CheckCircle, MessageCircle, Phone, ShieldCheck, XCircle } from "lucide-react";
import Link from "next/link";
import { DownloadItineraryButton } from "@/components/packages/DownloadItineraryButton";
import type { Metadata } from "next";
import type { Package as PackageType } from "@/types/package";
import { JsonLd } from "@/components/seo/JsonLd";
import { formatINR } from "@/lib/utils";
import { GalleryMosaic } from "@/components/packages/GalleryMosaic";
import { PackageCard } from "@/components/packages/PackageCard";
import { packageFaqs, tripFacts } from "@/lib/package-display";
import siteConfig from "@/data/site-config.json";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  buildMetadata,
  clampDescription,
  isAboutNepal,
  NEPAL_HUB_PATH,
  organizationRef,
  parseKeywords,
  resolveMediaUrl,
  stripHtml,
} from "@/lib/seo";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const pkg = await getPackageBySlugAction(resolvedParams.slug);
  if (!pkg) return { title: "Package Not Found" };

  const fallbackTitle = `${pkg.title} Tour Package${pkg.duration ? ` (${pkg.duration})` : ""}`;
  return buildMetadata({
    title: pkg.metaTitle || fallbackTitle,
    description:
      pkg.metaDescription ||
      stripHtml(pkg.overview) ||
      `Explore ${pkg.title} with Keshari Travels.`,
    path: `/packages/${pkg.slug}`,
    image: pkg.coverImageUrl || resolveMediaUrl(pkg.coverImage || pkg.image),
    keywords: parseKeywords(pkg.metaKeywords),
  });
}

function tripJsonLd(pkg: PackageType, image: string | null) {
  const url = absoluteUrl(`/packages/${pkg.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: pkg.title,
    description: clampDescription(pkg.metaDescription || pkg.overview),
    url,
    ...(image ? { image: absoluteUrl(image) } : {}),
    touristType: pkg.categories,
    provider: organizationRef,
    itinerary: pkg.itinerary?.length
      ? {
          "@type": "ItemList",
          numberOfItems: pkg.itinerary.length,
          itemListElement: pkg.itinerary.map((day, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: `Day ${day.day}: ${day.title}`,
            description: clampDescription(day.description),
          })),
        }
      : undefined,
    ...(pkg.price
      ? {
          offers: {
            "@type": "Offer",
            price: pkg.price,
            priceCurrency: pkg.currency || "INR",
            availability: "https://schema.org/InStock",
            url,
            seller: organizationRef,
          },
        }
      : {}),
  };
}

export default async function PackageDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  const pkg = await getPackageBySlugAction(resolvedParams.slug);

  if (!pkg) {
    notFound();
  }

  const resolveMediaSrc = (media: unknown): string => resolveMediaUrl(media) || "/images/placeholder.jpg";

  const inclusions = pkg.inclusions ?? [];
  const exclusions = pkg.exclusions ?? [];
  const coverSrc = pkg.coverImageUrl || resolveMediaSrc(pkg.coverImage || pkg.image);
  const gallery = (pkg.galleryUrls?.length ? pkg.galleryUrls : (pkg.gallery ?? []).map(resolveMediaSrc)).filter(
    (src, i, all) => src && all.indexOf(src) === i,
  );
  const facts = tripFacts(pkg);
  const faqs = packageFaqs(pkg);
  const phone = siteConfig.contact.phone;
  const opensAt = siteConfig.contact.businessHours.weekdays.split(/\s*-\s*/)[0];
  const whatsappHref = `https://wa.me/918083721771?text=${encodeURIComponent(
    `Hi, I am interested in booking the package: ${pkg.title}`,
  )}`;

  // Up to three other trips that share a category with this one
  const allPackages = await getAllPackages({ status: "published" });
  const similar = allPackages
    .filter((p) => p.slug !== pkg.slug && p.categories?.some((c) => pkg.categories?.includes(c)))
    .slice(0, 3);

  return (
    <div className={styles.page}>
      <JsonLd data={tripJsonLd(pkg, pkg.coverImageUrl || resolveMediaUrl(pkg.coverImage || pkg.image))} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Packages", path: "/packages" },
          { name: pkg.title, path: `/packages/${pkg.slug}` },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />
      {/* Custom Scripts / Pixels */}
      {pkg.customScripts && <div dangerouslySetInnerHTML={{ __html: pkg.customScripts }} />}

      <section
        className={styles.hero}
        style={{
          backgroundImage: `linear-gradient(rgba(12,47,57,0.55), rgba(12,47,57,0.78)), url('${coverSrc}')`,
        }}
      >
        <Container>
          <div className={styles.heroInner}>
            <div className={styles.heroText}>
              <nav className={styles.crumbs} aria-label="Breadcrumb">
                <Link href="/packages">Packages</Link>
                <span aria-hidden="true">/</span>
                <span>{pkg.categories?.[0] ? `${pkg.categories[0]} trips` : "Tour"}</span>
              </nav>
              <h1 className={styles.heroTitle}>{pkg.title}</h1>
              <p className={styles.heroSubtitle}>
                {[pkg.duration, pkg.price ? `from ${formatINR(pkg.price)} per person` : ""].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
        </Container>
      </section>

      {facts.length > 0 && (
        <Container>
          <dl className={styles.facts} aria-label="Trip at a glance">
            {facts.map((f) => (
              <div key={f.label} className={styles.fact}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      )}

      <Container>
        <div className={styles.contentWrapper}>
          <div className={styles.main}>
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Trip overview</h2>
              <div className={styles.overviewText} dangerouslySetInnerHTML={{ __html: pkg.overview }} />
            </section>

            {pkg.highlights?.length > 0 && (
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Highlights</h2>
                <ul className={styles.highlightList}>
                  {pkg.highlights.map((highlight: string, idx: number) => (
                    <li key={idx}>
                      <Check size={16} aria-hidden="true" />
                      <span>{highlight.replace(/\.$/, "")}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {gallery.length > 0 && (
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Photos</h2>
                <GalleryMosaic images={gallery} title={pkg.title} />
              </section>
            )}

            {(inclusions.length > 0 || exclusions.length > 0) && (
              <section className={styles.section} id="inclusions">
                <h2 className={styles.sectionTitle}>What&apos;s included</h2>
                <div className={styles.infoColumns}>
                  {inclusions.length > 0 && (
                    <div className={styles.infoCard}>
                      <h3 className={styles.infoCardTitle}>Included</h3>
                      <ul className={styles.infoList}>
                        {inclusions.map((item: string, idx: number) => (
                          <li key={`inc-${idx}`} className={styles.infoItem}>
                            <CheckCircle size={18} className={styles.includeIcon} aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {exclusions.length > 0 && (
                    <div className={styles.infoCard}>
                      <h3 className={styles.infoCardTitle}>Not included</h3>
                      <ul className={styles.infoList}>
                        {exclusions.map((item: string, idx: number) => (
                          <li key={`exc-${idx}`} className={styles.infoItem}>
                            <XCircle size={18} className={styles.excludeIcon} aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            )}

            <section className={styles.section}>
              <div className={styles.sectionHeadRow}>
                <h2 className={styles.sectionTitle}>Day-by-day itinerary</h2>
                {pkg.pdfBrochure && (
                  <DownloadItineraryButton pdfUrl={resolveMediaSrc(pkg.pdfBrochure)} packageTitle={pkg.title} />
                )}
              </div>
              <Itinerary items={pkg.itinerary} skipImages={[coverSrc, pkg.coverImage, typeof pkg.image === "string" ? pkg.image : undefined]} />
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Questions about this trip</h2>
              <div className={styles.faqList}>
                {faqs.map((f) => (
                  <details key={f.question} className={styles.faq}>
                    <summary>{f.question}</summary>
                    <p>{f.answer}</p>
                  </details>
                ))}
              </div>
              {isAboutNepal(pkg.title, pkg.slug, pkg.destination, ...(pkg.tags || [])) && (
                <p className={styles.nepalNote}>
                  Planning Nepal? Compare all our <Link href={NEPAL_HUB_PATH}>Nepal tour packages from India</Link>,
                  with documents, best time to visit and road routes via Raxaul–Birgunj.
                </p>
              )}
            </section>
          </div>

          <aside className={styles.sidebar}>
            <div className={styles.bookingCard}>
              <p className={styles.priceLabel}>Starting from</p>
              <p className={styles.priceValue}>
                {formatINR(pkg.price)} <span>per person</span>
              </p>
              {pkg.duration && <p className={styles.priceNote}>{pkg.duration}</p>}

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.bookPrimary}
                data-track="whatsapp_package_sidebar"
              >
                <MessageCircle size={18} aria-hidden="true" /> Book on WhatsApp
              </a>
              <Link href="/about#contact" className={styles.bookSecondary}>
                Send an enquiry
              </Link>

              {inclusions.length > 0 && (
                <div className={styles.cardBlock}>
                  <h3>Included</h3>
                  <ul className={styles.cardList}>
                    {inclusions.slice(0, 4).map((item, idx) => (
                      <li key={idx}>
                        <Check size={15} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  {inclusions.length > 4 && (
                    <a href="#inclusions" className={styles.cardLink}>
                      See everything included
                    </a>
                  )}
                </div>
              )}

              <div className={styles.cardBlock}>
                <h3>Talk to a planner</h3>
                <a href={`tel:${phone.replace(/\s+/g, "")}`} className={styles.phone}>
                  <Phone size={16} aria-hidden="true" /> {phone}
                </a>
                <p className={styles.cardNote}>Mon–Sat from {opensAt}</p>
              </div>

              <ul className={styles.trust}>
                <li>
                  <ShieldCheck size={16} aria-hidden="true" /> No payment needed to get a quote
                </li>
                <li>
                  <ShieldCheck size={16} aria-hidden="true" /> Offices in Gurugram and Raxaul
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </Container>

      {similar.length > 0 && (
        <section className={styles.similar}>
          <Container>
            <h2 className={styles.sectionTitle}>Similar trips</h2>
            <div className={styles.similarGrid}>
              {similar.map((p) => (
                <PackageCard
                  key={p.slug}
                  slug={p.slug}
                  title={p.title}
                  image={p.coverImageUrl || resolveMediaUrl(p.coverImage || p.image) || undefined}
                  price={p.price}
                  duration={p.duration}
                  description={p.overview || ""}
                />
              ))}
            </div>
          </Container>
        </section>
      )}

      <div className={styles.mobileBar} role="region" aria-label="Book this package">
        <div className={styles.mobilePrice}>
          <span>From</span>
          <strong>{formatINR(pkg.price)}</strong>
        </div>
        <Link href="/about#contact" className={styles.mobileEnquire}>
          Enquire
        </Link>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.mobileBook}
          data-track="whatsapp_package_bar"
        >
          Book on WhatsApp
        </a>
      </div>
    </div>
  );
}
