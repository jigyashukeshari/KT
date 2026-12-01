/**
 * Single Hotel API Route
 * GET /api/hotels/[id] - Get hotel by ID
 * PUT /api/hotels/[id] - Update hotel
 * DELETE /api/hotels/[id] - Delete hotel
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
import {
  getHotelById,
  updateHotel,
  deleteHotel,
  incrementViewCount,
} from "@/lib/services/hotel-service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get hotel by ID
async function handleGetHotel(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    const { id } = await params;

    const result = await getHotelById(id);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Hotel not found",
        result.error === "Hotel not found" ? 404 : 500
      );
    }

    // Increment view count in the background
    incrementViewCount(id).catch((error) =>
      console.error("Failed to increment view count:", error)
    );

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get hotel API error:", error);
    return secureErrorResponse("Failed to fetch hotel", 500);
  }
}

// PUT - Update hotel (Admin only)
async function handleUpdateHotel(
  request: AuthenticatedRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const body = await request.json();

    // Ensure we have a user (requireAuth should guarantee this)
    if (!request.user) {
      return secureErrorResponse("Authentication required", 401);
    }

    // Add updatedBy from authenticated admin
    const updateData = {
      ...body,
      updatedBy: request.user.id,
    };

    const result = await updateHotel(id, updateData);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to update hotel",
        result.error === "Hotel not found" ? 404 : 500
      );
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
      message: "Hotel updated successfully",
    });
  } catch (error) {
    console.error("Update hotel API error:", error);
    return secureErrorResponse("Failed to update hotel", 500);
  }
}

// DELETE - Delete hotel (Admin only)
async function handleDeleteHotel(
  request: AuthenticatedRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    const { id } = await params;

    const result = await deleteHotel(id);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to delete hotel",
        result.error === "Hotel not found" ? 404 : 500
      );
    }

    return secureJsonResponse({
      success: true,
      message: "Hotel deleted successfully",
    });
  } catch (error) {
    console.error("Delete hotel API error:", error);
    return secureErrorResponse("Failed to delete hotel", 500);
  }
}

// Export handlers
export const GET = withCORS(
  async (request: NextRequest, routeParams: RouteParams) =>
    handleGetHotel(request, routeParams)
);

export const PUT = withCORS(
  requireAuth(
    async (request: AuthenticatedRequest, routeParams: RouteParams) =>
      handleUpdateHotel(request, routeParams)
  )
);

export const DELETE = withCORS(
  requireAuth(
    async (request: AuthenticatedRequest, routeParams: RouteParams) =>
      handleDeleteHotel(request, routeParams)
  )
);
