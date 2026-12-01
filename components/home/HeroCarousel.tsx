"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import styles from "./HeroCarousel.module.css";
import { cn, canOptimizeImage } from "@/lib/utils";
import { ChevronRight } from "lucide-react";

type BannerDeviceType = "desktop" | "tablet" | "mobile";

interface BannerApiItem {
  id: string;
  deviceType?: BannerDeviceType;
  title: string;
  subtitle?: string;
  image: string;
  imageUrl?: string;
  link?: string;
  linkText?: string;
}

const DEFAULT_BANNER_SUBTITLE =
  "Explore curated tours, premium stays, and unforgettable experiences.";

interface SlideItem {
  id: string | number;
  image: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
}

const FALLBACK_SLIDES: SlideItem[] = [
  {
    id: "fallback-1",
    image: "/uploads/packages/Banar-1770429972427.jpg",
    title: "Discover Your Next Journey",
    subtitle: DEFAULT_BANNER_SUBTITLE,
    cta: "Explore Packages",
    href: "/packages",
  },
];

const getDeviceType = (width: number): BannerDeviceType => {
  if (width <= 768) return "mobile";
  if (width <= 1024) return "tablet";
  return "desktop";
};

const resolveBannerImage = (banner: BannerApiItem) => {
  if (banner.imageUrl) return banner.imageUrl;
  if (/^https?:\/\//i.test(banner.image)) return banner.image;
  if (/^[a-f\d]{24}$/i.test(banner.image)) return `/api/media/${banner.image}/url`;
  return banner.image;
};

const extractBannerItems = (payload: unknown): BannerApiItem[] => {
  if (!payload || typeof payload !== "object") return [];

  const response = payload as {
    data?: unknown;
    banners?: unknown;
  };

  if (Array.isArray(response.data)) return response.data as BannerApiItem[];

  if (response.data && typeof response.data === "object") {
    const nested = response.data as { banners?: unknown; items?: unknown };
    if (Array.isArray(nested.banners)) return nested.banners as BannerApiItem[];
    if (Array.isArray(nested.items)) return nested.items as BannerApiItem[];
  }

  if (Array.isArray(response.banners)) return response.banners as BannerApiItem[];

  return [];
};

const toSlides = (items: BannerApiItem[]): SlideItem[] =>
  items.map((banner) => ({
    id: banner.id,
    image: resolveBannerImage(banner),
    title: banner.title || "Explore With Keshari Travels",
    subtitle: banner.subtitle?.trim() || DEFAULT_BANNER_SUBTITLE,
    cta: banner.linkText?.trim() || "Discover More",
    href: banner.link?.trim() || "/packages",
  }));

/** Banners for one device, falling back to all banners, then to the default slide. */
const slidesFor = (items: BannerApiItem[], device: BannerDeviceType): SlideItem[] => {
  const forDevice = items.filter((b) => b.deviceType === device);
  const chosen = forDevice.length > 0 ? forDevice : items;
  return chosen.length > 0 ? toSlides(chosen) : FALLBACK_SLIDES;
};

interface HeroCarouselProps {
  /** Active banners loaded on the server, so the hero is in the first paint. */
  initialBanners?: BannerApiItem[];
  /** The page's main offer (rendered as the H1). */
  headline: string;
  subhead: string;
  /** Shorter line for phones, where the full subhead wraps to four lines. */
  subheadShort?: string;
  /** Digits only, for wa.me links. */
  whatsappNumber: string;
}

export function HeroCarousel({ initialBanners, headline, subhead, subheadShort, whatsappNumber }: HeroCarouselProps) {
  const [current, setCurrent] = useState(0);
  const [deviceType, setDeviceType] = useState<BannerDeviceType>("desktop");
  const [slides, setSlides] = useState<SlideItem[]>(() =>
    initialBanners ? slidesFor(initialBanners, "desktop") : [],
  );

  // Detect screen/device category
  useEffect(() => {
    const updateDeviceType = () => {
      const nextType = getDeviceType(window.innerWidth);
      setDeviceType((prev) => (prev === nextType ? prev : nextType));
    };

    updateDeviceType();
    window.addEventListener("resize", updateDeviceType);
    return () => window.removeEventListener("resize", updateDeviceType);
  }, []);

  // Load active banners by detected device
  useEffect(() => {
    if (initialBanners) {
      setSlides(slidesFor(initialBanners, deviceType));
      return;
    }
    const loadBanners = async () => {
      try {
        const getBanners = async (query?: string) => {
          const response = await fetch(
            query ? `/api/banners/active?${query}` : "/api/banners/active",
            { cache: "no-store" },
          );
          const data = await response.json();

          if (!response.ok || !data?.success) return [];
          return extractBannerItems(data);
        };

        let bannerItems = await getBanners(`deviceType=${deviceType}`);

        if (bannerItems.length === 0) {
          bannerItems = await getBanners();
        }

        if (bannerItems.length === 0) {
          setSlides(FALLBACK_SLIDES);
          return;
        }

        const mappedSlides: SlideItem[] = bannerItems.map((banner: BannerApiItem) => ({
          id: banner.id,
          image: resolveBannerImage(banner),
          title: banner.title || "Explore With Keshari Travels",
          subtitle: banner.subtitle?.trim() || DEFAULT_BANNER_SUBTITLE,
          cta: banner.linkText?.trim() || "Discover More",
          href: banner.link?.trim() || "/packages",
        }));

        setSlides(mappedSlides.length > 0 ? mappedSlides : FALLBACK_SLIDES);
      } catch (error) {
        console.error("Failed to load banners for hero carousel", error);
        setSlides(FALLBACK_SLIDES);
      }
    };

    loadBanners();
  }, [deviceType, initialBanners]);

  const activeIndex = current >= slides.length ? 0 : current;
  const hasMultipleSlides = slides.length > 1;

  // Auto-scroll
  useEffect(() => {
    if (slides.length <= 1) return;

    // Don't auto-advance for visitors who asked for reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 7000);

    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) {
    return null;
  }

  const slide = slides[activeIndex];
  const itineraryHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hi Keshari Travels, please send me a free itinerary${slide?.title ? ` for ${slide.title}` : ""}.`,
  )}`;

  return (
    <section className={styles.hero} aria-label="Featured trips">
      {/* Only the photo changes between slides; the offer and buttons stay put */}
      <AnimatePresence initial={false}>
        <motion.div
          key={slide?.id ?? current}
          className={styles.slide}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
        >
          <Image
            src={slide.image}
            alt=""
            fill
            className={styles.image}
            priority={activeIndex === 0}
            sizes="100vw"
            unoptimized={!canOptimizeImage(slide.image)}
          />
        </motion.div>
      </AnimatePresence>

      <div className={styles.overlay}>
        <div className={styles.content}>
          <Link href={slide.href} className={styles.eyebrow}>
            {slide.title} <ChevronRight size={16} aria-hidden="true" />
          </Link>
          <h1 className={styles.title}>{headline}</h1>
          <p className={styles.subtitle}>
            <span className={styles.subLong}>{subhead}</span>
            <span className={styles.subShort}>{subheadShort || subhead}</span>
          </p>
          <div className={styles.ctaRow}>
            <a
              href={itineraryHref}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.ctaPrimary}
              data-track="whatsapp_hero"
            >
              Get a free itinerary on WhatsApp
            </a>
            <Link href="/packages" className={styles.ctaSecondary}>
              See all packages <ChevronRight size={16} aria-hidden="true" className={styles.linkArrow} />
            </Link>
          </div>
        </div>
      </div>


      {hasMultipleSlides && (
        <div className={styles.controls}>
          {slides.map((_, index) => (
            <button
              type="button"
              key={index}
              className={cn(styles.dot, activeIndex === index && styles.dotActive)}
              onClick={() => setCurrent(index)}
              aria-label={`Show ${slides[index].title}`}
              aria-current={activeIndex === index}
            />
          ))}
        </div>
      )}
    </section>
  );
}
