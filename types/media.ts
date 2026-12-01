/**
 * Media Model TypeScript Interface
 * Defines the structure for media/assets in the application
 */

import { Document, Types } from "mongoose";

export type MediaFileType = "image" | "document" | "video";

export type MediaFolder =
  | "banners"
  | "packages"
  | "hotels"
  | "blogs"
  | "documents"
  | "careers"
  | "resumes"
  | "media";

export interface MediaUsage {
  type:
    | "package"
    | "hotel"
    | "blog"
    | "banner"
    | "job"
    | "application"
    | "other";
  id: string;
  field?: string; // e.g., 'coverImage', 'gallery', etc.
}

export interface IMedia {
  cloudinaryId: string;
  cloudinaryUrl: string;
  publicId: string;
  secureUrl: string;
  originalFilename: string;
  filename: string;
  fileType: MediaFileType;
  mimetype: string;
  size: number;
  width?: number;
  height?: number;
  format?: string;
  altText?: string;
  title?: string;
  description?: string;
  tags: string[];
  folder: MediaFolder;
  isActive: boolean;
  usageCount: number;
  usedIn: MediaUsage[];
  uploadedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMediaDocument extends IMedia, Document {
  _id: Types.ObjectId;
}
