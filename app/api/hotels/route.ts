/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Hotels List API Route
 * GET /api/hotels - Get all hotels with filters
 * POST /api/hotels - Create new hotel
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
import { getAllHotels, createHotel } from "@/lib/services/hotel-service";
import { HotelStatus } from "@/lib/models/hotel.model";

// GET - Get all hotels with filters
async function handleGetHotels(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);

    // Parse filters from query params
    const filters: any = {};

    if (searchParams.get("status")) {
      filters.status = searchParams.get("status") as HotelStatus;
    }

    if (searchParams.get("location")) {
      filters.location = searchParams.get("location");
    }

    if (searchParams.get("minPrice")) {
      filters.minPrice = parseInt(searchParams.get("minPrice")!);
    }

    if (searchParams.get("maxPrice")) {
      filters.maxPrice = parseInt(searchParams.get("maxPrice")!);
    }

    if (searchParams.get("minRating")) {
      filters.minRating = parseFloat(searchParams.get("minRating")!);
    }

    if (searchParams.get("isFeatured")) {
      filters.isFeatured = searchParams.get("isFeatured") === "true";
    }

    if (searchParams.get("amenities")) {
      filters.amenities = searchParams.get("amenities")!.split(",");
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

    const result = await getAllHotels(filters);

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to fetch hotels", 500);
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get hotels API error:", error);
    return secureErrorResponse("Failed to fetch hotels", 500);
  }
}

// POST - Create new hotel (Admin only)
async function handleCreateHotel(
  request: AuthenticatedRequest
): Promise<NextResponse> {
  try {
    const body = await request.json();

    // Validate required fields
    const requiredFields = [
      "name",
      "location",
      "price",
      "description",
      "image",
      "contactNumber",
    ];
    const missing = requiredFields.filter((field) => !body[field]);

    if (missing.length > 0) {
      return secureErrorResponse(
        `Missing required fields: ${missing.join(", ")}`,
        400
      );
    }

    // Ensure we have a user (requireAuth should guarantee this)
    if (!request.user) {
      return secureErrorResponse("Authentication required", 401);
    }

    // Add createdBy from authenticated admin
    const hotelData = {
      ...body,
      createdBy: request.user.id,
    };

    const result = await createHotel(hotelData);

    if (!result.success) {
      const isValidationError =
        result.error?.includes("validation failed") ||
        result.error?.includes("is required") ||
        result.error?.includes("shorter than") ||
        result.error?.includes("more than maximum") ||
        result.error?.includes("less than minimum");
      return secureErrorResponse(
        result.error || "Failed to create hotel",
        isValidationError ? 400 : 500
      );
    }

    return secureJsonResponse(
      {
        success: true,
        data: result.data,
        message: "Hotel created successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create hotel API error:", error);
    return secureErrorResponse("Failed to create hotel", 500);
  }
}

// Export handlers
export const GET = withCORS(handleGetHotels);
export const POST = withCORS(requireAuth(handleCreateHotel));
