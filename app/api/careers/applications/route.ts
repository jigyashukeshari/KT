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
  getApplicationsPaginated,
  createApplication,
} from "../../../../lib/services/career-service";
import { ApplicationStatus } from "@/types/career";

const VALID_STATUSES: ApplicationStatus[] = [
  "new",
  "reviewed",
  "shortlisted",
  "rejected",
  "hired",
];

// GET /api/careers/applications — protected, paginated list with filters
async function handleGetApplications(
  request: AuthenticatedRequest,
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") as ApplicationStatus | null;
    const jobId = searchParams.get("jobId") || undefined;
    const search = (searchParams.get("search") || "").trim();
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(
      100,
      Math.max(1, parseInt(searchParams.get("limit") || "20", 10)),
    );

    const { data, total } = await getApplicationsPaginated({
      status:
        status && VALID_STATUSES.includes(status) ? status : undefined,
      jobId,
      search: search || undefined,
      page,
      limit,
    });

    return secureJsonResponse({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET /api/careers/applications error:", error);
    return secureErrorResponse("Failed to fetch applications", 500);
  }
}

// POST /api/careers/applications — public, submit new application (JSON body)
async function handleSubmitApplication(
  request: NextRequest,
): Promise<NextResponse> {
  try {
    const body = await request.json();

    const { jobId, jobTitle, applicantName, email, phone, resumeLink, coverLetter } =
      body;

    if (!jobId?.trim()) return secureErrorResponse("jobId is required", 400);
    if (!jobTitle?.trim()) return secureErrorResponse("jobTitle is required", 400);
    if (!applicantName?.trim())
      return secureErrorResponse("applicantName is required", 400);
    if (!email?.trim()) return secureErrorResponse("email is required", 400);
    if (!phone?.trim()) return secureErrorResponse("phone is required", 400);

    // Basic email format check
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return secureErrorResponse("Invalid email format", 400);
    }

    const application = await createApplication({
      jobId: jobId.trim(),
      jobTitle: jobTitle.trim(),
      applicantName: applicantName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      resumeLink: resumeLink?.trim() || undefined,
      coverLetter: coverLetter?.trim() || undefined,
    });

    return secureJsonResponse({ success: true, data: application }, { status: 201 });
  } catch (error) {
    console.error("POST /api/careers/applications error:", error);
    return secureErrorResponse("Failed to submit application", 500);
  }
}

export const GET = withCORS(requireAuth(handleGetApplications));
export const POST = withCORS(handleSubmitApplication);
