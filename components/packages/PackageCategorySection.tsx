"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Package } from "@/types/package";
import { PackageCard } from "@/components/packages/PackageCard";
import styles from "./PackageCategorySection.module.css";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

interface PackageCategorySectionProps {
  category: string;
  packages: Package[];
  id?: string;
}

function resolveImgFromCover(cover: unknown): string {
  if (!cover) return "";
  if (typeof cover === "string") return cover;
  if (typeof cover === "object") {
    const c = cover as { secureUrl?: string; _id?: string; id?: string };
    return c.secureUrl || c._id || c.id || "";
  }
  return "";
}

function getVisibleCount(): number {
  if (typeof window === "undefined") return 3;
  if (window.innerWidth <= 640) return 1;
  if (window.innerWidth <= 1024) return 2;
  return 3;
}

export function PackageCategorySection({
  category,
  packages,
  id,
}: PackageCategorySectionProps) {
  const [current, setCurrent] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const dragDelta = useRef(0);
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pausedRef = useRef(false);

  const total = packages.length;
  const maxIndex = Math.max(0, total - visibleCount);

  /* ------- responsive visible count -------- */
  useEffect(() => {
    const update = () => setVisibleCount(getVisibleCount());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Reset index when visibleCount changes to avoid overflow
  // Derived so we never call setState inside an effect
  const displayCurrent = Math.min(current, maxIndex);

  /* ------- navigation -------- */
  const prev = useCallback(() => {
    setCurrent((c) => Math.max(0, c - 1));
  }, []);

  const next = useCallback(() => {
    setCurrent((c) => Math.min(maxIndex, c + 1));
  }, [maxIndex]);

  /* ------- autoplay -------- */
  const startAutoPlay = useCallback(() => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    autoPlayRef.current = setInterval(() => {
      if (pausedRef.current) return;
      setCurrent((c) => {
        if (c >= maxIndex) return 0;
        return c + 1;
      });
    }, 3500);
  }, [maxIndex]);

  useEffect(() => {
    if (total > visibleCount) startAutoPlay();
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [total, visibleCount, startAutoPlay]);

  /* ------- touch / drag -------- */
  const handleDragStart = (clientX: number) => {
    dragStartX.current = clientX;
    dragDelta.current = 0;
    setIsDragging(true);
    pausedRef.current = true;
  };

  const handleDragMove = (clientX: number) => {
    if (!isDragging) return;
    dragDelta.current = clientX - dragStartX.current;
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (dragDelta.current < -50) next();
    else if (dragDelta.current > 50) prev();
    setTimeout(() => {
      pausedRef.current = false;
    }, 4000);
  };

  const isFeatured = category === "Featured";
  const gapPx = 20;
  // Per-step offset = (viewportWidth + gap) / visibleCount
  const translateExpr = `calc(-${displayCurrent} * (100% + ${gapPx}px) / ${visibleCount})`;
  const columnExpr = `repeat(${total}, calc((100% - ${gapPx * (visibleCount - 1)}px) / ${visibleCount}))`;

  return (
    <section
      id={id}
      className={`${styles.section} ${isFeatured ? styles.featuredSection : ""}`}
    >
      {/* ——— Section Header ——— */}
      <div className={styles.header}>
        <div className={styles.titleWrap}>
          {isFeatured && <Star size={22} className={styles.starIcon} />}
          <h2 className={styles.title}>
            {isFeatured ? "Featured Packages" : `${category}`}
          </h2>
          {isFeatured && (
            <span className={styles.featuredBadge}>✦ Editor&apos;s Choice</span>
          )}
        </div>
        <div className={styles.navButtons}>
          <button
            onClick={prev}
            disabled={displayCurrent === 0}
            className={styles.navBtn}
            aria-label="Previous"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={next}
            disabled={displayCurrent >= maxIndex}
            className={styles.navBtn}
            aria-label="Next"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* ——— Carousel viewport ——— */}
      <div
        className={styles.viewport}
        onMouseEnter={() => { pausedRef.current = true; }}
        onMouseLeave={() => {
          pausedRef.current = false;
          // also end drag if mouse leaves
          if (isDragging) handleDragEnd();
        }}
        onMouseDown={(e) => handleDragStart(e.clientX)}
        onMouseMove={(e) => handleDragMove(e.clientX)}
        onMouseUp={handleDragEnd}
        onTouchStart={(e) => handleDragStart(e.touches[0].clientX)}
        onTouchMove={(e) => { e.preventDefault(); handleDragMove(e.touches[0].clientX); }}
        onTouchEnd={handleDragEnd}
      >
        <div
          className={styles.track}
          style={{
            transform: `translateX(${translateExpr})`,
            gridTemplateColumns: columnExpr,
            gap: `${gapPx}px`,
          }}
        >
          {packages.map((pkg, index) => (
            <PackageCard
              key={pkg.slug || pkg.id || `${category}-${index}`}
              slug={pkg.slug}
              title={pkg.title}
              image={pkg.coverImageUrl ? pkg.coverImageUrl : resolveImgFromCover(pkg.coverImage || pkg.image)}
              price={pkg.price}
              duration={pkg.duration}
              description={pkg.overview || ""}
            />
          ))}
        </div>
      </div>

      {/* ——— Dot Indicators ——— */}
      {total > visibleCount && (
        <div className={styles.dots}>
          {Array.from({ length: maxIndex + 1 }).map((_, i) => (
            <button
              key={i}
              className={`${styles.dot} ${i === displayCurrent ? styles.dotActive : ""}`}
              onClick={() => setCurrent(i)}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
