/**
 * Single Package API Route
 * GET /api/packages/[slug] - Get package by slug
 * PUT /api/packages/[slug] - Update package
 * DELETE /api/packages/[slug] - Delete package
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
  getPackageBySlug,
  updatePackage,
  deletePackage,
} from "@/lib/services/package.service";
import Package from "@/lib/models/package.model";

// GET - Get package by slug
async function handleGetPackage(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
): Promise<NextResponse> {
  try {
    const { slug } = await params;

    // Check if request has auth header (admin viewing) or not (public viewing)
    const authHeader = request.headers.get("authorization");
    const isAdminView = !!authHeader;

    const result = await getPackageBySlug(slug, !isAdminView); // Increment view for public

    if (!result.success) {
      return secureErrorResponse(result.error || "Package not found", 404);
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get package API error:", error);
    return secureErrorResponse("Failed to fetch package", 500);
  }
}

// PUT - Update package (Admin only)
async function handleUpdatePackage(
  request: AuthenticatedRequest,
  { params }: { params: Promise<{ slug: string }> },
): Promise<NextResponse> {
  try {
    const { slug } = await params;
    const body = await request.json();

    // Find package by slug first
    const packageDoc = await Package.findOne({ slug });

    if (!packageDoc) {
      return secureErrorResponse("Package not found", 404);
    }

    if (!request.user) {
      return secureErrorResponse("Authentication required", 401);
    }

    // Update with body data + updatedBy
    const updateData = {
      ...body,
      updatedBy: request.user.id,
    };

    const result = await updatePackage(packageDoc._id.toString(), updateData);

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to update package",
        400,
      );
    }

    return secureJsonResponse({
      success: true,
      message: "Package updated successfully",
      data: result.data,
    });
  } catch (error) {
    console.error("Update package API error:", error);
    return secureErrorResponse("Failed to update package", 500);
  }
}

// DELETE - Delete package (Admin only)
async function handleDeletePackage(
  request: AuthenticatedRequest,
  { params }: { params: Promise<{ slug: string }> },
): Promise<NextResponse> {
  try {
    const { slug } = await params;

    // Find package by slug first
    const packageDoc = await Package.findOne({ slug });

    if (!packageDoc) {
      return secureErrorResponse("Package not found", 404);
    }

    const result = await deletePackage(packageDoc._id.toString());

    if (!result.success) {
      return secureErrorResponse(
        result.error || "Failed to delete package",
        400,
      );
    }

    return secureJsonResponse({
      success: true,
      message: "Package deleted successfully",
    });
  } catch (error) {
    console.error("Delete package API error:", error);
    return secureErrorResponse("Failed to delete package", 500);
  }
}

export const GET = withCORS(handleGetPackage);
export const PUT = withCORS(requireAuth(handleUpdatePackage));
export const DELETE = withCORS(requireAuth(handleDeletePackage));
