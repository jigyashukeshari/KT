/**
 * Popular Packages API Route
 * GET /api/packages/popular - Get popular packages
 */

import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { getPopularPackages } from "@/lib/services/package.service";

async function handleGetPopularPackages(
  request: NextRequest,
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "6");

    const result = await getPopularPackages(limit);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to fetch popular packages",
        500,
      );
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get popular packages API error:", error);
    return secureErrorResponse("Failed to fetch popular packages", 500);
  }
}

export const GET = withCORS(handleGetPopularPackages);
