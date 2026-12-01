import { NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { requireAuth } from "@/lib/middleware/auth.middleware";
import { getApplications } from "../../../../../lib/services/career-service";

// GET /api/careers/applications/export — protected, CSV export
async function handleExportApplications(): Promise<NextResponse> {
  try {
    const applications = await getApplications();

    const headers = [
      "ID",
      "Job Title",
      "Applicant Name",
      "Email",
      "Phone",
      "Resume Link",
      "Cover Letter",
      "Status",
      "Applied Date",
    ];

    const escape = (val: string | undefined | null): string => {
      const str = val ?? "";
      // Wrap in quotes and escape inner quotes for CSV
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows = applications.map((app) => [
      escape(app.id),
      escape(app.jobTitle),
      escape(app.applicantName),
      escape(app.email),
      escape(app.phone),
      escape(app.resumeLink),
      escape(app.coverLetter),
      escape(app.status),
      escape(new Date(app.appliedDate).toLocaleString("en-IN")),
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    return secureJsonResponse({ success: true, data: csv });
  } catch (error) {
    console.error("GET /api/careers/applications/export error:", error);
    return secureErrorResponse("Failed to export applications", 500);
  }
}

export const GET = withCORS(requireAuth(handleExportApplications));
