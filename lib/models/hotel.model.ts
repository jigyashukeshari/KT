/**
 * Hotel Model
 * Hotel listings with media references, amenities, and location data
 */

import mongoose, { Schema, Model, Document, Types } from "mongoose";

export type HotelStatus = "active" | "inactive";

export interface ICoordinates {
  lat: number;
  lng: number;
  latDirection?: "N" | "S";
  lngDirection?: "E" | "W";
}

export interface IHotel {
  name: string;
  location: string;

  price: number;
  crossPrice?: number;
  rating?: number;

  description: string;
  image: string; // Media ID reference
  gallery: string[]; // Array of Media IDs

  contactNumber: string;
  amenities?: string[];
  roomTypes?: string[];
  bookingUrl?: string;
  directionUrl?: string;

  coordinates?: ICoordinates;

  status: HotelStatus;
  isFeatured: boolean;

  // SEO
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords: string[];
  customScripts?: string;

  // Stats
  viewCount: number;

  // Admin
  createdBy: string; // Admin ID reference
  updatedBy?: string; // Admin ID reference

  createdAt: Date;
  updatedAt: Date;
}

export interface IHotelDocument extends IHotel, Document {
  _id: Types.ObjectId;
}

const coordinatesSchema = new Schema<ICoordinates>(
  {
    lat: {
      type: Number,
      required: false,
      min: -90,
      max: 90,
    },
    lng: {
      type: Number,
      required: false,
      min: -180,
      max: 180,
    },
    latDirection: {
      type: String,
      enum: ["N", "S"],
      required: false,
    },
    lngDirection: {
      type: String,
      enum: ["E", "W"],
      required: false,
    },
  },
  { _id: false }
);

const hotelSchema = new Schema<IHotelDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 200,
      index: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 200,
      index: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
      index: true,
    },
    crossPrice: {
      type: Number,
      min: 0,
      default: undefined,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: undefined,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },

    image: {
      type: String,
      required: true,
      ref: "Media",
    },
    gallery: {
      type: [String],
      default: [],
      ref: "Media",
    },

    contactNumber: {
      type: String,
      required: true,
      trim: true,
    },
    amenities: {
      type: [String],
      default: [],
    },
    roomTypes: {
      type: [String],
      default: [],
    },
    bookingUrl: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    directionUrl: {
      type: String,
      trim: true,
    },

    coordinates: {
      type: coordinatesSchema,
      default: undefined,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },

    metaTitle: {
      type: String,
      trim: true,
    },
    metaDescription: {
      type: String,
      trim: true,
    },
    metaKeywords: {
      type: [String],
      default: [],
    },
    customScripts: {
      type: String,
      trim: true,
    },

    viewCount: {
      type: Number,
      default: 0,
      min: 0,
    },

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
  }
);

// Indexes for performance
hotelSchema.index({ name: "text", location: "text", description: "text" });
hotelSchema.index({ location: 1, status: 1 });
hotelSchema.index({ price: 1, status: 1 });
hotelSchema.index({ isFeatured: 1, status: 1 });
hotelSchema.index({ rating: -1 });

// Prevent model re-compilation in development
const Hotel: Model<IHotelDocument> =
  mongoose.models.Hotel || mongoose.model<IHotelDocument>("Hotel", hotelSchema);

export default Hotel;
