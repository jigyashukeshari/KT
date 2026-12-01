import mongoose, { Document, Model, Schema, Types } from "mongoose";
import { ApplicationStatus } from "@/types/career";

export interface IApplication {
  jobId: string;           // ObjectId string of the related Job
  jobTitle: string;        // denormalized
  applicantName: string;
  email: string;
  phone: string;
  resumeLink?: string;     // public URL or /uploads/resumes/... path
  coverLetter?: string;
  appliedDate: Date;
  status: ApplicationStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IApplicationDocument extends IApplication, Document {
  _id: Types.ObjectId;
}

const applicationSchema = new Schema<IApplicationDocument>(
  {
    jobId: {
      type: String,
      required: true,
      index: true,
    },
    jobTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    applicantName: {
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
    },
    resumeLink: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    coverLetter: {
      type: String,
      trim: true,
      maxlength: 5000,
    },
    appliedDate: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    status: {
      type: String,
      enum: ["new", "reviewed", "shortlisted", "rejected", "hired"],
      default: "new",
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
  },
  {
    timestamps: true,
    collection: "applications",
  },
);

// Text index for searching applications
applicationSchema.index(
  {
    applicantName: "text",
    email: "text",
    phone: "text",
    jobTitle: "text",
    coverLetter: "text",
  },
  { name: "application_text_search" },
);

// Compound index for per-job application queries
applicationSchema.index({ jobId: 1, appliedDate: -1 });
applicationSchema.index({ status: 1, appliedDate: -1 });

const ApplicationModel: Model<IApplicationDocument> =
  (mongoose.models.Application as Model<IApplicationDocument>) ||
  mongoose.model<IApplicationDocument>("Application", applicationSchema);

export default ApplicationModel;
