/**
 * Site Configuration Types
 * TypeScript interfaces for site-config.json
 */

export interface SiteConfig {
  website: {
    name: string;
    tagline: string;
    description: string;
    foundedYear: string;
    registrationNumber: string;
  };
  contact: {
    email: string;
    phone: string;
    whatsapp: string;
    address: {
      street: string;
      city: string;
      state: string;
      country: string;
      pincode: string;
    };
    businessHours: {
      weekdays: string;
      saturday: string;
      sunday: string;
    };
  };
  social: {
    facebook: string;
    instagram: string;
    twitter: string;
    linkedin: string;
    youtube: string;
  };
  meta: {
    keywords: string;
    author: string;
    ogType: string;
    ogImage: string;
    twitterCard: string;
    twitterSite: string;
  };
  assets: {
    logo: string;
    logoLight: string;
    logoDark: string;
    favicon: string;
    appleTouchIcon: string;
  };
  features: {
    packageCategories: string[];
    services: string[];
    destinations: {
      international: string[];
      domestic: string[];
    };
  };
  legal: {
    termsUrl: string;
    privacyUrl: string;
    cancellationUrl: string;
    companyName: string;
    gstNumber: string;
  };
  payment: {
    acceptedMethods: string[];
    currency: string;
    currencySymbol: string;
  };
  seo: {
    defaultTitle: string;
    titleTemplate: string;
    defaultDescription: string;
    defaultOgImage: string;
    siteUrl: string;
  };
}
