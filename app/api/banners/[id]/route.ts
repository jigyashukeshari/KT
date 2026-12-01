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
import {
  getBannerById,
  updateBanner,
  deleteBanner,
} from "@/lib/services/banner-service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

async function handleGetBanner(
  request: NextRequest,
  { params }: RouteParams,
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const result = await getBannerById(id);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Banner not found",
        result.error === "Banner not found" ? 404 : 400,
      );
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get banner API error:", error);
    return secureErrorResponse("Failed to fetch banner", 500);
  }
}

async function handleUpdateBanner(
  request: AuthenticatedRequest,
  { params }: RouteParams,
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const body = await request.json();

    const result = await updateBanner(id, {
      ...body,
      updatedBy: request.user?.id,
    });

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to update banner", 400);
    }

    return secureJsonResponse({
      success: true,
      message: "Banner updated successfully",
      data: result.data,
    });
  } catch (error) {
    console.error("Update banner API error:", error);
    return secureErrorResponse("Failed to update banner", 500);
  }
}

async function handleDeleteBanner(
  request: AuthenticatedRequest,
  { params }: RouteParams,
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const result = await deleteBanner(id);

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to delete banner", 400);
    }

    return secureJsonResponse({
      success: true,
      message: "Banner deleted successfully",
    });
  } catch (error) {
    console.error("Delete banner API error:", error);
    return secureErrorResponse("Failed to delete banner", 500);
  }
}

export const GET = withCORS(
  async (request: NextRequest, routeParams: RouteParams) =>
    handleGetBanner(request, routeParams),
);

export const PUT = withCORS(
  requireAuth(async (request: AuthenticatedRequest, routeParams: RouteParams) =>
    handleUpdateBanner(request, routeParams),
  ),
);

export const DELETE = withCORS(
  requireAuth(async (request: AuthenticatedRequest, routeParams: RouteParams) =>
    handleDeleteBanner(request, routeParams),
  ),
);
