/**
 * Search Packages API Route
 * GET /api/packages/search - Search packages
 */

import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { searchPackages } from "@/lib/services/package.service";
import { PackageCategory } from "@/lib/models/package.model";

async function handleSearchPackages(
  request: NextRequest,
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query) {
      return secureErrorResponse("Search query is required", 400);
    }

    // Optional filters
    const filters: any = {};

    if (searchParams.get("categories")) {
      filters.categories = searchParams
        .get("categories")!
        .split(",") as PackageCategory[];
    }

    if (searchParams.get("minPrice")) {
      filters.minPrice = parseInt(searchParams.get("minPrice")!);
    }

    if (searchParams.get("maxPrice")) {
      filters.maxPrice = parseInt(searchParams.get("maxPrice")!);
    }

    const result = await searchPackages(query, filters);

    if (!result.success) {
      return secureErrorResponse(result.error || "Search failed", 500);
    }

    return secureJsonResponse({
      success: true,
      query,
      count: result.data.length,
      data: result.data,
    });
  } catch (error) {
    console.error("Search packages API error:", error);
    return secureErrorResponse("Search failed", 500);
  }
}

export const GET = withCORS(handleSearchPackages);
