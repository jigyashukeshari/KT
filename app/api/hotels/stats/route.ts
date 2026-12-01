/* eslint-disable @typescript-eslint/no-unused-vars */

/**
 * Hotels Statistics API Route
 * GET /api/hotels/stats - Get hotel statistics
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
import { getHotelStats } from "@/lib/services/hotel-service";

// GET - Get hotel statistics (Admin only)
async function handleGetHotelStats(
  request: AuthenticatedRequest
): Promise<NextResponse> {
  try {
    const result = await getHotelStats();

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to fetch hotel statistics",
        500
      );
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get hotel stats API error:", error);
    return secureErrorResponse("Failed to fetch hotel statistics", 500);
  }
}

// Export handlers
export const GET = withCORS(requireAuth(handleGetHotelStats));
