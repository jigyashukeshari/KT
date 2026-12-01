/**
 * Hotels Search API Route
 * GET /api/hotels/search - Search hotels
 */

import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { searchHotels } from "@/lib/services/hotel-service";

// GET - Search hotels
async function handleSearchHotels(
  request: NextRequest
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const limit = searchParams.get("limit")
      ? parseInt(searchParams.get("limit")!)
      : 10;

    if (!query) {
      return secureErrorResponse("Search query is required", 400);
    }

    const result = await searchHotels(query, limit);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to search hotels",
        500
      );
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Search hotels API error:", error);
    return secureErrorResponse("Failed to search hotels", 500);
  }
}

// Export handlers
export const GET = withCORS(handleSearchHotels);
