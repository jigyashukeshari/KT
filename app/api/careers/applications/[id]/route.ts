import { NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import {
  requireAuth,
  AuthenticatedRequest,
} from "@/lib/middleware/auth.middleware";
import {
  getApplicationById,
  updateApplication,
  deleteApplication,
} from "../../../../../lib/services/career-service";
import { ApplicationStatus } from "@/types/career";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET /api/careers/applications/[id] — protected
async function handleGetApplication(
  _request: AuthenticatedRequest,
  context: RouteContext,
): Promise<NextResponse> {
  try {
    const { id } = await context.params;
    const application = await getApplicationById(id);

    if (!application) return secureErrorResponse("Application not found", 404);

    return secureJsonResponse({ success: true, data: application });
  } catch (error) {
    console.error("GET /api/careers/applications/[id] error:", error);
    return secureErrorResponse("Failed to fetch application", 500);
  }
}

// PATCH /api/careers/applications/[id] — protected, update fields + notes
async function handleUpdateApplication(
  request: AuthenticatedRequest,
  context: RouteContext,
): Promise<NextResponse> {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const VALID_STATUSES: ApplicationStatus[] = [
      "new",
      "reviewed",
      "shortlisted",
      "rejected",
      "hired",
    ];

    if (body.status && !VALID_STATUSES.includes(body.status)) {
      return secureErrorResponse(`Invalid status`, 400);
    }

    const updated = await updateApplication(id, {
      applicantName: body.applicantName,
      email: body.email,
      phone: body.phone,
      resumeLink: body.resumeLink,
      coverLetter: body.coverLetter,
      status: body.status,
      notes: body.notes,
    });

    if (!updated) return secureErrorResponse("Application not found", 404);

    return secureJsonResponse({ success: true, data: updated });
  } catch (error) {
    console.error("PATCH /api/careers/applications/[id] error:", error);
    return secureErrorResponse("Failed to update application", 500);
  }
}

// DELETE /api/careers/applications/[id] — protected
async function handleDeleteApplication(
  _request: AuthenticatedRequest,
  context: RouteContext,
): Promise<NextResponse> {
  try {
    const { id } = await context.params;
    const deleted = await deleteApplication(id);

    if (!deleted) return secureErrorResponse("Application not found", 404);

    return secureJsonResponse({ success: true, message: "Application deleted" });
  } catch (error) {
    console.error("DELETE /api/careers/applications/[id] error:", error);
    return secureErrorResponse("Failed to delete application", 500);
  }
}

export const GET = withCORS(requireAuth(handleGetApplication));
export const PATCH = withCORS(requireAuth(handleUpdateApplication));
export const DELETE = withCORS(requireAuth(handleDeleteApplication));
