/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Site Configuration Utility
 * Functions to read and access site configuration
 */

import { SiteConfig } from "@/types/site-config";
import siteConfigData from "@/data/site-config.json";

/**
 * Get the complete site configuration
 */
export function getSiteConfig(): SiteConfig {
  return siteConfigData as SiteConfig;
}

/**
 * Get website basic information
 */
export function getWebsiteInfo() {
  return getSiteConfig().website;
}

/**
 * Get contact information
 */
export function getContactInfo() {
  return getSiteConfig().contact;
}

/**
 * Get social media links
 */
export function getSocialLinks() {
  return getSiteConfig().social;
}

/**
 * Get meta tags information
 */
export function getMetaInfo() {
  return getSiteConfig().meta;
}

/**
 * Get asset paths (logos, favicons, etc.)
 */
export function getAssetPaths() {
  return getSiteConfig().assets;
}

/**
 * Get features and categories
 */
export function getFeatures() {
  return getSiteConfig().features;
}

/**
 * Get legal information
 */
export function getLegalInfo() {
  return getSiteConfig().legal;
}

/**
 * Get payment information
 */
export function getPaymentInfo() {
  return getSiteConfig().payment;
}

/**
 * Get SEO defaults
 */
export function getSEODefaults() {
  return getSiteConfig().seo;
}

/**
 * Generate page title with template
 */
export function generatePageTitle(pageTitle?: string): string {
  const seo = getSEODefaults();
  if (!pageTitle) return seo.defaultTitle;
  return seo.titleTemplate.replace("%s", pageTitle);
}

/**
 * Get full address as string
 */
export function getFullAddress(): string {
  const { address } = getContactInfo();
  return `${address.street}, ${address.city}, ${address.state}, ${address.country} - ${address.pincode}`;
}

/**
 * Get config value by path (dot notation)
 * Example: getConfigValue('contact.email')
 */
export function getConfigValue(path: string): any {
  const config = getSiteConfig();
  return path.split(".").reduce((obj: any, key: string) => obj?.[key], config);
}
