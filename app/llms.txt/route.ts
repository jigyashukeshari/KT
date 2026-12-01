import siteConfig from "@/data/site-config.json";
import { getAllPackages } from "@/app/actions/package-actions";
import { getAllBlogsAction } from "@/app/actions/blog-actions";
import { getActiveHotels } from "@/app/actions/hotel-actions";
import { absoluteUrl, clampDescription, hotelPath, NEPAL_HUB_PATH, SITE_NAME } from "@/lib/seo";
import type { Hotel } from "@/types/hotel";

export const revalidate = 3600;

const line = (title: string, path: string, note?: string) =>
  `- [${title}](${absoluteUrl(path)})${note ? `: ${note}` : ""}`;

// Plain-text summary for AI assistants (https://llmstxt.org)
export async function GET() {
  const { website, contact } = siteConfig;
  const [packages, blogs, hotels] = await Promise.all([
    getAllPackages({ status: "published", limit: 1000 }),
    getAllBlogsAction({ status: "published", limit: 1000 }),
    getActiveHotels() as Promise<Hotel[]>,
  ]);

  const address = (a: typeof contact.address) =>
    `${a.street.replace(/,\s*$/, "")}, ${a.city}, ${a.state} ${a.pincode}, ${a.country}`;

  const body = [
    `# ${SITE_NAME}`,
    "",
    `> ${website.description}`,
    "",
    `${SITE_NAME} is a travel agency founded in ${website.foundedYear} with offices in Gurugram (Haryana) and Raxaul (Bihar, on the India–Nepal border). It sells guided tour packages across India and Nepal and books hotels, trains, flights and vehicles.`,
    "",
    "## Contact",
    `- Phone: ${contact.phone}, ${contact.phone2}`,
    `- WhatsApp: ${contact.whatsapp}`,
    `- Email: ${contact.email}`,
    `- Gurugram office: ${address(contact.address)}`,
    `- Raxaul office: ${address(contact.address2)}`,
    `- Hours: Mon–Fri ${contact.businessHours.weekdays}, Sat ${contact.businessHours.saturday}, Sun closed`,
    "",
    "## Destinations",
    line("Nepal tour packages from India", NEPAL_HUB_PATH, "Kathmandu, Pokhara, Chitwan and Lumbini; road trips via the Raxaul–Birgunj border, documents for Indian travellers, best time and FAQs"),
    "",
    "## Tour packages",
    ...packages.map((p) =>
      line(p.title, `/packages/${p.slug}`, [p.duration, p.price ? `from ₹${p.price}` : ""].filter(Boolean).join(", ")),
    ),
    "",
    "## Hotels",
    ...hotels.map((h) => line(h.name, hotelPath(h), h.location)),
    "",
    "## Travel guides",
    ...blogs.map((b) => line(b.title, `/blogs/${b.slug}`, clampDescription(b.metaDescription || b.excerpt))),
    "",
    "## Policies",
    line("Terms and conditions", "/terms"),
    line("Cancellation policy", "/cancellation"),
    line("Privacy policy", "/privacy"),
    line("About us", "/about"),
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
