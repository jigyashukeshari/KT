import type { Metadata } from "next";
import { Poppins, Inter } from "next/font/google"; // already imported
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/ui/WhatsAppFloat";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { Analytics } from "@/components/analytics/Analytics";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAllCategoriesAction } from "@/app/actions/package-actions";
import {
  SITE_NAME,
  SITE_URL,
  TWITTER_HANDLE,
  DEFAULT_OG_IMAGE,
  organizationJsonLd,
} from "@/lib/seo";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const DEFAULT_TITLE = `${SITE_NAME} | Nepal, Char Dham & Kashmir Tour Packages`;
const DEFAULT_DESCRIPTION =
  "Tour packages for Nepal, Char Dham, Kashmir, Manali and Jim Corbett, plus hotel, train and flight booking. Offices in Gurugram and Raxaul. Call +91 8083721771.";

export const metadata: Metadata = {
  // Google Search Console ownership check (HTML-tag method). Set GOOGLE_SITE_VERIFICATION in Vercel.
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    site: TWITTER_HANDLE,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Footer category links render on the server, so they never show a "Loading" state
  const categories = await getAllCategoriesAction();
  return (
    <html lang="en" className={`${poppins.variable} ${inter.variable}`}>
      <body>
        <JsonLd data={organizationJsonLd()} />
        <MotionProvider>
          <Navbar />
          {children}
          <Footer initialCategories={categories} />
        </MotionProvider>
        <WhatsAppFloat />
        <Analytics />
      </body>
    </html>
  );
}
