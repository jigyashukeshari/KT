import mongoose, { Document, Model, Schema, Types } from "mongoose";

export interface IVisitorDay {
  date: string; // "YYYY-MM-DD"
  visits: number;
  mobile: number;
  desktop: number;
  uniqueIPs: string[];
}

export interface IVisitorDayDocument extends IVisitorDay, Document {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const visitorDaySchema = new Schema<IVisitorDayDocument>(
  {
    date: {
      type: String,
      required: true,
      unique: true,
      index: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    visits: { type: Number, default: 0 },
    mobile: { type: Number, default: 0 },
    desktop: { type: Number, default: 0 },
    uniqueIPs: { type: [String], default: [] },
  },
  { timestamps: true },
);

const VisitorDay: Model<IVisitorDayDocument> =
  mongoose.models.VisitorDay ||
  mongoose.model<IVisitorDayDocument>("VisitorDay", visitorDaySchema);

export default VisitorDay;
