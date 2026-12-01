/**
 * Package Model
 * Travel packages with itinerary, media, pricing, and SEO
 */

import mongoose, { Schema, Model } from "mongoose";
import { Document, Types } from "mongoose";

export type PackageStatus = "draft" | "published" | "archived";
export type PackageCategory =
  | "International"
  | "Domestic"
  | "Weekend"
  | "Honeymoon"
  | "Adventure"
  | "Religious"
  | "Custom"
  | string; // Allows custom category values entered by admin

export interface IItineraryDay {
  day: number;
  title: string;
  description: string;
  activities?: string[];
  meals?: ("breakfast" | "lunch" | "dinner")[];
  accommodation?: string;
  image?: string; // Media ID reference
}

export interface IPackage {
  // Basic Info
  title: string;
  slug: string;
  destination: string;

  // Pricing
  price: number;
  originalPrice?: number; // For showing discount
  currency: string;

  // Duration
  duration: string; // e.g., "5 Days / 4 Nights"
  days: number;
  nights: number;

  // Media
  coverImage: string; // Media ID reference
  gallery: string[]; // Array of Media IDs
  video?: string; // YouTube URL or Media ID

  // Content
  overview: string; // Rich text content
  highlights: string[];
  inclusions: string[];
  exclusions: string[];

  // Itinerary
  itinerary: IItineraryDay[];

  // Categorization
  categories: PackageCategory[];
  tags: string[];

  // Features
  isFeatured: boolean;
  isPopular: boolean;
  isBestSeller: boolean;

  // Booking
  availableFrom?: Date;
  availableUntil?: Date;
  maxGroupSize?: number;
  minGroupSize?: number;

  // SEO
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords: string[];
  customScripts?: string; // For tracking pixels etc.

  // PDF
  pdfBrochure?: string; // Media ID for PDF file

  // Status
  status: PackageStatus;
  publishedAt?: Date;

  // Stats
  viewCount: number;
  bookingCount: number;

  // Admin
  createdBy: string; // Admin ID reference
  updatedBy?: string; // Admin ID reference

  createdAt: Date;
  updatedAt: Date;
}

export interface IPackageDocument extends IPackage, Document {
  _id: Types.ObjectId;
}

const itineraryDaySchema = new Schema<IItineraryDay>(
  {
    day: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    activities: {
      type: [String],
      default: [],
    },
    meals: {
      type: [String],
      enum: ["breakfast", "lunch", "dinner"],
      default: [],
    },
    accommodation: {
      type: String,
      trim: true,
    },
    image: {
      type: String,
      ref: "Media",
    },
  },
  { _id: false },
);

const packageSchema = new Schema<IPackageDocument>(
  {
    // Basic Info
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    destination: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    // Pricing
    price: {
      type: Number,
      required: true,
      min: 0,
      index: true,
    },
    originalPrice: {
      type: Number,
      min: 0,
    },
    currency: {
      type: String,
      default: "INR",
      enum: ["INR", "USD", "EUR", "GBP"],
    },

    // Duration
    duration: {
      type: String,
      required: true,
      trim: true,
    },
    days: {
      type: Number,
      required: true,
      min: 1,
    },
    nights: {
      type: Number,
      required: true,
      min: 0,
    },

    // Media
    coverImage: {
      type: String,
      required: true,
      ref: "Media",
    },
    gallery: {
      type: [String],
      default: [],
      ref: "Media",
    },
    video: {
      type: String,
    },

    // Content
    overview: {
      type: String,
      required: true,
    },
    highlights: {
      type: [String],
      default: [],
    },
    inclusions: {
      type: [String],
      default: [],
    },
    exclusions: {
      type: [String],
      default: [],
    },

    // Itinerary
    itinerary: {
      type: [itineraryDaySchema],
      default: [],
    },

    // Categorization — no strict enum so admin can save custom category names
    categories: {
      type: [String],
      default: [],
      index: true,
    },
    tags: {
      type: [String],
      default: [],
    },

    // Features
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPopular: {
      type: Boolean,
      default: false,
      index: true,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Booking
    availableFrom: {
      type: Date,
    },
    availableUntil: {
      type: Date,
    },
    maxGroupSize: {
      type: Number,
      min: 1,
    },
    minGroupSize: {
      type: Number,
      min: 1,
    },

    // SEO — no hard maxlength so admins can write freely;
    // 70/160 char limits are SEO guidelines, not DB rules.
    metaTitle: {
      type: String,
    },
    metaDescription: {
      type: String,
    },
    metaKeywords: {
      type: [String],
      default: [],
    },
    customScripts: {
      type: String,
    },

    // PDF
    pdfBrochure: {
      type: String,
      ref: "Media",
    },

    // Status
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    publishedAt: {
      type: Date,
    },

    // Stats
    viewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    bookingCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Admin
    createdBy: {
      type: String,
      required: true,
      ref: "Admin",
    },
    updatedBy: {
      type: String,
      ref: "Admin",
    },
  },
  {
    timestamps: true,
    collection: "packages",
  },
);

// Indexes for better query performance
packageSchema.index({ slug: 1, status: 1 });
packageSchema.index({ destination: 1, status: 1 });
packageSchema.index({ price: 1, status: 1 });
packageSchema.index({ categories: 1, status: 1 });
packageSchema.index({ isFeatured: 1, status: 1 });
packageSchema.index({ tags: 1 });
packageSchema.index({ createdAt: -1 });
packageSchema.index({ title: "text", destination: "text", overview: "text" });

// Virtual for discount percentage
packageSchema.virtual("discountPercentage").get(function () {
  if (this.originalPrice && this.originalPrice > this.price) {
    return Math.round(
      ((this.originalPrice - this.price) / this.originalPrice) * 100,
    );
  }
  return 0;
});

// Virtual for price per day
packageSchema.virtual("pricePerDay").get(function () {
  return this.days > 0 ? Math.round(this.price / this.days) : this.price;
});

// Method to increment view count
packageSchema.methods.incrementViews = function () {
  this.viewCount += 1;
  return this.save();
};

// Method to increment booking count
packageSchema.methods.incrementBookings = function () {
  this.bookingCount += 1;
  return this.save();
};

// Static method to find published packages
packageSchema.statics.findPublished = function (
  filters: Record<string, unknown> = {},
) {
  return this.find({ ...filters, status: "published" }).sort({ createdAt: -1 });
};

// Static method to find featured packages
packageSchema.statics.findFeatured = function (limit: number = 6) {
  return this.find({ status: "published", isFeatured: true })
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Pre-save hook to auto-generate slug if not provided
packageSchema.pre("save", function () {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  // Set publishedAt when status changes to published
  if (
    this.isModified("status") &&
    this.status === "published" &&
    !this.publishedAt
  ) {
    this.publishedAt = new Date();
  }
});

// Ensure virtuals are included in JSON
packageSchema.set("toJSON", { virtuals: true });
packageSchema.set("toObject", { virtuals: true });

// Create and export the model
const Package: Model<IPackageDocument> =
  mongoose.models.Package ||
  mongoose.model<IPackageDocument>("Package", packageSchema);

export default Package;
