import { NextResponse } from "next/server";
import {
  requireAuth,
  AuthenticatedRequest,
} from "@/lib/middleware/auth.middleware";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { updateBannerStatus } from "@/lib/services/banner-service";
import { BannerStatus } from "@/lib/models/banner.model";

interface RouteParams {
  params: Promise<{ id: string }>;
}

async function handleUpdateBannerStatus(
  request: AuthenticatedRequest,
  { params }: RouteParams,
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const body = await request.json();

    if (!body?.status || !["active", "inactive"].includes(body.status)) {
      return secureErrorResponse("Valid status is required: active | inactive", 400);
    }

    const result = await updateBannerStatus(id, body.status as BannerStatus);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to update banner status",
        400,
      );
    }

    return secureJsonResponse({
      success: true,
      message: "Banner status updated successfully",
      data: result.data,
    });
  } catch (error) {
    console.error("Update banner status API error:", error);
    return secureErrorResponse("Failed to update banner status", 500);
  }
}

export const PATCH = withCORS(
  requireAuth(async (request: AuthenticatedRequest, routeParams: RouteParams) =>
    handleUpdateBannerStatus(request, routeParams),
  ),
);
