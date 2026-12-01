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
import { updateJob } from "../../../../../../lib/services/career-service";
import { JobStatus } from "@/types/career";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VALID_STATUSES: JobStatus[] = ["active", "closed", "draft"];

// PATCH /api/careers/jobs/[id]/status — protected
async function handleToggleJobStatus(
  request: AuthenticatedRequest,
  context: RouteContext,
): Promise<NextResponse> {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { status } = body;

    if (!status) return secureErrorResponse("status is required", 400);
    if (!VALID_STATUSES.includes(status as JobStatus)) {
      return secureErrorResponse(
        `status must be one of: ${VALID_STATUSES.join(", ")}`,
        400,
      );
    }

    const updated = await updateJob(id, { status: status as JobStatus });
    if (!updated) return secureErrorResponse("Job not found", 404);

    return secureJsonResponse({ success: true, data: updated });
  } catch (error) {
    console.error("PATCH /api/careers/jobs/[id]/status error:", error);
    return secureErrorResponse("Failed to update job status", 500);
  }
}

export const PATCH = withCORS(requireAuth(handleToggleJobStatus));
