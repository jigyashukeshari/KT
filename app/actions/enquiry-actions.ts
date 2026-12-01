/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { revalidatePath } from "next/cache";
import {
  createEnquiry,
  deleteEnquiry,
  getEnquiryById,
  getEnquiries,
  updateEnquiry,
} from "@/lib/services/enquiry-service";

export async function submitEnquiryAction(prevState: any, formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const destination = formData.get("destination") as string;
    const message = formData.get("message") as string;

    // Handle services (could be multiple entries or JSON string)
    const servicesRaw = formData.getAll("services");
    let services: string[] = [];

    if (servicesRaw.length > 0) {
      services = servicesRaw.map((s) => s.toString());
    }

    if (!name || !email || !phone) {
      return { success: false, message: "Please fill in all required fields." };
    }

    await createEnquiry({
      name,
      email,
      phone,
      destination: destination || "Not specified",
      message: message || "",
      services,
      status: "new",
      date: new Date().toISOString(),
    });

    revalidatePath("/admin/enquiries");

    return { success: true, message: "Enquiry submitted successfully!" };
  } catch (error: any) {
    console.error("Failed to submit enquiry:", error);
    return {
      success: false,
      message: "Failed to submit enquiry. Please try again.",
    };
  }
}

export async function deleteEnquiryAction(id: string) {
  try {
    await deleteEnquiry(id);

    revalidatePath("/admin/enquiries");
    return { success: true };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

export async function updateEnquiryStatusAction(
  id: string,
  status: string,
) {
  try {
    const enquiry = await getEnquiryById(id);
    if (!enquiry) {
      throw new Error("Enquiry not found");
    }

    await updateEnquiry({
      ...enquiry,
      status: status as any,
    });

    revalidatePath("/admin/enquiries");
    return { success: true };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}

export async function sendEnquiryEmailAction(id: string) {
  try {
    // For email sending, we still need the API route since it has email logic
    const apiBase = process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

    const response = await fetch(`${apiBase}/api/enquiries/${id}/send-email`, {
      method: "POST",
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.error || "Failed to send email");
    }

    return { success: true, message: "Email sent successfully!" };
  } catch (error: any) {
    console.error("Email error:", error);
    return {
      success: false,
      message: "Failed to send email. Check server logs.",
    };
  }
}

export async function exportEnquiriesAction() {
  try {
    const enquiries = await getEnquiries();

    // Define CSV Headers
    const headers = [
      "ID",
      "Name",
      "Email",
      "Phone",
      "Destination",
      "Services",
      "Status",
      "Message",
      "Date",
    ];

    // Map data to CSV rows
    const rows = enquiries.map((e: any) => [
      e.id,
      `"${e.name.replace(/"/g, '""')}"`, // Escape quotes
      e.email,
      e.phone,
      `"${(e.destination || "").replace(/"/g, '""')}"`,
      `"${(e.services?.join(", ") || "").replace(/"/g, '""')}"`,
      e.status,
      `"${(e.message || "").replace(/"/g, '""').replace(/\n/g, " ")}"`, // Escape quotes and newlines
      new Date(e.date).toLocaleDateString(),
    ]);

    // Combine headers and rows
    const csvContent = [
      headers.join(","),
      ...rows.map((r: string[]) => r.join(",")),
    ].join("\n");

    return { success: true, data: csvContent };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}
