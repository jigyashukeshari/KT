import { Types } from "mongoose";
import { ensureDBConnection } from "@/lib/db/connection";
import EnquiryModel, { EnquiryStatus, IEnquiryDocument } from "@/lib/models/enquiry.model";
import { Enquiry } from "@/types/enquiry";

export interface CreateEnquiryParams {
  name: string;
  email: string;
  phone: string;
  destination?: string;
  message?: string;
  services?: string[];
  status?: EnquiryStatus;
  date?: string | Date;
}

function mapEnquiry(doc: IEnquiryDocument): Enquiry {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    phone: doc.phone,
    destination: doc.destination,
    message: doc.message,
    services: doc.services,
    status: doc.status,
    date: doc.date.toISOString(),
  };
}

function sanitizeServices(services?: string[]): string[] {
  if (!Array.isArray(services)) return [];

  return [...new Set(services.map((item) => item.trim()).filter(Boolean))];
}

export async function createEnquiry(params: CreateEnquiryParams): Promise<Enquiry> {
  await ensureDBConnection();

  const enquiryDoc = await EnquiryModel.create({
    name: params.name.trim(),
    email: params.email.trim().toLowerCase(),
    phone: params.phone.trim(),
    destination: params.destination?.trim() || "Not specified",
    message: params.message?.trim() || "",
    services: sanitizeServices(params.services),
    status: params.status || "new",
    date: params.date ? new Date(params.date) : new Date(),
  });

  return mapEnquiry(enquiryDoc);
}

export const getEnquiries = async (): Promise<Enquiry[]> => {
  await ensureDBConnection();

  const docs = await EnquiryModel.find().sort({ date: -1, createdAt: -1 });
  return docs.map((doc) => mapEnquiry(doc));
};

export const getEnquiryById = async (id: string): Promise<Enquiry | undefined> => {
  await ensureDBConnection();

  if (!Types.ObjectId.isValid(id)) {
    return undefined;
  }

  const doc = await EnquiryModel.findById(id);
  return doc ? mapEnquiry(doc) : undefined;
};

export const saveEnquiry = async (enquiry: Enquiry): Promise<void> => {
  await createEnquiry({
    name: enquiry.name,
    email: enquiry.email,
    phone: enquiry.phone,
    destination: enquiry.destination,
    message: enquiry.message,
    services: enquiry.services,
    status: enquiry.status,
    date: enquiry.date,
  });
};

export const updateEnquiry = async (enquiry: Enquiry): Promise<void> => {
  await ensureDBConnection();

  if (!Types.ObjectId.isValid(enquiry.id)) {
    return;
  }

  await EnquiryModel.findByIdAndUpdate(
    enquiry.id,
    {
      $set: {
        name: enquiry.name.trim(),
        email: enquiry.email.trim().toLowerCase(),
        phone: enquiry.phone.trim(),
        destination: enquiry.destination?.trim() || "Not specified",
        message: enquiry.message?.trim() || "",
        services: sanitizeServices(enquiry.services),
        status: enquiry.status,
        date: enquiry.date ? new Date(enquiry.date) : new Date(),
      },
    },
    { runValidators: true },
  );
};

export const deleteEnquiry = async (id: string): Promise<void> => {
  await ensureDBConnection();

  if (!Types.ObjectId.isValid(id)) {
    return;
  }

  await EnquiryModel.findByIdAndDelete(id);
};
