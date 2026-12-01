import React from "react";
import { readableTitle } from "@/lib/package-display";
import styles from "./Itinerary.module.css";

interface ItineraryItem {
  day: number;
  title: string;
  description: string;
  image?: string | { _id?: string; secureUrl?: string; url?: string };
}

interface ItineraryProps {
  items?: ItineraryItem[];
  /** Images already shown elsewhere on the page (cover URL and/or media ID), so days don't repeat them. */
  skipImages?: (string | undefined | null)[];
}

/** Resolve a media value (string ID, full URL, or populated object) to a usable src */
function resolveImageSrc(image: ItineraryItem["image"]): string | null {
  if (!image) return null;
  if (typeof image === "string") {
    const trimmed = image.trim();
    if (!trimmed) return null;
    if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")) return trimmed;
    return `/api/media/${trimmed}/url`;
  }
  if (typeof image === "object") {
    if (image.secureUrl) return image.secureUrl;
    if (image.url) return image.url;
    if (image._id) return `/api/media/${image._id}/url`;
  }
  return null;
}

/** A stable identity for an image: its media ID when known, otherwise its URL. */
function imageKey(image: ItineraryItem["image"]): string | null {
  if (!image) return null;
  if (typeof image === "string") return image.trim() || null;
  return image._id || image.secureUrl || image.url || null;
}

/** Day-by-day plan as collapsible days (native <details>: works without JavaScript). */
export function Itinerary({ items, skipImages = [] }: ItineraryProps) {
  if (!items || items.length === 0) {
    return <p className={styles.empty}>The day-by-day plan is coming soon. Message us for the full itinerary.</p>;
  }

  const seen = new Set(skipImages.filter((v): v is string => Boolean(v)));

  return (
    <ol className={styles.list}>
      {items.map((item, index) => {
        const key = imageKey(item.image);
        let imageSrc = resolveImageSrc(item.image);
        if (imageSrc && (seen.has(imageSrc) || (key && seen.has(key)))) imageSrc = null;
        if (imageSrc) {
          seen.add(imageSrc);
          if (key) seen.add(key);
        }
        const title = readableTitle(item.title);

        return (
          <li key={index} className={styles.item}>
            <details className={styles.day} open={index === 0}>
              <summary className={styles.summary}>
                <span className={styles.dayNum}>Day {item.day}</span>
                <h3 className={styles.dayTitle}>{title}</h3>
                <span className={styles.chevron} aria-hidden="true" />
              </summary>
              <div className={styles.body}>
                {imageSrc && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageSrc} alt={`Day ${item.day}: ${title}`} className={styles.dayImage} loading="lazy" />
                )}
                <div className={styles.desc} dangerouslySetInnerHTML={{ __html: item.description }} />
              </div>
            </details>
          </li>
        );
      })}
    </ol>
  );
}
