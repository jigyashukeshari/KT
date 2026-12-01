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
  getEnquiryById,
  deleteEnquiry,
} from "../../../../lib/services/enquiry-service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

async function handleGetEnquiry(
  request: AuthenticatedRequest,
  { params }: RouteParams,
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const enquiry = await getEnquiryById(id);

    if (!enquiry) {
      return secureErrorResponse("Enquiry not found", 404);
    }

    return secureJsonResponse({
      success: true,
      data: enquiry,
    });
  } catch (error) {
    console.error("Get enquiry API error:", error);
    return secureErrorResponse("Failed to fetch enquiry", 500);
  }
}

async function handleDeleteEnquiry(
  request: AuthenticatedRequest,
  { params }: RouteParams,
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const enquiry = await getEnquiryById(id);

    if (!enquiry) {
      return secureErrorResponse("Enquiry not found", 404);
    }

    await deleteEnquiry(id);

    return secureJsonResponse({
      success: true,
      message: "Enquiry deleted successfully",
    });
  } catch (error) {
    console.error("Delete enquiry API error:", error);
    return secureErrorResponse("Failed to delete enquiry", 500);
  }
}

export const GET = withCORS(
  requireAuth(
    async (request: AuthenticatedRequest, routeParams: RouteParams) =>
      handleGetEnquiry(request, routeParams),
  ),
);

export const DELETE = withCORS(
  requireAuth(
    async (request: AuthenticatedRequest, routeParams: RouteParams) =>
      handleDeleteEnquiry(request, routeParams),
  ),
);
