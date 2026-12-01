import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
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
  getEnquiryById,
  updateEnquiry,
} from "../../../../../lib/services/enquiry-service";
import { Enquiry } from "@/types/enquiry";

interface RouteParams {
  params: Promise<{ id: string }>;
}

const VALID_STATUSES: Enquiry["status"][] = [
  "new",
  "contacted",
  "pending",
  "cold",
  "hot",
  "warm",
];

async function handleUpdateEnquiryStatus(
  request: AuthenticatedRequest,
  { params }: RouteParams,
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const body = await request.json();
    const status = body?.status as Enquiry["status"] | undefined;

    if (!status || !VALID_STATUSES.includes(status)) {
      return secureErrorResponse("Invalid enquiry status", 400);
    }

    const enquiry = await getEnquiryById(id);
    if (!enquiry) {
      return secureErrorResponse("Enquiry not found", 404);
    }

    const updated = { ...enquiry, status };
    await updateEnquiry(updated);

    return secureJsonResponse({
      success: true,
      message: "Enquiry status updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Update enquiry status API error:", error);
    return secureErrorResponse("Failed to update enquiry status", 500);
  }
}

export const PATCH = withCORS(
  requireAuth(
    async (request: NextRequest, routeParams: RouteParams) =>
      handleUpdateEnquiryStatus(request as AuthenticatedRequest, routeParams),
  ),
);
