import { NextRequest, NextResponse } from "next/server";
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
  getJobById,
  updateJob,
  deleteJob,
} from "../../../../../lib/services/career-service";
import { JobStatus } from "@/types/career";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET /api/careers/jobs/[id] — public
async function handleGetJob(
  _request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  try {
    const { id } = await context.params;
    const job = await getJobById(id);

    if (!job) return secureErrorResponse("Job not found", 404);

    return secureJsonResponse({ success: true, data: job });
  } catch (error) {
    console.error("GET /api/careers/jobs/[id] error:", error);
    return secureErrorResponse("Failed to fetch job", 500);
  }
}

// PATCH /api/careers/jobs/[id] — protected, update job
async function handleUpdateJob(
  request: AuthenticatedRequest,
  context: RouteContext,
): Promise<NextResponse> {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const VALID_TYPES = ["Full-time", "Part-time", "Remote", "Contract", "Internship"];
    const VALID_STATUSES: JobStatus[] = ["active", "closed", "draft"];

    if (body.type && !VALID_TYPES.includes(body.type)) {
      return secureErrorResponse(`Invalid type`, 400);
    }
    if (body.status && !VALID_STATUSES.includes(body.status)) {
      return secureErrorResponse(`Invalid status`, 400);
    }

    const updated = await updateJob(id, {
      title: body.title,
      department: body.department,
      location: body.location,
      type: body.type,
      description: body.description,
      requirements: Array.isArray(body.requirements)
        ? body.requirements
        : undefined,
      salary: body.salary,
      experience: body.experience,
      openings: body.openings !== undefined ? Number(body.openings) : undefined,
      expiresAt: body.expiresAt,
      status: body.status,
    });

    if (!updated) return secureErrorResponse("Job not found", 404);

    return secureJsonResponse({ success: true, data: updated });
  } catch (error) {
    console.error("PATCH /api/careers/jobs/[id] error:", error);
    return secureErrorResponse("Failed to update job", 500);
  }
}

// DELETE /api/careers/jobs/[id] — protected
async function handleDeleteJob(
  _request: AuthenticatedRequest,
  context: RouteContext,
): Promise<NextResponse> {
  try {
    const { id } = await context.params;
    const deleted = await deleteJob(id);

    if (!deleted) return secureErrorResponse("Job not found", 404);

    return secureJsonResponse({ success: true, message: "Job deleted" });
  } catch (error) {
    console.error("DELETE /api/careers/jobs/[id] error:", error);
    return secureErrorResponse("Failed to delete job", 500);
  }
}

export const GET = withCORS(handleGetJob);
export const PATCH = withCORS(requireAuth(handleUpdateJob));
export const DELETE = withCORS(requireAuth(handleDeleteJob));
