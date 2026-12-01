/**
 * Blog Search API Route
 * GET /api/blogs/search - Search blogs
 */

import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import { secureJsonResponse, secureErrorResponse } from "@/lib/middleware/security.middleware";
import { searchBlogs } from "@/lib/services/blog.service";

async function handleSearchBlogs(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);

    const query = searchParams.get("q")?.trim();

    if (!query) {
      return secureErrorResponse("Search query is required", 400);
    }

    const result = await searchBlogs(query, {
      status: (searchParams.get("status") as "draft" | "published" | null) || "published",
      category: searchParams.get("category") || undefined,
      tags: searchParams.get("tags")
        ? searchParams
            .get("tags")!
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : undefined,
    });

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to search blogs", 500);
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Search blogs API error:", error);
    return secureErrorResponse("Failed to search blogs", 500);
  }
}

export const GET = withCORS(handleSearchBlogs);
