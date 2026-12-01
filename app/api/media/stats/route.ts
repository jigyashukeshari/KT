/**
 * Media Stats API Route
 * GET /api/media/stats
 * Get media statistics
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
import { getMediaStats } from "@/lib/services/media.service";

async function handleGetMediaStats(
  request: AuthenticatedRequest,
): Promise<NextResponse> {
  try {
    const result = await getMediaStats();

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to get stats", 500);
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get media stats error:", error);
    return secureErrorResponse("Failed to get media statistics", 500);
  }
}

export const GET = withCORS(requireAuth(handleGetMediaStats));
