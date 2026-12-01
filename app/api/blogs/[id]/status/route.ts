/**
 * Blog Status API Route
 * PATCH /api/blogs/[id]/status - Update blog status (admin)
 */

import { NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import { secureJsonResponse, secureErrorResponse } from "@/lib/middleware/security.middleware";
import { requireAuth, AuthenticatedRequest } from "@/lib/middleware/auth.middleware";
import { BlogStatus } from "@/lib/models/blog.model";
import { updateBlogStatus, isBlogId } from "@/lib/services/blog.service";

async function handleUpdateBlogStatus(
  request: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    if (!request.user) {
      return secureErrorResponse("Authentication required", 401);
    }

    const { id } = await params;

    if (!isBlogId(id)) {
      return secureErrorResponse("Invalid blog ID", 400);
    }

    const body = await request.json();
    const status = body.status as BlogStatus;

    if (status !== "draft" && status !== "published") {
      return secureErrorResponse("Invalid status value", 400);
    }

    const result = await updateBlogStatus(id, status, request.user.id);

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to update status", 400);
    }

    return secureJsonResponse({
      success: true,
      message: "Blog status updated successfully",
      data: result.data,
    });
  } catch (error) {
    console.error("Update blog status API error:", error);
    return secureErrorResponse("Failed to update blog status", 500);
  }
}

export const PATCH = withCORS(requireAuth(handleUpdateBlogStatus));
