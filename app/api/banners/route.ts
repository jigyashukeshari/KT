/* eslint-disable @typescript-eslint/no-explicit-any */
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
  createBanner,
  getAllBanners,
} from "@/lib/services/banner-service";
import { BannerDeviceType, BannerStatus } from "@/lib/models/banner.model";

async function handleGetBanners(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const filters: any = {};

    if (searchParams.get("status")) {
      filters.status = searchParams.get("status") as BannerStatus;
    }

    if (searchParams.get("deviceType")) {
      filters.deviceType = searchParams.get("deviceType") as BannerDeviceType;
    }

    if (searchParams.get("search")) {
      filters.search = searchParams.get("search");
    }

    if (searchParams.get("page")) {
      filters.page = parseInt(searchParams.get("page")!, 10);
    }

    if (searchParams.get("limit")) {
      filters.limit = parseInt(searchParams.get("limit")!, 10);
    }

    if (searchParams.get("sortBy")) {
      filters.sortBy = searchParams.get("sortBy");
    }

    if (searchParams.get("sortOrder")) {
      filters.sortOrder = searchParams.get("sortOrder") as "asc" | "desc";
    }

    const result = await getAllBanners(filters);

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to fetch banners", 500);
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get banners API error:", error);
    return secureErrorResponse("Failed to fetch banners", 500);
  }
}

async function handleCreateBanner(
  request: AuthenticatedRequest,
): Promise<NextResponse> {
  try {
    const body = await request.json();

    const requiredFields = ["title", "deviceType", "image"];
    const missing = requiredFields.filter((field) => !body[field]);

    if (missing.length > 0) {
      return secureErrorResponse(
        `Missing required fields: ${missing.join(", ")}`,
        400,
      );
    }

    if (!request.user) {
      return secureErrorResponse("Authentication required", 401);
    }

    const result = await createBanner({
      ...body,
      createdBy: request.user.id,
    });

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to create banner", 400);
    }

    return secureJsonResponse(
      {
        success: true,
        message: "Banner created successfully",
        data: result.data,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create banner API error:", error);
    return secureErrorResponse("Failed to create banner", 500);
  }
}

export const GET = withCORS(handleGetBanners);
export const POST = withCORS(requireAuth(handleCreateBanner));
