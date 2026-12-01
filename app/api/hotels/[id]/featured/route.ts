/**
 * Toggle Hotel Featured Status API Route
 * PATCH /api/hotels/[id]/featured - Toggle featured status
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
import { toggleFeaturedStatus } from "@/lib/services/hotel-service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// PATCH - Toggle featured status (Admin only)
async function handleToggleFeatured(
  request: AuthenticatedRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    const { id } = await params;

    const result = await toggleFeaturedStatus(id);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to toggle featured status",
        result.error === "Hotel not found" ? 404 : 500
      );
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
      message: "Featured status toggled successfully",
    });
  } catch (error) {
    console.error("Toggle featured API error:", error);
    return secureErrorResponse("Failed to toggle featured status", 500);
  }
}

// Export handlers
export const PATCH = withCORS(
  requireAuth(
    async (request: AuthenticatedRequest, routeParams: RouteParams) =>
      handleToggleFeatured(request, routeParams)
  )
);
