import mongoose, { Document, Model, Schema, Types } from "mongoose";
import { JobType, JobStatus } from "@/types/career";

export interface IJob {
  title: string;
  department: string;
  location: string;
  type: JobType;
  description: string;
  requirements: string[];
  salary?: string;
  experience?: string;
  openings?: number;
  expiresAt?: Date;
  postedDate: Date;
  status: JobStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface IJobDocument extends IJob, Document {
  _id: Types.ObjectId;
}

const jobSchema = new Schema<IJobDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
      index: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    type: {
      type: String,
      enum: ["Full-time", "Part-time", "Remote", "Contract", "Internship"],
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000,
    },
    requirements: {
      type: [String],
      default: [],
    },
    salary: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    experience: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    openings: {
      type: Number,
      min: 1,
      default: 1,
    },
    expiresAt: {
      type: Date,
    },
    postedDate: {
      type: Date,
      default: () => new Date(),
      index: true,
    },
    status: {
      type: String,
      enum: ["active", "closed", "draft"],
      default: "active",
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "jobs",
  },
);

// Text index for search
jobSchema.index(
  { title: "text", department: "text", location: "text", description: "text" },
  { name: "job_text_search" },
);

// Compound index for common queries
jobSchema.index({ status: 1, postedDate: -1 });

const JobModel: Model<IJobDocument> =
  (mongoose.models.Job as Model<IJobDocument>) ||
  mongoose.model<IJobDocument>("Job", jobSchema);

export default JobModel;
