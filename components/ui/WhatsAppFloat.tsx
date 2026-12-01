"use client";

import { usePathname } from "next/navigation";
import siteConfig from "@/data/site-config.json";
import styles from "./WhatsAppFloat.module.css";

export function WhatsAppFloat() {
  const pathname = usePathname();

  // Hide on all admin routes
  if (pathname?.startsWith("/admin")) return null;

  // Strip all non-digit characters from the number for the wa.me URL
  const cleanNumber = siteConfig.contact.whatsapp.replace(/\D/g, "");
  const href = `https://wa.me/${cleanNumber}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${styles.floatBtn} ${pathname?.startsWith("/packages/") ? styles.hideWithBookingBar : ""}`}
      aria-label="Chat on WhatsApp"
    >
      {/* WhatsApp SVG icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 32 32"
        width="28"
        height="28"
        fill="white"
        aria-hidden="true"
      >
        <path d="M16 0C7.163 0 0 7.163 0 16c0 2.825.738 5.476 2.027 7.788L0 32l8.418-2.004A15.93 15.93 0 0 0 16 32c8.837 0 16-7.163 16-16S24.837 0 16 0zm0 29.333a13.27 13.27 0 0 1-6.767-1.848l-.485-.288-5.003 1.191 1.21-4.864-.316-.5A13.235 13.235 0 0 1 2.667 16C2.667 8.636 8.636 2.667 16 2.667S29.333 8.636 29.333 16 23.364 29.333 16 29.333zm7.27-9.875c-.398-.199-2.354-1.162-2.718-1.293-.365-.133-.63-.199-.896.199-.265.398-1.029 1.293-1.261 1.559-.232.265-.465.298-.863.1-.398-.199-1.682-.62-3.204-1.978-1.184-1.057-1.983-2.362-2.215-2.76-.232-.398-.025-.613.174-.811.179-.178.398-.465.598-.697.199-.232.265-.398.398-.664.133-.265.066-.498-.033-.697-.1-.199-.896-2.16-1.228-2.958-.323-.777-.651-.672-.896-.684l-.764-.013c-.265 0-.697.1-1.062.498-.365.398-1.394 1.362-1.394 3.322s1.427 3.854 1.626 4.12c.199.265 2.808 4.287 6.803 6.015.951.41 1.693.655 2.271.838.954.303 1.823.26 2.51.158.766-.114 2.354-.963 2.686-1.892.332-.929.332-1.726.232-1.892-.099-.166-.365-.265-.763-.464z" />
      </svg>
      <span className={styles.tooltip}>Chat on WhatsApp</span>
    </a>
  );
}
