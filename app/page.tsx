import { HeroCarousel } from "@/components/home/HeroCarousel";
import { TrustStrip } from "@/components/home/TrustStrip";
import { WhyUs } from "@/components/home/WhyUs";
import { NepalBand } from "@/components/home/NepalBand";
import siteConfig from "@/data/site-config.json";
import { formatINR } from "@/lib/utils";
import { Destinations } from "@/components/home/Destinations";
import { Testimonials } from "@/components/home/Testimonials";
import { getAllPackages } from "@/app/actions/package-actions";

import type { Metadata } from "next";
import { headers } from "next/headers";
import { trackVisitor } from "@/lib/services/visitor-service";
import { getActiveBanners } from "@/lib/services/banner-service";
import { buildMetadata, isAboutNepal, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: `${SITE_NAME} | Nepal, Char Dham & Kashmir Tour Packages`,
  description:
    "Tour packages for Nepal, Char Dham, Kashmir, Manali and Jim Corbett, plus hotel, train and flight booking. Offices in Gurugram and Raxaul. Call +91 8083721771.",
  path: "/",
});

// Always SSR — never pre-render at build time, data is always fresh from DB
export const dynamic = "force-dynamic";

export default async function Home() {
  const headersList = await headers();
  const ip = headersList.get("x-forwarded-for") || "unknown";
  const userAgent = headersList.get("user-agent") || "";

  // Track visitor asynchronously (fire and forget)
  trackVisitor(ip, userAgent).catch((err) =>
    console.error("Visitor tracking failed", err),
  );

  const [packages, bannerResult] = await Promise.all([getAllPackages(), getActiveBanners()]);
  const banners = JSON.parse(JSON.stringify(bannerResult.success ? bannerResult.data : []));
  const featuredPackages = packages.filter(
    (p) => p.isFeatured && p.status === "published",
  );

  // Fallback: If no featured, show top 6 published
  const rawDisplayPackages =
    featuredPackages.length > 0
      ? featuredPackages
      : packages.filter((p) => p.status === "published").slice(0, 6);

  // Serialize Mongoose documents into plain objects so they can cross the
  // Server → Client Component boundary without the "toJSON" error.
  const displayPackages = JSON.parse(JSON.stringify(rawDisplayPackages));

  // Prepare Categories with Images
  const publishedPackages = packages.filter((p) => p.status === "published");
  const uniqueCategories = Array.from(
    new Set(publishedPackages.flatMap((p) => p.categories || [])),
  ).sort();

  // One photo per category, preferring an image no other category tile uses yet
  const usedImages = new Set<string>();
  const categoriesData = uniqueCategories.map((cat) => {
    const inCategory = publishedPackages.filter((p) => p.categories?.includes(cat) && p.image);
    const pick = inCategory.find((p) => !usedImages.has(String(p.image))) || inCategory[0];
    if (pick?.image) usedImages.add(String(pick.image));
    return {
      title: cat,
      image: pick?.image || "/placeholder_category.jpg",
    };
  });

  // Offer line for the hero: lowest live price overall and for Nepal
  const prices = (list: typeof publishedPackages) =>
    list.map((p) => Number(p.price)).filter((n) => Number.isFinite(n) && n > 0);
  // Only count the destinations the headline names, so the "from" price is honest
  const headlineTrips = publishedPackages.filter((p) =>
    /nepal|kathmandu|pokhara|char ?dham|kedarnath|badrinath|kashmir|srinagar/i.test(`${p.title} ${p.slug} ${p.destination ?? ""}`),
  );
  const lowestPrice = Math.min(...prices(headlineTrips));
  const nepalPrices = prices(publishedPackages.filter((p) => isAboutNepal(p.title, p.slug, p.destination)));
  const nepalFrom = nepalPrices.length ? Math.min(...nepalPrices) : undefined;
  const headline = Number.isFinite(lowestPrice)
    ? `Nepal, Char Dham & Kashmir tours from ${formatINR(lowestPrice)}`
    : "Nepal, Char Dham & Kashmir tour packages";
  const whatsappNumber = siteConfig.contact.whatsapp.replace(/\D/g, "");

  return (
    <main>
      <HeroCarousel
        initialBanners={banners}
        headline={headline}
        subhead="Planned by our team in Gurugram and Raxaul, on the India–Nepal border. Hotels, transport and sightseeing arranged for you."
        subheadShort="Planned by our team in Gurugram and Raxaul, on the India–Nepal border."
        whatsappNumber={whatsappNumber}
      />
      <TrustStrip packageCount={publishedPackages.length} hours={siteConfig.contact.businessHours.weekdays} />
      <Destinations packages={displayPackages} categories={categoriesData} />
      <NepalBand fromPrice={nepalFrom} />
      <WhyUs />
      <Testimonials />
    </main>
  );
}
