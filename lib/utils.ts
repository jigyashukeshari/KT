import { type ClassValue, clsx } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * next/image can only optimize Cloudinary URLs and static files in /public.
 * Media-API redirects and other hosts must be passed through unoptimized.
 */
export function canOptimizeImage(src: unknown): boolean {
  if (typeof src !== "string") return false;
  if (src.startsWith("https://res.cloudinary.com/")) return true;
  return src.startsWith("/") && !src.startsWith("/api/") && !src.startsWith("//");
}

/** Indian-style rupee amount: 10999 -> "₹10,999". Text that isn't a plain number is shown as-is. */
export function formatINR(value: unknown): string {
  if (value === null || value === undefined || value === "") return "";
  const n = typeof value === "number" ? value : Number(String(value).replace(/,/g, "").trim());
  return Number.isFinite(n) ? `₹${n.toLocaleString("en-IN")}` : `₹${value}`;
}
