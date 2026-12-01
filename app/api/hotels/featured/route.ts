/**
 * Featured Hotels API Route
 * GET /api/hotels/featured - Get featured hotels
 */

import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { getFeaturedHotels } from "@/lib/services/hotel-service";

// GET - Get featured hotels
async function handleGetFeaturedHotels(
  request: NextRequest
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit")
      ? parseInt(searchParams.get("limit")!)
      : 6;

    const result = await getFeaturedHotels(limit);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to fetch featured hotels",
        500
      );
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get featured hotels API error:", error);
    return secureErrorResponse("Failed to fetch featured hotels", 500);
  }
}

// Export handlers
export const GET = withCORS(handleGetFeaturedHotels);
