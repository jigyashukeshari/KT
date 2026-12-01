import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import styles from "./PackageCard.module.css";
import { cn, formatINR } from "@/lib/utils";

interface PackageCardProps {
  slug: string;
  title: string;
  image?:
    | string
    | {
        _id?: string;
        id?: string;
        secureUrl?: string;
        url?: string;
      }
    | null;
  price: number;
  duration: string;
  description: string;
  className?: string;
}

export function PackageCard({
  slug,
  title,
  image,
  price,
  duration,
  description,
  className,
}: PackageCardProps) {
  const resolveImageSrc = (
    media:
      | string
      | {
          _id?: string;
          id?: string;
          secureUrl?: string;
          url?: string;
        }
      | null
      | undefined,
  ): string => {
    if (!media) return "/images/placeholder.jpg";

    if (typeof media === "string") {
      const value = media.trim();
      if (!value) return "/images/placeholder.jpg";
      if (/^https?:\/\//i.test(value) || value.startsWith("/")) return value;
      return `/api/media/${value}/url`;
    }

    if (media.secureUrl) return media.secureUrl;
    if (media.url) return media.url;

    const mediaId = media._id || media.id;
    if (mediaId) return `/api/media/${mediaId}/url`;

    return "/images/placeholder.jpg";
  };

//   const img = resolveImageSrc(image);

  return (
    <div className={cn(styles.card, className)}>
      <Link href={`/packages/${slug}`} className={styles.imageWrapper}>
        <Image
          src={image ? resolveImageSrc(image) : "/next.svg"}
          alt={title}
          fill
          sizes="(max-width:768px) 100vw, 33vw"
          className={styles.image}
          priority={false}
        />
        <span className={styles.badge}>{duration}</span>
      </Link>

      <div className={styles.content}>
        <h3 className={styles.title}>{title}</h3>

        <div
          className={styles.description}
          dangerouslySetInnerHTML={{ __html: description || "" }}
        />

        <div className={styles.footer}>
          <span className={styles.price}>
            {formatINR(price)}
            <small>/person</small>
          </span>

          <Link href={`/packages/${slug}`} className={styles.link}>
            View Details <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
