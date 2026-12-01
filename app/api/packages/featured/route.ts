/**
 * Featured Packages API Route
 * GET /api/packages/featured - Get featured packages
 */

import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { getFeaturedPackages } from "@/lib/services/package.service";

async function handleGetFeaturedPackages(
  request: NextRequest,
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "6");

    const result = await getFeaturedPackages(limit);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to fetch featured packages",
        500,
      );
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get featured packages API error:", error);
    return secureErrorResponse("Failed to fetch featured packages", 500);
  }
}

export const GET = withCORS(handleGetFeaturedPackages);
