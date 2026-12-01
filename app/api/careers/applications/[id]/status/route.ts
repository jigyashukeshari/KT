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
import { updateApplicationStatus } from "../../../../../../lib/services/career-service";
import { ApplicationStatus } from "@/types/career";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VALID_STATUSES: ApplicationStatus[] = [
  "new",
  "reviewed",
  "shortlisted",
  "rejected",
  "hired",
];

// PATCH /api/careers/applications/[id]/status — protected
async function handleUpdateApplicationStatus(
  request: AuthenticatedRequest,
  context: RouteContext,
): Promise<NextResponse> {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { status } = body;

    if (!status) return secureErrorResponse("status is required", 400);
    if (!VALID_STATUSES.includes(status as ApplicationStatus)) {
      return secureErrorResponse(
        `status must be one of: ${VALID_STATUSES.join(", ")}`,
        400,
      );
    }

    await updateApplicationStatus(id, status as ApplicationStatus);

    return secureJsonResponse({
      success: true,
      message: "Application status updated",
    });
  } catch (error) {
    console.error("PATCH /api/careers/applications/[id]/status error:", error);
    return secureErrorResponse("Failed to update application status", 500);
  }
}

export const PATCH = withCORS(requireAuth(handleUpdateApplicationStatus));
