/**
 * Media URL API Route
 * GET /api/media/[id]/url - Get media secure URL
 */

import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import { secureErrorResponse } from "@/lib/middleware/security.middleware";
import { getMediaById } from "@/lib/services/media.service";
import { schemas } from "@/lib/utils/validation";

async function handleGetMediaUrl(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const { id } = await params;

    // Validate ID format
    const validation = schemas.objectId.safeParse(id);
    if (!validation.success) {
      return secureErrorResponse("Invalid media ID", 400);
    }

    const media = await getMediaById(id);

    if (!media) {
      return secureErrorResponse("Media not found", 404);
    }

    // Redirect to the actual media URL
    return NextResponse.redirect(media.secureUrl);
  } catch (error) {
    console.error("Get media URL error:", error);
    return secureErrorResponse("Failed to fetch media URL", 500);
  }
}

export const GET = withCORS(handleGetMediaUrl);
