import React from "react";
import Image from "next/image";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import type { Metadata } from "next";
import type { Hotel } from "@/types/hotel";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  buildMetadata,
  clampDescription,
  hotelIdFromParam,
  hotelPath,
  parseKeywords,
  resolveMediaUrl,
  stripHtml,
} from "@/lib/seo";
import { Container } from "@/components/ui/Container";

// Always SSR — never pre-render at build time, data is always fresh from the API
export const dynamic = "force-dynamic";
import { Button } from "@/components/ui/Button";
import { getHotel } from "@/app/actions/hotel-actions";
import styles from "./hotel-detail.module.css";
import { MapPin, Star, MessageCircle, Navigation } from "lucide-react";
import Link from "next/link";
import { formatINR } from "@/lib/utils";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const hotel = await getHotel(hotelIdFromParam(resolvedParams.id));
  if (!hotel) return { title: "Hotel Not Found" };

  return buildMetadata({
    title: hotel.metaTitle || `${hotel.name}, ${hotel.location}`,
    description:
      hotel.metaDescription ||
      stripHtml(hotel.description) ||
      `Stay at ${hotel.name} in ${hotel.location}. Book with Keshari Travels.`,
    path: hotelPath(hotel),
    image: resolveMediaUrl(hotel.image),
    keywords: parseKeywords(hotel.metaKeywords),
  });
}

function hotelJsonLd(hotel: Hotel, image: string | null) {
  const lat = hotel.coordinates?.lat;
  const lng = hotel.coordinates?.lng;
  return {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: hotel.name,
    description: clampDescription(hotel.description),
    url: absoluteUrl(hotelPath(hotel)),
    ...(image ? { image: absoluteUrl(image) } : {}),
    address: { "@type": "PostalAddress", addressLocality: hotel.location, addressCountry: "IN" },
    ...(lat && lng
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: hotel.coordinates?.latDirection === "S" ? -lat : lat,
            longitude: hotel.coordinates?.lngDirection === "W" ? -lng : lng,
          },
        }
      : {}),
    ...(hotel.rating ? { starRating: { "@type": "Rating", ratingValue: hotel.rating } } : {}),
    ...(hotel.price ? { priceRange: `From ₹${hotel.price}` } : {}),
    ...(hotel.amenities?.length
      ? {
          amenityFeature: hotel.amenities.map((name) => ({
            "@type": "LocationFeatureSpecification",
            name,
            value: true,
          })),
        }
      : {}),
  };
}

export default async function HotelDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  const hotel = await getHotel(hotelIdFromParam(resolvedParams.id));

  if (!hotel) {
    notFound();
  }

  if (hotel.status !== "active") {
    redirect("/hotels?unavailable=1");
  }

  // Old ID-only and renamed-hotel URLs move permanently to the current readable URL
  const canonicalPath = hotelPath(hotel);
  if (`/hotels/${resolvedParams.id}` !== canonicalPath) {
    permanentRedirect(canonicalPath);
  }

  const resolveMediaSrc = (media: unknown): string => {
    if (!media) return "/images/placeholder.jpg";

    if (typeof media === "string") {
      const value = media.trim();
      if (!value) return "/images/placeholder.jpg";
      if (/^https?:\/\//i.test(value) || value.startsWith("/")) return value;
      return `/api/media/${value}/url`;
    }

    if (typeof media === "object") {
      const mediaObj = media as {
        secureUrl?: string;
        url?: string;
        _id?: string;
        id?: string;
      };

      if (mediaObj.secureUrl) return mediaObj.secureUrl;
      if (mediaObj.url) return mediaObj.url;
      if (mediaObj._id) return `/api/media/${mediaObj._id}/url`;
      if (mediaObj.id) return `/api/media/${mediaObj.id}/url`;
    }

    return "/images/placeholder.jpg";
  };

  const bannerImage = resolveMediaSrc(hotel.image);
  const shortDescription =
    hotel.description?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 150) ||
    `Stay at ${hotel.name}`;

  return (
    <div className={styles.page}>
      <JsonLd data={hotelJsonLd(hotel, bannerImage)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Hotels", path: "/hotels" },
          { name: hotel.name, path: canonicalPath },
        ])}
      />
      {/* Custom Scripts / Pixels */}
      {hotel.customScripts && (
        <div dangerouslySetInnerHTML={{ __html: hotel.customScripts }} />
      )}

      <section
        className={styles.hero}
        style={{
          backgroundImage: `linear-gradient(rgba(15,36,68,0.78), rgba(26,58,110,0.75)), url('${bannerImage}')`,
        }}
      >
        <Container>
          <div className={styles.heroInner}>
            <div className={styles.heroText}>
              <span className={styles.heroBadge}>Hotel Details</span>
              <h1 className={styles.heroTitle}>{hotel.name}</h1>
              <p className={styles.heroSubtitle}>{shortDescription}</p>
              <div className={styles.badges}>
                {hotel.rating && (
                  <div className={styles.badge}>
                    <div className="flex items-center gap-1">
                      {hotel.rating} <Star size={16} fill="currentColor" />
                    </div>
                  </div>
                )}
                <div className={styles.badge}>
                  <div className="flex items-center gap-1">
                    <MapPin size={16} />
                    {hotel.location}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container>
        <div className={styles.contentWrapper}>
          {/* Main Content */}
          <div className={styles.main}>
            {/* Description */}
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>About {hotel.name}</h2>
              <div
                className={styles.descriptionHtml}
                dangerouslySetInnerHTML={{ __html: hotel.description }}
              />
            </section>

            {hotel.roomTypes && hotel.roomTypes.length > 0 && (
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Room Types</h2>
                <div className={styles.roomTypesWrap}>
                  {hotel.roomTypes.map((room: string, idx: number) => (
                    <span key={`${room}-${idx}`} className={styles.roomTypeChip}>
                      {room}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Gallery */}
            {hotel.gallery && hotel.gallery.length > 0 && (
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>Gallery</h2>
                <div className={styles.galleryGrid}>
                  {hotel.gallery.map((img: string, idx: number) => (
                    <div key={idx} className={styles.galleryItem}>
                      <Image
                        src={resolveMediaSrc(img)}
                        alt={`${hotel.name} - Image ${idx + 1}`}
                        fill
                        className={styles.galleryImage}
                        unoptimized
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className={styles.sidebar}>
            <div className={styles.bookingCard}>
              <p className={styles.priceLabel}>Starting from</p>
              <p className={styles.priceValue}>
                {formatINR(hotel.price)}{" "}
                <span className="text-sm font-normal text-gray-500">
                  / night
                </span>
              </p>

              <Link
                href={`https://wa.me/${hotel.contactNumber?.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  variant="primary"
                  size="lg"
                  className={styles.bookBtn}
                >
                  <MessageCircle size={18} className="mr-2" /> Book on WhatsApp
                </Button>
              </Link>
              <Link href="/about#contact" className="w-full">
                <Button variant="outline" className="w-full">
                  Send Enquiry
                </Button>
              </Link>

              {hotel.directionUrl && (
                <Link
                  href={hotel.directionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full"
                >
                  <Button variant="outline" className="w-full">
                    <Navigation size={18} className="mr-2" /> Get Directions
                  </Button>
                </Link>
              )}
            </div>
          </aside>
        </div>
      </Container>
    </div>
  );
}
