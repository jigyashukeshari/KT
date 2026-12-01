"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container } from "@/components/ui/Container";
import styles from "./Footer.module.css";
import {
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  Youtube,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";

import siteConfig from "@/data/site-config.json" assert { type: "json" };
import { Logo } from "@/components/brand/Logo";

export function Footer({ initialCategories = [] }: { initialCategories?: string[] }) {
  const pathname = usePathname();
  const [categories, setCategories] = React.useState<string[]>(initialCategories);

  React.useEffect(() => {
    // Categories normally arrive from the server; only fetch if they didn't
    if (initialCategories.length > 0) return;
    const fetchCategories = async () => {
      try {
        const { getAllCategoriesAction } =
          await import("@/app/actions/package-actions");
        const cats = await getAllCategoriesAction();
        setCategories(cats);
      } catch (error) {
        console.error("Failed to fetch categories", error);
      }
    };
    fetchCategories();
  }, [initialCategories.length]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className={styles.footer}>
      <div className={styles.bgImage} />

      <Container>
        <div className={styles.content}>
          {/* Brand Column */}
          <div className={styles.column}>
            <Link href="/" className={styles.logo} aria-label="Keshari Travels home">
              <Logo className={styles.logoSvg} title="" />
            </Link>
            {/* <p className={styles.description}>
              Crafting premium travel experiences for the modern explorer.
              Discover the world with confidence and style.
            </p> */}
            <p className={styles.description}>
              {siteConfig.website.description2}
            </p>
            <div className={styles.socials}>
              <Link
                href= {siteConfig.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialIcon}
                aria-label="Facebook"
              >
                <Facebook size={20} />
              </Link>
              <Link
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialIcon}
                aria-label="Instagram"
              >
                <Instagram size={20} />
              </Link>
              <Link
                href={siteConfig.social.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialIcon}
                aria-label="X"
              >
                <Twitter size={20} />
              </Link>
              <Link
                href={siteConfig.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialIcon}
                aria-label="LinkedIn"
              >
                <Linkedin size={20} />
              </Link>
              <Link
                href={siteConfig.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialIcon}
                aria-label="YouTube"
              >
                <Youtube size={20} />
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div className={styles.column}>
            <h3 className={styles.heading}>Quick Links</h3>
            <ul className={styles.links}>
              <li>
                <Link href="/" className={styles.link}>
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className={styles.link}>
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/blogs" className={styles.link}>
                  Travel Blogs
                </Link>
              </li>
              <li>
                <Link href="/career" className={styles.link}>
                  Careers
                </Link>
              </li>
              <li>
                <Link href="/about#contact" className={styles.link}>
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Packages */}
          <div className={styles.column}>
            <h3 className={styles.heading}>Packages</h3>
            <ul className={styles.links}>
              {categories.slice(0, 5).map((cat) => (
                <li key={cat}>
                  <Link href={`/packages#${cat}`} className={styles.link}>
                    {cat} Trips
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/nepal-tour-packages" className={styles.link}>
                  Nepal Tour Packages
                </Link>
              </li>
              <li>
                <Link
                  href="/packages"
                  className={styles.link}
                  style={{ color: "var(--accent-secondary)" }}
                >
                  View All Packages
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className={styles.column}>
            <h3 className={styles.heading}>Contact</h3>
            <div className={styles.contactItem}>
              <MapPin
                size={20}
                className="shrink-0 text-(--accent-secondary)"
              />
              <span>
                {siteConfig.contact.address.street} {siteConfig.contact.address.city},{" "}
                {siteConfig.contact.address.state} {siteConfig.contact.address.pincode}
              </span>
            </div>
            <div className={styles.contactItem}>
              <MapPin
                size={20}
                className="shrink-0 text-(--accent-secondary)"
              />
              <span>
                {siteConfig.contact.address2.street} {siteConfig.contact.address2.city},{" "}
                {siteConfig.contact.address2.state} {siteConfig.contact.address2.pincode}
              </span>
            </div>
            <div className={styles.contactItem}>
              <Phone
                size={20}
                className="shrink-0 text-(--accent-secondary)"
              />
              <span><a href={`tel:${siteConfig.contact.phone}`}>{siteConfig.contact.phone}</a></span>
            </div>
            <div className={styles.contactItem}>
              <Mail
                size={20}
                className="shrink-0 text-(--accent-secondary)"
              />
              <span><a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a></span>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>
            &copy; {new Date().getFullYear()}{" "}
            <Link href="/" className="hover:text-white transition-colors">
              Keshari Travels
            </Link>
            . All rights reserved. | Powered by{" "}
            <a
              href="https://www.techservenexus.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Techserve Nexus
            </a>
          </p>
          <div className="flex gap-6">
            <Link
              href={siteConfig.legal.privacyUrl}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </Link>
            <Link href={siteConfig.legal.termsUrl} className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link
              href={siteConfig.legal.cancellationUrl}
              className="hover:text-white transition-colors"
            >
              Cancellation Policy
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
