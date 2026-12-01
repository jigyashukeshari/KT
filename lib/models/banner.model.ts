import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type BannerDeviceType = "desktop" | "tablet" | "mobile";
export type BannerStatus = "active" | "inactive";

export interface IBanner {
  title: string;
  subtitle?: string;
  deviceType: BannerDeviceType;
  image: string;
  link?: string;
  linkText?: string;
  order: number;
  status: BannerStatus;
  startDate?: Date;
  endDate?: Date;
  clickCount: number;
  impressionCount: number;
  createdBy?: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IBannerDocument extends IBanner, Document {
  _id: Types.ObjectId;
}

const bannerSchema = new Schema<IBannerDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    subtitle: {
      type: String,
      trim: true,
      maxlength: 200,
    },
    deviceType: {
      type: String,
      enum: ["desktop", "tablet", "mobile"],
      required: true,
      index: true,
    },
    image: {
      type: String,
      required: true,
      ref: "Media",
      index: true,
    },
    link: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    linkText: {
      type: String,
      trim: true,
      maxlength: 80,
    },
    order: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
      index: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
    },
    startDate: {
      type: Date,
      default: undefined,
      index: true,
    },
    endDate: {
      type: Date,
      default: undefined,
      index: true,
    },
    clickCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    impressionCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    createdBy: {
      type: String,
      ref: "Admin",
      index: true,
    },
    updatedBy: {
      type: String,
      ref: "Admin",
    },
  },
  {
    timestamps: true,
    collection: "banners",
  },
);

bannerSchema.index({ status: 1, deviceType: 1, order: 1 });
bannerSchema.index({ startDate: 1, endDate: 1 });

const Banner: Model<IBannerDocument> =
  mongoose.models.Banner ||
  mongoose.model<IBannerDocument>("Banner", bannerSchema);

export default Banner;
