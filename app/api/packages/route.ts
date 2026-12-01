/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Packages List API Route
 * GET /api/packages - Get all packages with filters
 * POST /api/packages - Create new package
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
import { getAllPackages, createPackage } from "@/lib/services/package.service";
import { PackageCategory, PackageStatus } from "@/lib/models/package.model";

// GET - Get all packages with filters
async function handleGetPackages(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);

    // Parse filters from query params
    const filters: any = {};

    if (searchParams.get("status")) {
      filters.status = searchParams.get("status") as PackageStatus;
    }

    if (searchParams.get("categories")) {
      filters.categories = searchParams
        .get("categories")!
        .split(",") as PackageCategory[];
    }

    if (searchParams.get("destination")) {
      filters.destination = searchParams.get("destination");
    }

    if (searchParams.get("minPrice")) {
      filters.minPrice = parseInt(searchParams.get("minPrice")!);
    }

    if (searchParams.get("maxPrice")) {
      filters.maxPrice = parseInt(searchParams.get("maxPrice")!);
    }

    if (searchParams.get("minDays")) {
      filters.minDays = parseInt(searchParams.get("minDays")!);
    }

    if (searchParams.get("maxDays")) {
      filters.maxDays = parseInt(searchParams.get("maxDays")!);
    }

    if (searchParams.get("isFeatured")) {
      filters.isFeatured = searchParams.get("isFeatured") === "true";
    }

    if (searchParams.get("isPopular")) {
      filters.isPopular = searchParams.get("isPopular") === "true";
    }

    if (searchParams.get("isBestSeller")) {
      filters.isBestSeller = searchParams.get("isBestSeller") === "true";
    }

    if (searchParams.get("tags")) {
      filters.tags = searchParams.get("tags")!.split(",");
    }

    if (searchParams.get("search")) {
      filters.search = searchParams.get("search");
    }

    if (searchParams.get("page")) {
      filters.page = parseInt(searchParams.get("page")!);
    }

    if (searchParams.get("limit")) {
      filters.limit = parseInt(searchParams.get("limit")!);
    }

    if (searchParams.get("sortBy")) {
      filters.sortBy = searchParams.get("sortBy");
    }

    if (searchParams.get("sortOrder")) {
      filters.sortOrder = searchParams.get("sortOrder") as "asc" | "desc";
    }

    const result = await getAllPackages(filters);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to fetch packages",
        500,
      );
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get packages API error:", error);
    return secureErrorResponse("Failed to fetch packages", 500);
  }
}

// POST - Create new package (Admin only)
async function handleCreatePackage(
  request: AuthenticatedRequest,
): Promise<NextResponse> {
  try {
    const body = await request.json();

    // Validate required fields
    const requiredFields = [
      "title",
      "destination",
      "price",
      "duration",
      "days",
      "nights",
      "coverImage",
      "overview",
    ];
    const missing = requiredFields.filter((field) => !body[field]);

    if (missing.length > 0) {
      return secureErrorResponse(
        `Missing required fields: ${missing.join(", ")}`,
        400,
      );
    }

    // Ensure we have a user (requireAuth should guarantee this)
    if (!request.user) {
      return secureErrorResponse("Authentication required", 401);
    }

    // Add createdBy from authenticated admin
    const packageData = {
      ...body,
      createdBy: request.user.id,
    };

    const result = await createPackage(packageData);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to create package",
        400,
      );
    }

    return secureJsonResponse(
      {
        success: true,
        message: "Package created successfully",
        data: result.data,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create package API error:", error);
    return secureErrorResponse("Failed to create package", 500);
  }
}

// Export handlers
export const GET = withCORS(handleGetPackages);
export const POST = withCORS(requireAuth(handleCreatePackage));
