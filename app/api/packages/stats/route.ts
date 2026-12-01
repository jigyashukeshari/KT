/**
 * Package Statistics API Route
 * GET /api/packages/stats - Get package statistics
 */

import { NextRequest, NextResponse } from "next/server";
import {
  requireAuth,
  AuthenticatedRequest,
} from "@/lib/middleware/auth.middleware";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { getPackageStats } from "@/lib/services/package.service";

async function handleGetPackageStats(
  request: AuthenticatedRequest,
): Promise<NextResponse> {
  try {
    const result = await getPackageStats();

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to fetch statistics",
        500,
      );
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get package stats API error:", error);
    return secureErrorResponse("Failed to fetch statistics", 500);
  }
}

export const GET = withCORS(requireAuth(handleGetPackageStats));
