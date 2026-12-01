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
  getJobs,
  createJob,
} from "../../../../lib/services/career-service";
import { JobStatus } from "@/types/career";

const VALID_STATUSES: JobStatus[] = ["active", "closed", "draft"];

// GET /api/careers/jobs — public, list jobs (default: active only)
async function handleGetJobs(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") as JobStatus | null;
    const search = (searchParams.get("search") || "").trim();

    const jobs = await getJobs({
      status:
        status && VALID_STATUSES.includes(status) ? status : undefined,
      search: search || undefined,
    });

    return secureJsonResponse({ success: true, data: jobs, total: jobs.length });
  } catch (error) {
    console.error("GET /api/careers/jobs error:", error);
    return secureErrorResponse("Failed to fetch jobs", 500);
  }
}

// POST /api/careers/jobs — protected, create job
async function handleCreateJob(
  request: AuthenticatedRequest,
): Promise<NextResponse> {
  try {
    const body = await request.json();

    const {
      title,
      department,
      location,
      type,
      description,
      requirements,
      salary,
      experience,
      openings,
      expiresAt,
      status,
    } = body;

    if (!title?.trim()) return secureErrorResponse("title is required", 400);
    if (!department?.trim()) return secureErrorResponse("department is required", 400);
    if (!location?.trim()) return secureErrorResponse("location is required", 400);
    if (!type) return secureErrorResponse("type is required", 400);
    if (!description?.trim()) return secureErrorResponse("description is required", 400);

    const VALID_TYPES = ["Full-time", "Part-time", "Remote", "Contract", "Internship"];
    if (!VALID_TYPES.includes(type)) {
      return secureErrorResponse(`type must be one of: ${VALID_TYPES.join(", ")}`, 400);
    }

    const parsedRequirements: string[] = Array.isArray(requirements)
      ? requirements
      : typeof requirements === "string"
        ? requirements.split("\n").filter(Boolean)
        : [];

    const job = await createJob({
      title,
      department,
      location,
      type,
      description,
      requirements: parsedRequirements,
      salary: salary || undefined,
      experience: experience || undefined,
      openings: openings ? Number(openings) : 1,
      expiresAt: expiresAt || undefined,
      status:
        status && VALID_STATUSES.includes(status as JobStatus)
          ? (status as JobStatus)
          : "active",
    });

    return secureJsonResponse({ success: true, data: job }, { status: 201 });
  } catch (error) {
    console.error("POST /api/careers/jobs error:", error);
    return secureErrorResponse("Failed to create job", 500);
  }
}

export const GET = withCORS(handleGetJobs);
export const POST = withCORS(requireAuth(handleCreateJob));
