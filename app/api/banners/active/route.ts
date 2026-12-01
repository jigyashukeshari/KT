import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { getActiveBanners } from "@/lib/services/banner-service";
import { BannerDeviceType } from "@/lib/models/banner.model";

async function handleGetActiveBanners(
  request: NextRequest,
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const deviceType = searchParams.get("deviceType") as BannerDeviceType | null;

    const result = await getActiveBanners(deviceType || undefined);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to fetch active banners",
        500,
      );
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get active banners API error:", error);
    return secureErrorResponse("Failed to fetch active banners", 500);
  }
}

export const GET = withCORS(handleGetActiveBanners);
