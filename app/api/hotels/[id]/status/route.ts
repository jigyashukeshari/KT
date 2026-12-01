/**
 * Update Hotel Status API Route
 * PATCH /api/hotels/[id]/status - Update hotel status
 */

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
import { updateHotelStatus } from "@/lib/services/hotel-service";
import { HotelStatus } from "@/lib/models/hotel.model";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// PATCH - Update hotel status (Admin only)
async function handleUpdateStatus(
  request: AuthenticatedRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const body = await request.json();

    if (!body.status) {
      return secureErrorResponse("Status is required", 400);
    }

    if (!["active", "inactive"].includes(body.status)) {
      return secureErrorResponse(
        "Invalid status. Must be 'active' or 'inactive'",
        400
      );
    }

    const result = await updateHotelStatus(id, body.status as HotelStatus);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to update hotel status",
        result.error === "Hotel not found" ? 404 : 500
      );
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
      message: "Hotel status updated successfully",
    });
  } catch (error) {
    console.error("Update status API error:", error);
    return secureErrorResponse("Failed to update hotel status", 500);
  }
}

// Export handlers
export const PATCH = withCORS(
  requireAuth(
    async (request: AuthenticatedRequest, routeParams: RouteParams) =>
      handleUpdateStatus(request, routeParams)
  )
);
