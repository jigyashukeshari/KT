/**
 * Single Media API Route
 * GET /api/media/[id] - Get media by ID
 * PUT /api/media/[id] - Update media metadata
 * DELETE /api/media/[id] - Delete media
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
  getMediaById,
  updateMediaMetadata,
  deleteMedia,
} from "@/lib/services/media.service";
import { schemas } from "@/lib/utils/validation";

// GET - Get media by ID
async function handleGetMediaById(
  request: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const { id } = await params;

    console.log("[GET /api/media/[id]] Received ID:", id, "Type:", typeof id);

    // Validate ID format
    const validation = schemas.objectId.safeParse(id);
    if (!validation.success) {
      console.error(
        "[GET /api/media/[id]] Validation failed:",
        validation.error.issues,
      );
      return secureErrorResponse("Invalid media ID", 400);
    }

    const media = await getMediaById(id);

    if (!media) {
      return secureErrorResponse("Media not found", 404);
    }

    return secureJsonResponse({
      success: true,
      data: media,
    });
  } catch (error) {
    console.error("Get media by ID error:", error);
    return secureErrorResponse("Failed to fetch media", 500);
  }
}

// PUT - Update media metadata
async function handleUpdateMedia(
  request: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const { id } = await params;

    console.log("[PUT /api/media/[id]] Received ID:", id, "Type:", typeof id);

    // Validate ID format
    const validation = schemas.objectId.safeParse(id);
    if (!validation.success) {
      console.error(
        "[PUT /api/media/[id]] Validation failed:",
        validation.error.issues,
      );
      return secureErrorResponse("Invalid media ID", 400);
    }

    const body = await request.json();
    const { altText, title, description, tags, isActive } = body;

    const result = await updateMediaMetadata(id, {
      altText,
      title,
      description,
      tags,
      isActive,
    });

    if (!result.success) {
      return secureErrorResponse(result.error || "Update failed", 500);
    }

    return secureJsonResponse({
      success: true,
      message: "Media updated successfully",
      data: result.data,
    });
  } catch (error) {
    console.error("Update media error:", error);
    return secureErrorResponse("Failed to update media", 500);
  }
}

// DELETE - Delete media
async function handleDeleteMedia(
  request: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const { id } = await params;

    console.log(
      "[DELETE /api/media/[id]] Received ID:",
      id,
      "Type:",
      typeof id,
    );

    // Validate ID format
    const validation = schemas.objectId.safeParse(id);
    if (!validation.success) {
      console.error(
        "[DELETE /api/media/[id]] Validation failed:",
        validation.error.issues,
      );
      return secureErrorResponse("Invalid media ID", 400);
    }

    const result = await deleteMedia(id);

    if (!result.success) {
      return secureErrorResponse(result.error || "Delete failed", 500);
    }

    return secureJsonResponse({
      success: true,
      message: "Media deleted successfully",
    });
  } catch (error) {
    console.error("Delete media error:", error);
    return secureErrorResponse("Failed to delete media", 500);
  }
}

export const GET = withCORS(requireAuth(handleGetMediaById));
export const PUT = withCORS(requireAuth(handleUpdateMedia));
export const DELETE = withCORS(requireAuth(handleDeleteMedia));
