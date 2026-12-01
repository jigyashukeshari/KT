import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import {
  trackBannerClick,
  trackBannerImpression,
} from "@/lib/services/banner-service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

async function handleTrackBanner(
  request: NextRequest,
  { params }: RouteParams,
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const type = body?.type === "click" ? "click" : "impression";

    const result =
      type === "click"
        ? await trackBannerClick(id)
        : await trackBannerImpression(id);

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to track banner event", 400);
    }

    return secureJsonResponse({
      success: true,
      message: `Banner ${type} tracked successfully`,
      data: result.data,
    });
  } catch (error) {
    console.error("Track banner API error:", error);
    return secureErrorResponse("Failed to track banner event", 500);
  }
}

export const POST = withCORS(
  async (request: NextRequest, routeParams: RouteParams) =>
    handleTrackBanner(request, routeParams),
);
