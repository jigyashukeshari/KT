/**
 * Related Blogs API Route
 * GET /api/blogs/[id]/related - Get related blogs by category/tags
 */

import { NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { getRelatedBlogs } from "@/lib/services/blog.service";

async function handleGetRelatedBlogs(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const { id } = await params;

    const result = await getRelatedBlogs(id, 4);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to fetch related blogs",
        404,
      );
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get related blogs API error:", error);
    return secureErrorResponse("Failed to fetch related blogs", 500);
  }
}

export const GET = withCORS(handleGetRelatedBlogs);
