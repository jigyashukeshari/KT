import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { PackageCard } from "@/components/packages/PackageCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAllPackages } from "@/app/actions/package-actions";
import { getAllBlogsAction } from "@/app/actions/blog-actions";
import siteConfig from "@/data/site-config.json";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  buildMetadata,
  isAboutNepal,
  NEPAL_HUB_PATH,
  organizationRef,
  resolveMediaUrl,
} from "@/lib/seo";
import type { Package } from "@/types/package";
import styles from "./nepal.module.css";

// New Nepal packages and guides added in the admin show up within 10 minutes
export const revalidate = 600;

const PATH = NEPAL_HUB_PATH;

const year = new Date().getFullYear();

export const metadata: Metadata = buildMetadata({
  title: `Nepal Tour Packages from India ${year}`,
  description:
    "Nepal tour packages from India: Kathmandu, Pokhara, Chitwan and Lumbini, by road via Raxaul–Birgunj or by flight. Indian travellers need no visa. Prices, best time and FAQs.",
  path: PATH,
});

function isNepalPackage(p: Package): boolean {
  return isAboutNepal(p.title, p.slug, p.destination, ...(p.tags || []));
}

const PLACES = [
  {
    name: "Kathmandu",
    meta: "Capital · 2–3 days",
    text: "Nepal's capital and the starting point of most tours. Seven UNESCO World Heritage monuments sit inside the Kathmandu Valley.",
    sights: [
      "Pashupatinath Temple, one of the holiest Shiva temples for Hindus",
      "Swayambhunath (the Monkey Temple) and Boudhanath Stupa",
      "Kathmandu, Patan and Bhaktapur Durbar Squares",
      "Thamel for shopping and food",
    ],
  },
  {
    name: "Pokhara",
    meta: "Lakes and mountain views · 2–3 days",
    text: "A lakeside city with close views of the Annapurna range. The Kathmandu–Pokhara drive takes about 6–8 hours; flights take about 25 minutes.",
    sights: [
      "Boating on Phewa Lake",
      "Sunrise over Annapurna and Machhapuchhre from Sarangkot",
      "Davis Falls and Gupteshwor Mahadev Cave",
      "World Peace Pagoda",
    ],
  },
  {
    name: "Chitwan National Park",
    meta: "Wildlife · 2 days",
    text: "Nepal's best-known national park, on the plains near the Indian border. Good to combine with a road trip from Raxaul.",
    sights: ["Jeep and canoe safaris", "One-horned rhinos, deer and birdlife", "Tharu village culture"],
  },
  {
    name: "Lumbini",
    meta: "Pilgrimage · 1 day",
    text: "The birthplace of Gautam Buddha and a UNESCO World Heritage Site, a short drive from the India–Nepal border.",
    sights: ["Maya Devi Temple", "Monasteries built by countries from around the world"],
  },
  {
    name: "Nagarkot",
    meta: "Himalayan sunrise · overnight",
    text: "A hill station about an hour from Kathmandu, known for sunrise views across the Himalayas on clear mornings.",
    sights: ["Sunrise viewpoint", "Easy day hikes to Changu Narayan Temple"],
  },
  {
    name: "Manakamana Temple",
    meta: "On the Kathmandu–Pokhara highway",
    text: "A popular Hindu temple reached by cable car, often visited on the drive between Kathmandu and Pokhara.",
    sights: ["Cable car ride over the Trishuli valley"],
  },
];

const FAQS = [
  {
    q: "Do Indian citizens need a visa or passport to visit Nepal?",
    a: "No visa is needed. Indian citizens can enter Nepal with a valid passport or a Voter ID card issued by the Election Commission of India. Aadhaar is not accepted as a travel document. Rules for children and senior citizens are different, so ask us which ID each traveller should carry.",
  },
  {
    q: "What is the best time to visit Nepal?",
    a: "October to November and March to April. Autumn has the clearest mountain views after the monsoon, and spring is warm with rhododendrons in bloom. June to September is monsoon season, with rain and occasional landslides on mountain roads.",
  },
  {
    q: "How many days are enough for a Nepal trip?",
    a: "Four days covers Kathmandu and its main temples. Six days is enough for Kathmandu and Pokhara. Add two days for Chitwan National Park and one for Lumbini.",
  },
  {
    q: "Can I travel to Nepal by road from India?",
    a: "Yes. The Raxaul (Bihar) – Birgunj crossing is one of the main road routes into Nepal, and Kathmandu is roughly 6–8 hours from the border by road. Keshari Travels has an office in Raxaul, so we can arrange border formalities, transport and hotels from there.",
  },
  {
    q: "Can I take my own car to Nepal?",
    a: "Yes. Indian-registered vehicles need a customs permit (bhansar), issued at the border and charged per day. Carry the vehicle's registration certificate, insurance and your driving licence.",
  },
  {
    q: "Is Indian currency accepted in Nepal?",
    a: "Indian ₹100 notes and coins are widely accepted, but rules on larger Indian notes change, so check before you travel. The Nepalese rupee is pegged to the Indian rupee at about 1.6 NPR to ₹1. ATMs and card payments are available in Kathmandu and Pokhara.",
  },
];

export default async function NepalTourPackagesPage() {
  const [allPackages, allBlogs] = await Promise.all([
    getAllPackages({ status: "published", limit: 1000 }),
    getAllBlogsAction({ status: "published", limit: 1000 }),
  ]);
  const packages = allPackages.filter(isNepalPackage);
  const guides = allBlogs.filter((b) => isAboutNepal(b.title, b.slug));
  const lowestPrice = packages.reduce<number | null>(
    (min, p) => (p.price && (min === null || p.price < min) ? p.price : min),
    null,
  );
  const whatsapp = siteConfig.contact.whatsapp.replace(/[^0-9]/g, "");
  const enquiryText = encodeURIComponent("Hi, I want to plan a Nepal trip. Please share package details.");

  const destinationJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristDestination",
    name: "Nepal",
    url: absoluteUrl(PATH),
    description:
      "Nepal tour packages from India covering Kathmandu, Pokhara, Chitwan, Lumbini and Nagarkot.",
    touristType: ["Pilgrimage", "Honeymoon", "Family", "Adventure", "Wildlife"],
    includesAttraction: PLACES.map((p) => ({ "@type": "TouristAttraction", name: p.name, description: p.text })),
  };

  const packagesJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Nepal tour packages",
    itemListElement: packages.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "TouristTrip",
        name: p.title,
        url: absoluteUrl(`/packages/${p.slug}`),
        provider: organizationRef,
        ...(p.price
          ? { offers: { "@type": "Offer", price: p.price, priceCurrency: p.currency || "INR" } }
          : {}),
      },
    })),
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <main className={styles.page}>
      <JsonLd data={destinationJsonLd} />
      {packages.length > 0 && <JsonLd data={packagesJsonLd} />}
      <JsonLd data={faqJsonLd} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Nepal Tour Packages", path: PATH }])} />

      <section className={styles.hero}>
        <Container>
          <div className={styles.heroInner}>
            <span className={styles.badge}>Nepal · from India</span>
            <h1 className={styles.heroTitle}>Nepal Tour Packages from India</h1>
            <p className={styles.heroText}>
              Temples in Kathmandu, lakes and Himalayan views in Pokhara, rhino safaris in Chitwan and
              Buddha&apos;s birthplace at Lumbini. Keshari Travels plans Nepal trips from our offices in
              Gurugram and in Raxaul, right at the India–Nepal border, so road trips via Birgunj are
              handled by our own team.
            </p>
            <div className={styles.heroActions}>
              <a
                href={`https://wa.me/${whatsapp}?text=${enquiryText}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="secondary" size="lg">
                  Plan my Nepal trip on WhatsApp
                </Button>
              </a>
              <Link href="#packages">
                <Button variant="outline" size="lg" className={styles.heroOutline}>
                  See packages
                </Button>
              </Link>
            </div>
          </div>
          <div className={styles.facts}>
            <div className={styles.fact}>
              <span className={styles.factLabel}>Visa for Indians</span>
              <span className={styles.factValue}>Not needed (passport or Voter ID)</span>
            </div>
            <div className={styles.fact}>
              <span className={styles.factLabel}>Best time</span>
              <span className={styles.factValue}>Oct–Nov, Mar–Apr</span>
            </div>
            <div className={styles.fact}>
              <span className={styles.factLabel}>Ideal length</span>
              <span className={styles.factValue}>4–8 days</span>
            </div>
            <div className={styles.fact}>
              <span className={styles.factLabel}>Packages from</span>
              <span className={styles.factValue}>
                {lowestPrice ? `₹${lowestPrice.toLocaleString("en-IN")} per person` : "On request"}
              </span>
            </div>
          </div>
        </Container>
      </section>

      <Container>
        <section id="packages" className={styles.section}>
          <h2 className={styles.sectionTitle}>Nepal tour packages</h2>
          <p className={styles.lead}>
            Each package includes hotels, transfers and sightseeing with a day-wise itinerary. Every
            trip can be adjusted: start from Delhi, Patna or Raxaul, add Chitwan or Lumbini, or
            upgrade hotels.
          </p>
          {packages.length > 0 ? (
            <div className={styles.packageGrid}>
              {packages.map((p) => (
                <PackageCard
                  key={p.slug}
                  slug={p.slug}
                  title={p.title}
                  image={p.coverImageUrl || resolveMediaUrl(p.coverImage || p.image) || undefined}
                  price={p.price}
                  duration={p.duration}
                  description={p.overview || ""}
                />
              ))}
            </div>
          ) : (
            <p className={styles.lead}>New Nepal packages are coming soon. Message us for a custom plan.</p>
          )}
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Places to visit in Nepal</h2>
          <p className={styles.lead}>
            Most first trips combine Kathmandu and Pokhara. With more time, add Chitwan for wildlife or
            Lumbini for a pilgrimage.
          </p>
          <div className={styles.placeGrid}>
            {PLACES.map((place) => (
              <article key={place.name} className={styles.place}>
                <h3 className={styles.placeName}>{place.name}</h3>
                <p className={styles.placeMeta}>{place.meta}</p>
                <p>{place.text}</p>
                <ul>
                  {place.sights.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Best time to visit Nepal</h2>
          <div className={styles.tableWrap}>
            <table className={styles.seasonTable}>
              <thead>
                <tr>
                  <th>Season</th>
                  <th>Months</th>
                  <th>What to expect</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Autumn (best)</td>
                  <td>October – November</td>
                  <td>Clear skies and the best mountain views. Peak season, so book early.</td>
                </tr>
                <tr>
                  <td>Spring</td>
                  <td>March – April</td>
                  <td>Warm days and rhododendrons in bloom. Some haze over the mountains.</td>
                </tr>
                <tr>
                  <td>Winter</td>
                  <td>December – February</td>
                  <td>Cold mornings and nights, but often clear. Fewer tourists and lower hotel rates.</td>
                </tr>
                <tr>
                  <td>Monsoon</td>
                  <td>June – September</td>
                  <td>Heavy rain, cloudy mountains and occasional landslides on highways.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>How to reach Nepal from India</h2>
          <div className={styles.prose}>
            <h3>By road via Raxaul–Birgunj</h3>
            <p>
              Raxaul in Bihar faces Birgunj across the border and is one of the busiest crossings into
              Nepal. From Birgunj, Kathmandu is roughly 6–8 hours by road. This is the most economical
              route for travellers from Bihar, Uttar Pradesh and Jharkhand, and for groups travelling
              together.
            </p>
            <div className={styles.callout}>
              Our Raxaul office is at {siteConfig.contact.address2.street.replace(/,\s*$/, "")}, close to
              the border. We arrange the crossing, Nepal-registered vehicles and hotels, so you don&apos;t
              have to sort out transport at the border yourself.
            </div>
            <h3>By flight to Kathmandu</h3>
            <p>
              Tribhuvan International Airport in Kathmandu has direct flights from Delhi and other
              Indian cities. The flight from Delhi takes under two hours, which suits short trips.
            </p>
            <h3>Documents for Indian travellers</h3>
            <ul>
              <li>Valid Indian passport, or a Voter ID card issued by the Election Commission of India</li>
              <li>Aadhaar is not accepted as a travel document</li>
              <li>Children and senior citizens have different ID rules; ask us before you travel</li>
              <li>For your own car: registration certificate, insurance, driving licence and a customs permit (bhansar) from the border</li>
            </ul>
          </div>
        </section>

        {guides.length > 0 && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Nepal travel guides</h2>
            <div className={styles.guideList}>
              {guides.map((g) => (
                <Link key={g.slug} href={`/blogs/${g.slug}`} className={styles.guideLink}>
                  {g.title}
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Nepal trip FAQs</h2>
          <div className={styles.faqList}>
            {FAQS.map((f) => (
              <details key={f.q} className={styles.faq}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={styles.cta}>
          <div>
            <h2 className={styles.ctaTitle}>Plan your Nepal trip</h2>
            <p>
              Call {siteConfig.contact.phone} or message us on WhatsApp with your dates, city and group
              size.
            </p>
          </div>
          <a
            href={`https://wa.me/${whatsapp}?text=${enquiryText}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="secondary" size="lg">
              Get a Nepal quote
            </Button>
          </a>
        </section>
      </Container>
    </main>
  );
}
