"use client";

import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import styles from "./GalleryMosaic.module.css";

interface GalleryMosaicProps {
  images: string[];
  title: string;
}

/**
 * One large photo and four small ones on desktop, a swipeable row on phones,
 * and a "See all photos" viewer instead of a long stack of full-width images.
 */
export function GalleryMosaic({ images, title }: GalleryMosaicProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [startAt, setStartAt] = useState<number | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (startAt === null) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) dialog.showModal();
    dialog.querySelectorAll("img")[startAt]?.scrollIntoView({ block: "center" });
  }, [startAt]);

  if (images.length === 0) return null;
  const preview = images.slice(0, 5);
  const extra = images.length - preview.length;

  return (
    <>
      <div className={styles.mosaic} data-count={preview.length}>
        {preview.map((src, i) => (
          <button
            key={src}
            type="button"
            className={styles.tile}
            onClick={() => setStartAt(i)}
            aria-label={`Open photo ${i + 1} of ${images.length}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${title}, photo ${i + 1}`} loading={i === 0 ? "eager" : "lazy"} />
            {i === preview.length - 1 && images.length > 1 && (
              <span className={styles.more}>{extra > 0 ? `+${extra} photos` : "See all photos"}</span>
            )}
          </button>
        ))}
      </div>

      <dialog ref={dialogRef} className={styles.viewer} onClose={() => setStartAt(null)} aria-label={`${title} photos`}>
        <div className={styles.viewerBar}>
          <span>
            {title} · {images.length} photos
          </span>
          <button type="button" className={styles.close} onClick={() => setStartAt(null)} aria-label="Close photos">
            <X size={22} />
          </button>
        </div>
        <div className={styles.viewerGrid}>
          {images.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt={`${title}, photo ${i + 1}`} loading="lazy" />
          ))}
        </div>
      </dialog>
    </>
  );
}
