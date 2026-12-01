import { NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import {
  requireAuth,
} from "@/lib/middleware/auth.middleware";
import { getEnquiries } from "../../../../lib/services/enquiry-service";
import { Enquiry } from "@/types/enquiry";

async function handleExportEnquiries(): Promise<NextResponse> {
  try {
    const enquiries: Enquiry[] = await getEnquiries();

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

    const rows = enquiries.map((e: Enquiry) => [
      e.id,
      `"${e.name.replace(/"/g, '""')}"`,
      e.email,
      e.phone,
      `"${(e.destination || "").replace(/"/g, '""')}"`,
      `"${(e.services?.join(", ") || "").replace(/"/g, '""')}"`,
      e.status,
      `"${(e.message || "").replace(/"/g, '""').replace(/\n/g, " ")}"`,
      new Date(e.date).toISOString(),
    ]);

    const csv = [headers.join(","), ...rows.map((row: string[]) => row.join(","))].join("\n");

    return secureJsonResponse({
      success: true,
      data: csv,
      filename: `enquiries_${new Date().toISOString().slice(0, 10)}.csv`,
    });
  } catch (error) {
    console.error("Export enquiries API error:", error);
    return secureErrorResponse("Failed to export enquiries", 500);
  }
}

export const GET = withCORS(
  requireAuth(async () =>
    handleExportEnquiries(),
  ),
);
