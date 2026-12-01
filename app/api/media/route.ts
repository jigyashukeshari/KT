/**
 * Media List API Route
 * GET /api/media
 * Get all media with filters and pagination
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
import { getAllMedia } from "@/lib/services/media.service";
import { validatePagination } from "@/lib/utils/validation";
import { MediaFolder, MediaFileType } from "@/types/media";

async function handleGetMedia(
  request: AuthenticatedRequest,
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);

    // Extract query parameters
    const folder = searchParams.get("folder") as MediaFolder | null;
    const fileType = searchParams.get("fileType") as MediaFileType | null;
    const isActive = searchParams.get("isActive");
    const tagsString = searchParams.get("tags");
    const search = searchParams.get("search");
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder =
      (searchParams.get("sortOrder") as "asc" | "desc") || "desc";

    // Parse pagination
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");
    const { page, limit } = validatePagination(
      pageParam ? pageParam : undefined,
      limitParam ? limitParam : undefined,
    );

    // Parse tags
    const tags = tagsString
      ? tagsString.split(",").map((tag) => tag.trim())
      : undefined;

    // Parse isActive
    const isActiveParam = isActive !== null ? isActive === "true" : undefined;

    // Get media
    const result = await getAllMedia({
      folder: folder || undefined,
      fileType: fileType || undefined,
      isActive: isActiveParam,
      tags,
      search: search || undefined,
      page,
      limit,
      sortBy,
      sortOrder,
    });

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to fetch media", 500);
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get media API error:", error);
    return secureErrorResponse("Failed to fetch media", 500);
  }
}

export const GET = withCORS(requireAuth(handleGetMedia));
