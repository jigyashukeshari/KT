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
import { getEnquiryById } from "../../../../../lib/services/enquiry-service";
import { sendEnquiryAcknowledgement } from "@/lib/services/enquiry-notification.service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

async function handleSendAcknowledgement(
  request: AuthenticatedRequest,
  { params }: RouteParams,
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const enquiry = await getEnquiryById(id);

    if (!enquiry) {
      return secureErrorResponse("Enquiry not found", 404);
    }

    await sendEnquiryAcknowledgement(enquiry);

    return secureJsonResponse({
      success: true,
      message: "Acknowledgement email sent successfully",
    });
  } catch (error) {
    console.error("Send acknowledgement API error:", error);
    return secureErrorResponse("Failed to send acknowledgement email", 500);
  }
}

export const POST = withCORS(
  requireAuth(
    async (request: NextRequest, routeParams: RouteParams) =>
      handleSendAcknowledgement(request as AuthenticatedRequest, routeParams),
  ),
);
