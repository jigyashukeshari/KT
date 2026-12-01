import type { Package } from "@/types/package";
import { formatINR } from "@/lib/utils";
import { isAboutNepal, stripHtml } from "@/lib/seo";

const SMALL_WORDS = new Set(["a", "an", "and", "at", "by", "for", "from", "in", "of", "on", "or", "the", "to", "via", "with"]);

/**
 * Day titles are often typed in capitals ("ARRIVAL AND OVERNIGHT STAY IN KATHMANDU").
 * Shows them in title case; titles that already use mixed case are left alone.
 */
export function readableTitle(text: string): string {
  const clean = stripHtml(text);
  const letters = clean.replace(/[^a-z]/gi, "");
  if (!letters || letters !== letters.toUpperCase()) return clean;
  return clean
    .toLowerCase()
    .split(/(\s+)/)
    .map((word, i) => (i > 0 && SMALL_WORDS.has(word) ? word : word.replace(/^[a-z]/, (c) => c.toUpperCase())))
    .join("")
    .replace(/\b(a\/c|ac)\b/gi, "A/C");
}

export interface TripFact {
  label: string;
  value: string;
}

/**
 * "Trip at a glance" facts, derived only from the package's own data so they
 * can never claim something the itinerary or inclusions don't say.
 */
export function tripFacts(pkg: Package): TripFact[] {
  const facts: TripFact[] = [];
  if (pkg.duration) facts.push({ label: "Duration", value: pkg.duration.replace(/\s*\/\s*/g, " / ") });

  // Nights per place, from "overnight stay in X" in the day titles
  const nights = new Map<string, number>();
  for (const day of pkg.itinerary ?? []) {
    const match = stripHtml(day.title).match(/overnight stay in ([a-z][a-z .'-]*)/i);
    if (!match) continue;
    const place = readableTitle(match[1].trim().toUpperCase()).replace(/\s+(Hotel|City)$/i, "");
    nights.set(place, (nights.get(place) ?? 0) + 1);
  }
  if (nights.size > 0) {
    facts.push({ label: "Route", value: [...nights].map(([place, n]) => `${place} ${n}N`).join(" · ") });
  } else if (pkg.destination) {
    facts.push({ label: "Destination", value: pkg.destination });
  }

  const inclusions = (pkg.inclusions ?? []).join(" ").toLowerCase();
  if (/accommodation|hotel|stay|resort|camp/.test(inclusions)) facts.push({ label: "Stay", value: "Hotels included" });
  const meals = ["breakfast", "lunch", "dinner"].filter((m) => inclusions.includes(m));
  if (meals.length) {
    const named = meals.map((m) => m[0].toUpperCase() + m.slice(1));
    facts.push({ label: "Meals", value: named.length > 1 ? `${named.slice(0, -1).join(", ")} & ${named.at(-1)}` : named[0] });
  }
  if (/vehicle|cab|transport|transfer|car|taxi|pickup|pick-up/.test(inclusions)) {
    facts.push({ label: "Transport", value: /a\/c|\bac\b/.test(inclusions) ? "A/C vehicle" : "Transfers included" });
  }
  if (pkg.price) facts.push({ label: "Price", value: `From ${formatINR(pkg.price)} per person` });
  return facts;
}

export interface Faq {
  question: string;
  answer: string;
}

/** FAQs built from the package data plus a few booking answers that apply to every trip. */
export function packageFaqs(pkg: Package): Faq[] {
  const faqs: Faq[] = [];
  const list = (items: string[]) => items.map((i) => stripHtml(i).replace(/\.$/, "")).join("; ") + ".";

  if (pkg.inclusions?.length) {
    faqs.push({ question: `What is included in the ${pkg.title} package?`, answer: list(pkg.inclusions) });
  }
  if (pkg.exclusions?.length) {
    faqs.push({ question: "What is not included?", answer: list(pkg.exclusions) });
  }
  if (pkg.price) {
    faqs.push({
      question: `How much does the ${pkg.title} tour cost?`,
      answer: `Prices start from ${formatINR(pkg.price)} per person for ${pkg.duration || "the listed duration"}. The final price depends on your dates, hotel category and group size. Message us for an exact quote.`,
    });
  }
  faqs.push({
    question: "Can the itinerary be changed?",
    answer: "Yes. Tell us your dates, starting city and preferences on WhatsApp, and our team will adjust the plan and send you an updated price.",
  });
  if (isAboutNepal(pkg.title, pkg.slug, pkg.destination)) {
    faqs.push({
      question: "Do Indians need a passport or visa for this Nepal trip?",
      answer: "Indian citizens don't need a visa for Nepal. Carry a valid passport or Voter ID; Aadhaar is not accepted as travel ID.",
    });
  }
  faqs.push({
    question: "How do I book this trip?",
    answer: "Tap Book on WhatsApp or send an enquiry. We'll confirm availability and the price for your dates. No payment is needed to get an itinerary.",
  });
  return faqs;
}
