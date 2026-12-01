import { NextResponse } from "next/server";
import {
  requireAuth,
  AuthenticatedRequest,
} from "@/lib/middleware/auth.middleware";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { reorderBanners } from "@/lib/services/banner-service";

async function handleReorderBanners(
  request: AuthenticatedRequest,
): Promise<NextResponse> {
  try {
    const body = await request.json();
    const items = body?.items;

    if (!Array.isArray(items) || items.length === 0) {
      return secureErrorResponse("items array is required", 400);
    }

    const result = await reorderBanners(items);

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to reorder banners", 400);
    }

    return secureJsonResponse({
      success: true,
      message: "Banners reordered successfully",
    });
  } catch (error) {
    console.error("Reorder banners API error:", error);
    return secureErrorResponse("Failed to reorder banners", 500);
  }
}

export const POST = withCORS(requireAuth(handleReorderBanners));
