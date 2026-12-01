/**
 * Blog Model
 * Rich blog posts with SEO, media references, and publish workflow
 */

import mongoose, { Schema, Model, Document, Types } from "mongoose";
import { generateSlug } from "@/lib/utils/validation";

export type BlogStatus = "draft" | "published";

export interface IBlog {
  title: string;
  slug: string;
  excerpt: string;
  content: string;

  image: string;
  category: string;
  tags: string[];
  segment?: string;

  metaTitle?: string;
  metaDescription?: string;
  metaKeywords: string[];
  customScripts?: string;

  readingTime: string;
  author: string;

  status: BlogStatus;
  publishedAt?: Date;

  viewCount: number;
  commentsCount: number;

  createdBy: string;
  updatedBy?: string;

  createdAt: Date;
  updatedAt: Date;
}

export interface IBlogDocument extends IBlog, Document {
  _id: Types.ObjectId;
}

const blogSchema = new Schema<IBlogDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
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
    excerpt: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 500,
    },
    content: {
      type: String,
      required: true,
      minlength: 20,
    },

    image: {
      type: String,
      required: true,
      ref: "Media",
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    segment: {
      type: String,
      trim: true,
      maxlength: 120,
    },

    metaTitle: {
      type: String,
      maxlength: 70,
    },
    metaDescription: {
      type: String,
      maxlength: 160,
    },
    metaKeywords: {
      type: [String],
      default: [],
    },
    customScripts: {
      type: String,
    },

    readingTime: {
      type: String,
      default: "1 min read",
    },
    author: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
    publishedAt: {
      type: Date,
      index: true,
    },

    viewCount: {
      type: Number,
      default: 0,
      index: true,
    },
    commentsCount: {
      type: Number,
      default: 0,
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
    collection: "blogs",
  },
);

blogSchema.index({ slug: 1, status: 1 });
blogSchema.index({ category: 1, status: 1 });
blogSchema.index({ createdAt: -1 });
blogSchema.index({ publishedAt: -1 });
blogSchema.index({ title: "text", excerpt: "text", content: "text", tags: "text" });

function calculateReadingTime(content: string): string {
  const plainText = content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = plainText ? plainText.split(" ").length : 0;
  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return `${minutes} min read`;
}

blogSchema.pre("validate", function () {
  if (!this.slug && this.title) {
    this.slug = generateSlug(this.title);
  }

  if (this.content) {
    this.readingTime = calculateReadingTime(this.content);
  }

  if (this.status === "published" && !this.publishedAt) {
    this.publishedAt = new Date();
  }

  if (this.status === "draft") {
    this.publishedAt = undefined;
  }
});

blogSchema.set("toJSON", { virtuals: true });
blogSchema.set("toObject", { virtuals: true });

const Blog: Model<IBlogDocument> =
  (mongoose.models.Blog as Model<IBlogDocument>) ||
  mongoose.model<IBlogDocument>("Blog", blogSchema);

export default Blog;
