import React from "react";
import Link from "next/link";
import { hotelPath } from "@/lib/seo";
import Image from "next/image";
import { ArrowRight, MapPin, Star } from "lucide-react";
import styles from "./HotelCard.module.css";
import { cn, formatINR } from "@/lib/utils";
import { Hotel } from "@/types/hotel";

interface HotelCardProps extends Hotel {
  className?: string; // Allow external styling overrides
}

// Helper to resolve media URLs
const resolveMediaUrl = (mediaId?: string | null) => {
  if (!mediaId) return "/images/placeholder.jpg";
  if (mediaId.includes("/")) return mediaId;
  return `/api/media/${mediaId}/url`;
};

export function HotelCard({
  id,
  name,
  image,
  price,
  crossPrice,
  location,
  description,
  rating,
  amenities,
  isFeatured,
  className,
}: HotelCardProps) {
  // Show max 3 amenities
  const displayedAmenities = amenities?.slice(0, 3) || [];
  const plainDescription =
    description?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() || "";

  return (
    <div className={cn(styles.card, className)}>
      <div className={styles.imageWrapper}>
        <Image
          src={resolveMediaUrl(image)}
          alt={name}
          fill
          className={styles.image}
          unoptimized
        />
        {isFeatured && (
          <div className={styles.featuredBadge}>
            <Star size={12} fill="currentColor" /> Featured
          </div>
        )}
        {rating && rating > 0 && (
          <div className={styles.badge}>
            <div className="flex items-center gap-1">
              {rating} <Star size={12} fill="currentColor" />
            </div>
          </div>
        )}
      </div>

      <div className={styles.content}>
        <h3 className={styles.title}>{name}</h3>
        <div className={styles.subTitle}>
          <MapPin size={14} />
          <span className="truncate">{location}</span>
        </div>

        {displayedAmenities.length > 0 && (
          <div className={styles.amenities}>
            {displayedAmenities.map((amenity, idx) => (
              <span key={idx} className={styles.amenity}>
                {amenity}
              </span>
            ))}
            {(amenities?.length || 0) > 3 && (
              <span className={styles.amenity}>
                +{(amenities?.length || 0) - 3} more
              </span>
            )}
          </div>
        )}

        <p className={styles.description}>{plainDescription}</p>

        <div className={styles.footer}>
          <div className={styles.priceContainer}>
            {crossPrice && crossPrice > price && (
              <span className={styles.crossPrice}>{formatINR(crossPrice)}</span>
            )}
            <div className={styles.price}>
              {formatINR(price)} <span>/ night</span>
            </div>
          </div>
          <Link href={hotelPath({ id, name })} className={styles.link}>
            View Details <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
