"use client";

import React, { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { canOptimizeImage, formatINR } from "@/lib/utils";
import { Package } from "@/types/package";
import styles from "./Destinations.module.css";

interface DestinationsProps {
  packages: Package[];
  categories: { title: string; image: string }[];
}

/** Cover image for a package: enriched URL, then image, then cover media ID. */
function resolveImageSrc(pkg: Package): string {
  if (pkg.coverImageUrl && pkg.coverImageUrl !== "undefined") return pkg.coverImageUrl;
  for (const value of [pkg.image, pkg.coverImage]) {
    if (typeof value !== "string" || !value) continue;
    if (/^https?:\/\//i.test(value) || value.startsWith("/")) return value;
    if (/^[a-f\d]{24}$/i.test(value)) return `/api/media/${value}/url`;
  }
  return "/images/placeholder.jpg";
}

export function Destinations({ packages, categories }: DestinationsProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  // Scroll by roughly one card; the row itself is a native, swipeable scroller
  const scroll = (direction: 1 | -1) => {
    const row = rowRef.current;
    if (!row) return;
    const card = row.querySelector<HTMLElement>("a");
    row.scrollBy({ left: direction * ((card?.offsetWidth ?? 300) + 24), behavior: "smooth" });
  };

  return (
    <>
      {packages.length > 0 && (
        <section className="section section--alt">
          <Container>
            <div className="section-head">
              <div className="section-head__text">
                <span className="eyebrow">Popular tours</span>
                <h2 className="section-title">Tours travellers book most</h2>
                <p className="section-sub">Prices are per person. Open a trip for the day-by-day plan.</p>
              </div>
              <div className={styles.headActions}>
                <button type="button" className={styles.arrow} onClick={() => scroll(-1)} aria-label="Previous tours">
                  <ChevronLeft size={20} />
                </button>
                <button type="button" className={styles.arrow} onClick={() => scroll(1)} aria-label="Next tours">
                  <ChevronRight size={20} />
                </button>
                <Link href="/packages" className="section-link">
                  All packages <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className={styles.row} ref={rowRef}>
              {packages.map((pkg, idx) => {
                const src = resolveImageSrc(pkg);
                const meta = [pkg.duration, pkg.price ? `from ${formatINR(pkg.price)}` : ""].filter(Boolean);
                return (
                  <Link key={pkg.id || pkg.slug || idx} href={`/packages/${pkg.slug}`} className={styles.card}>
                    <Image
                      src={src}
                      alt=""
                      fill
                      className={styles.cardImage}
                      sizes="(max-width: 640px) 80vw, 300px"
                      unoptimized={!canOptimizeImage(src)}
                    />
                    <span className={styles.cardShade} aria-hidden="true" />
                    <span className={styles.cardBody}>
                      <h3 className={styles.cardTitle}>{pkg.title}</h3>
                      {meta.length > 0 && <span className={styles.cardMeta}>{meta.join(" · ")}</span>}
                      <span className={styles.cardCta}>
                        View trip <ArrowRight size={15} aria-hidden="true" />
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </Container>
        </section>
      )}

      {categories.length > 0 && (
        <section className="section">
          <Container>
            <div className="section-head">
              <div className="section-head__text">
                <span className="eyebrow">Trip types</span>
                <h2 className="section-title">Find the right kind of trip</h2>
              </div>
            </div>

            <div className={styles.typeGrid}>
              {categories.map((cat) => (
                <Link href={`/packages#${cat.title}`} key={cat.title} className={styles.typeCard}>
                  <Image
                    src={cat.image}
                    alt=""
                    fill
                    className={styles.typeImage}
                    sizes="(max-width: 640px) 70vw, (max-width: 1024px) 50vw, 33vw"
                    unoptimized={!canOptimizeImage(cat.image)}
                  />
                  <span className={styles.typeShade} aria-hidden="true" />
                  <span className={styles.typeLabel}>
                    {cat.title} <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
