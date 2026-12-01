/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Media/Asset Model
 * Centralized media management for all uploads (images, documents, videos)
 */

import mongoose, { Schema, Model } from "mongoose";
import { IMediaDocument } from "@/types/media";

const mediaSchema = new Schema<IMediaDocument>(
  {
    // Cloudinary Information
    cloudinaryId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    cloudinaryUrl: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
      unique: true,
    },
    secureUrl: {
      type: String,
      required: true,
    },

    // File Information
    originalFilename: {
      type: String,
      required: true,
    },
    filename: {
      type: String,
      required: true,
    },
    fileType: {
      type: String,
      enum: ["image", "document", "video"],
      required: true,
      default: "image",
    },
    mimetype: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },

    // Image Specific Properties
    width: {
      type: Number,
    },
    height: {
      type: Number,
    },
    format: {
      type: String,
    },

    // Metadata
    altText: {
      type: String,
      trim: true,
    },
    title: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },

    // Organization
    folder: {
      type: String,
      enum: [
        "banners",
        "packages",
        "hotels",
        "blogs",
        "documents",
        "careers",
        "media",
        "resumes",
      ],
      required: true,
      index: true,
    },

    // Status and Usage Tracking
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    usageCount: {
      type: Number,
      default: 0,
    },
    usedIn: [
      {
        type: {
          type: String,
          enum: [
            "package",
            "hotel",
            "blog",
            "banner",
            "job",
            "application",
            "other",
          ],
          required: true,
        },
        id: {
          type: String,
          required: true,
        },
        field: {
          type: String,
        },
      },
    ],

    // Admin Information
    uploadedBy: {
      type: String,
      ref: "Admin",
    },
  },
  {
    timestamps: true,
    collection: "media",
  },
);

// Indexes for better query performance
mediaSchema.index({ folder: 1, isActive: 1 });
mediaSchema.index({ tags: 1 });
mediaSchema.index({ fileType: 1 });
mediaSchema.index({ createdAt: -1 });
mediaSchema.index({ filename: "text", altText: "text", title: "text" });

// Virtual for thumbnail URL (Cloudinary transformation)
mediaSchema.virtual("thumbnailUrl").get(function () {
  if (this.fileType === "image") {
    return this.cloudinaryUrl.replace(
      "/upload/",
      "/upload/w_300,h_200,c_fill,q_auto,f_auto/",
    );
  }
  return this.cloudinaryUrl;
});

// Virtual for medium size URL
mediaSchema.virtual("mediumUrl").get(function () {
  if (this.fileType === "image") {
    return this.cloudinaryUrl.replace(
      "/upload/",
      "/upload/w_800,h_600,c_limit,q_auto,f_auto/",
    );
  }
  return this.cloudinaryUrl;
});

// Method to increment usage count
mediaSchema.methods.incrementUsage = function (usageInfo: {
  type: string;
  id: string;
  field?: string;
}) {
  this.usageCount += 1;

  // Check if already tracked
  const existingUsage = this.usedIn.find(
    (u: any) =>
      u.type === usageInfo.type &&
      u.id === usageInfo.id &&
      u.field === usageInfo.field,
  );

  if (!existingUsage) {
    this.usedIn.push(usageInfo);
  }

  return this.save();
};

// Method to decrement usage count
mediaSchema.methods.decrementUsage = function (usageInfo: {
  type: string;
  id: string;
  field?: string;
}) {
  if (this.usageCount > 0) {
    this.usageCount -= 1;
  }

  this.usedIn = this.usedIn.filter(
    (u: any) =>
      !(
        u.type === usageInfo.type &&
        u.id === usageInfo.id &&
        u.field === usageInfo.field
      ),
  );

  return this.save();
};

// Static method to find unused media
mediaSchema.statics.findUnused = function () {
  return this.find({ usageCount: 0 });
};

// Static method to find by folder
mediaSchema.statics.findByFolder = function (folder: string) {
  return this.find({ folder, isActive: true }).sort({ createdAt: -1 });
};

// Pre-remove hook to prevent deletion if media is in use
mediaSchema.pre(
  "deleteOne",
  { document: true, query: false },
  async function () {
    if (this.usageCount > 0) {
      throw new Error("Cannot delete media that is currently in use");
    }
  },
);

// Ensure virtuals are included in JSON
mediaSchema.set("toJSON", { virtuals: true });
mediaSchema.set("toObject", { virtuals: true });

// Create and export the model
const Media: Model<IMediaDocument> =
  mongoose.models.Media || mongoose.model<IMediaDocument>("Media", mediaSchema);

export default Media;
