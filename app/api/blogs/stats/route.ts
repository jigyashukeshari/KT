/**
 * Blog Stats API Route
 * GET /api/blogs/stats - Blog statistics (admin)
 */

import { NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import { secureJsonResponse, secureErrorResponse } from "@/lib/middleware/security.middleware";
import { requireAuth, AuthenticatedRequest } from "@/lib/middleware/auth.middleware";
import { getBlogStats } from "@/lib/services/blog.service";

async function handleGetBlogStats(request: AuthenticatedRequest): Promise<NextResponse> {
  try {
    if (!request.user) {
      return secureErrorResponse("Authentication required", 401);
    }

    const result = await getBlogStats();

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to fetch blog stats", 500);
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get blog stats API error:", error);
    return secureErrorResponse("Failed to fetch blog stats", 500);
  }
}

export const GET = withCORS(requireAuth(handleGetBlogStats));
