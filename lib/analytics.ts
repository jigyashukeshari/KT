/**
 * Conversion tracking for Google Analytics 4 and Meta Pixel.
 * Both stay switched off until their IDs are set:
 *   NEXT_PUBLIC_GA_ID          e.g. G-XXXXXXXXXX
 *   NEXT_PUBLIC_META_PIXEL_ID  e.g. 1234567890
 */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";

type Params = Record<string, string | number | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

/** Sends one event to every configured tool. Safe to call when none are set up. */
export function track(event: "whatsapp_click" | "phone_click" | "email_click" | "generate_lead", params: Params = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", event, params);
  if (!window.fbq) return;
  // Map to Meta's standard events so they can be used for ad optimisation
  if (event === "generate_lead") window.fbq("track", "Lead", params);
  else window.fbq("track", "Contact", { method: event.replace("_click", ""), ...params });
}
