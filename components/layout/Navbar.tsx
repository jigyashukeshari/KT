/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { hotelPath } from "@/lib/seo";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import styles from "./Navbar.module.css";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [hotels, setHotels] = useState<{ id: string; name: string }[]>([]);
  const pathname = usePathname();

  // HIDE NAVBAR ON ADMIN ROUTES

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    // Fetch categories dynamically
    const fetchCategories = async () => {
      try {
        // Dynamically import to avoid server-client boundary issues if needed,
        // but direct import of server action works in Next.js Client Components.
        const { getAllCategoriesAction } =
          await import("@/app/actions/package-actions");
        const cats = await getAllCategoriesAction();
        setCategories(cats);
      } catch (error) {
        console.error("Failed to fetch categories", error);
      }
    };

    const fetchHotels = async () => {
      try {
        const { getAllHotels } = await import("@/app/actions/hotel-actions");
        const allHotels = await getAllHotels();
        // Map to simpler object for navbar to save bandwidth if object is large,
        // though getAllHotels returns full object.
        setHotels(allHotels.map((h: { id: any; name: any; }) => ({ id: h.id, name: h.name })));
      } catch (error) {
        console.error("Failed to fetch hotels", error);
      }
    };

    fetchCategories();
    fetchHotels();

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Check if we are on home page for transparency effect
  const isHome = pathname === "/";
  const isTransparent = isHome && !scrolled;

  // HIDE NAVBAR ON ADMIN ROUTES
  if (pathname.startsWith("/admin")) return null;

  return (
    <nav
      className={cn(
        styles.navbar,
        isTransparent ? styles.transparent : styles.solid,
      )}
    >
      <Container className={styles.inner}>
        <Link href="/" className={styles.logo} aria-label="Keshari Travels home">
          <Logo className={styles.logoImage} title="" />
        </Link>

        {/* Desktop Menu */}
        <ul className={styles.menu}>
          <li className={styles.menuItem}>
            <Link href="/" className={styles.navLink}>
              Home
            </Link>
          </li>
          <li className={styles.menuItem}>
            <Link href="/hotels" className={styles.navLink}>
              Hotels
            </Link>
            <div className={styles.megaMenu}>
              {hotels.length > 0 ? (
                hotels.slice(0, 3).map((hotel) => (
                  <Link
                    key={hotel.id}
                    href={hotelPath(hotel)}
                    className={styles.megaLink}
                  >
                    {hotel.name}
                  </Link>
                ))
              ) : (
                <span className="px-4 py-2 text-sm text-gray-500">
                  Loading...
                </span>
              )}
              <div className="border-t border-gray-100 mt-2 pt-2">
                <Link
                  href="/hotels"
                  className={styles.megaLink}
                  style={{ fontWeight: 600, color: "var(--accent-primary)" }}
                >
                  View All Hotels
                </Link>
              </div>
            </div>
          </li>
          <li className={styles.menuItem}>
            <Link href="/packages" className={styles.navLink}>
              Packages
            </Link>
            {/* Mega Menu */}
            <div className={styles.megaMenu}>
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <Link
                    key={cat}
                    href={`/packages#${cat}`}
                    className={styles.megaLink}
                  >
                    {cat} Trips
                  </Link>
                ))
              ) : (
                // Fallback loading state or static default
                <>
                  <span className="px-4 py-2 text-sm text-gray-500">
                    Loading...
                  </span>
                </>
              )}
            </div>
          </li>
          <li className={styles.menuItem}>
            <Link href="/blogs" className={styles.navLink}>
              Blogs
            </Link>
          </li>
          <li className={styles.menuItem}>
            <Link href="/about" className={styles.navLink}>
              About
            </Link>
          </li>
          <li className={styles.menuItem}>
            <Link href="/nepal-tour-packages" className={styles.navLink}>
              Nepal Tours
            </Link>
          </li>
        </ul>

        <div className={styles.actions}>
          <Link href="/about#contact">
            <Button variant="primary" size="sm">
              Enquiry Now
            </Button>
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          className={cn(styles.mobileToggle, mobileMenuOpen && styles.mobileToggleOpen)}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-menu"
        >
          {mobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>

        {/* Mobile Menu Overlay */}
        <div
          id="mobile-menu"
          className={cn(
            styles.mobileMenuOverlay,
            mobileMenuOpen && styles.mobileMenuOpen,
          )}
          inert={!mobileMenuOpen}
        >
          <ul className={styles.mobileMenuList}>
            <li>
              <Link
                href="/"
                className={styles.mobileLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/hotels"
                className={styles.mobileLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                Hotels
              </Link>
            </li>
            <li>
              <Link
                href="/packages"
                className={styles.mobileLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                Packages
              </Link>
            </li>
            <li>
              <Link
                href="/blogs"
                className={styles.mobileLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                Blogs
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                className={styles.mobileLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </Link>
            </li>
            <li>
              <Link
                href="/nepal-tour-packages"
                className={styles.mobileLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                Nepal Tours
              </Link>
            </li>
            <li>
              <Link
                href="/about#contact"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Button variant="primary" size="lg" className="w-full">
                  Enquiry Now
                </Button>
              </Link>
            </li>
          </ul>
        </div>
      </Container>
    </nav>
  );
}
