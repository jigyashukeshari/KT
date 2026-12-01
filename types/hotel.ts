export interface Hotel {
  id: string;
  name: string;
  location: string;

  // SEO
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[];
  customScripts?: string;

  price: number;
  rating?: number;
  crossPrice?: number;
  description: string;
  image: string; // Main image - Media ID reference
  gallery: string[]; // Room/Property images - Array of Media IDs
  contactNumber: string;

  // Additional Fields
  amenities?: string[];
  roomTypes?: string[];
  bookingUrl?: string;
  directionUrl?: string;
  coordinates?: {
    lat: number;
    lng: number;
    latDirection?: "N" | "S";
    lngDirection?: "E" | "W";
  };
  status?: "active" | "inactive";
  isFeatured?: boolean;
  viewCount?: number;

  // Admin tracking
  createdBy?: string;
  updatedBy?: string;

  createdAt: string;
  updatedAt: string;
}
