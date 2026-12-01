"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Edit,
  ExternalLink,
  Calendar,
  MapPin,
  IndianRupee,
} from "lucide-react";
import { FeaturedToggle } from "./FeaturedToggle";
import { DeletePackageButton } from "./DeletePackageButton";
import styles from "./PackageCard.module.css";

interface PackageCardProps {
  pkg: {
    _id?: string;
    slug: string;
    title: string;
    destination: string;
    duration: string;
    price: number;
    coverImage: string;
    coverImageUrl?: string;
    categories: string[];
    isFeatured?: boolean;
    status: string;
  };
}

export function PackageCard({ pkg }: PackageCardProps) {
  const [imageError, setImageError] = useState(false);

  // Resolve image URL with proper fallback
  const resolveImageSrc = (): string => {
    // If coverImageUrl is provided and valid, use it
    if (pkg.coverImageUrl && pkg.coverImageUrl !== "undefined") {
      return pkg.coverImageUrl;
    }

    // If coverImage is a valid ObjectId, resolve via media API
    if (pkg.coverImage && /^[a-f\d]{24}$/i.test(pkg.coverImage)) {
      return `/api/media/${pkg.coverImage}/url`;
    }

    // If coverImage is a URL, use it directly
    if (pkg.coverImage && (/^https?:\/\//i.test(pkg.coverImage) || pkg.coverImage.startsWith("/"))) {
      return pkg.coverImage;
    }

    // Fallback to placeholder
    return "/images/placeholder.jpg";
  };

  const imageSrc = resolveImageSrc();
  const hasValidImage = imageSrc !== "/images/placeholder.jpg";

  return (
    <div className={styles.packageCard}>
      <div className={styles.packageImage}>
        {hasValidImage && !imageError ? (
          <Image
            src={imageSrc}
            alt={pkg.title}
            fill
            className={styles.image}
            onError={() => setImageError(true)}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className={styles.placeholderImage}>
            <MapPin size={40} />
          </div>
        )}
        <div className={styles.imageBadges}>
          {pkg.isFeatured && <span className={styles.badge}>Featured</span>}
          <span
            className={`${styles.badge} ${
              pkg.status === "published"
                ? styles.badgePublished
                : styles.badgeDraft
            }`}
          >
            {pkg.status}
          </span>
        </div>
      </div>

      <div className={styles.packageContent}>
        <h3 className={styles.packageTitle}>{pkg.title}</h3>

        <div className={styles.packageMeta}>
          <div className={styles.metaItem}>
            <MapPin size={14} />
            <span>{pkg.destination}</span>
          </div>
          <div className={styles.metaItem}>
            <Calendar size={14} />
            <span>{pkg.duration}</span>
          </div>
          <div className={styles.metaItem}>
            <IndianRupee size={14} />
            <span>{pkg.price?.toLocaleString()}</span>
          </div>
        </div>

        {pkg.categories && pkg.categories.length > 0 && (
          <div className={styles.categories}>
            {pkg.categories.slice(0, 3).map((cat: string) => (
              <span key={cat} className={styles.categoryTag}>
                {cat}
              </span>
            ))}
            {pkg.categories.length > 3 && (
              <span className={styles.categoryTag}>
                +{pkg.categories.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      <div className={styles.packageActions}>
        <FeaturedToggle id={pkg.slug} isFeatured={pkg.isFeatured || false} />

        <div className={styles.actionButtons}>
          <Link
            href={`/packages/${pkg.slug}`}
            target="_blank"
            className={styles.actionButton}
            title="View package"
          >
            <ExternalLink size={18} />
          </Link>
          <Link
            href={`/admin/packages/${pkg.slug}`}
            className={styles.actionButton}
            title="Edit package"
          >
            <Edit size={18} />
          </Link>
          <DeletePackageButton slug={pkg.slug} packageName={pkg.title} />
        </div>
      </div>
    </div>
  );
}
