/**
 * Media Search API Route
 * GET /api/media/search
 * Search media by keyword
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
import { searchMedia } from "@/lib/services/media.service";
import { MediaFolder } from "@/types/media";

async function handleSearchMedia(
  request: AuthenticatedRequest,
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const folder = searchParams.get("folder") as MediaFolder | null;

    if (!query) {
      return secureErrorResponse("Search query is required", 400);
    }

    const result = await searchMedia(query, folder || undefined);

    if (!result.success) {
      return secureErrorResponse(result.error || "Search failed", 500);
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Search media error:", error);
    return secureErrorResponse("Failed to search media", 500);
  }
}

export const GET = withCORS(requireAuth(handleSearchMedia));
