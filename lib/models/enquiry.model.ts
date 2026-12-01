import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type EnquiryStatus = "new" | "contacted" | "pending" | "cold" | "hot" | "warm";

export interface IEnquiry {
  name: string;
  email: string;
  phone: string;
  destination?: string;
  message?: string;
  services?: string[];
  status: EnquiryStatus;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IEnquiryDocument extends IEnquiry, Document {
  _id: Types.ObjectId;
}

const enquirySchema = new Schema<IEnquiryDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
      index: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
      index: true,
    },
    destination: {
      type: String,
      trim: true,
      maxlength: 160,
    },
    message: {
      type: String,
      trim: true,
      maxlength: 5000,
    },
    services: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["new", "contacted", "pending", "cold", "hot", "warm"],
      default: "new",
      index: true,
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "enquiries",
  },
);

enquirySchema.index({ status: 1, date: -1 });
enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ name: "text", email: "text", phone: "text", destination: "text", message: "text" });

const Enquiry: Model<IEnquiryDocument> =
  (mongoose.models.Enquiry as Model<IEnquiryDocument>) ||
  mongoose.model<IEnquiryDocument>("Enquiry", enquirySchema);

export default Enquiry;
