/**
 * Single Blog API Route
 * GET /api/blogs/[id] - Get blog by ID (or slug fallback)
 * PUT /api/blogs/[id] - Update blog (admin)
 * DELETE /api/blogs/[id] - Delete blog (admin)
 */

import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import { secureJsonResponse, secureErrorResponse } from "@/lib/middleware/security.middleware";
import { requireAuth, AuthenticatedRequest } from "@/lib/middleware/auth.middleware";
import { BlogStatus } from "@/lib/models/blog.model";
import {
  getBlogById,
  getBlogBySlug,
  updateBlog,
  deleteBlog,
  isBlogId,
} from "@/lib/services/blog.service";

async function handleGetBlog(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const { id } = await params;
    const isAdminView = Boolean(request.headers.get("authorization"));

    const result = isBlogId(id)
      ? await getBlogById(id, !isAdminView)
      : await getBlogBySlug(id, !isAdminView);

    if (!result.success) {
      return secureErrorResponse(result.error || "Blog not found", 404);
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get blog API error:", error);
    return secureErrorResponse("Failed to fetch blog", 500);
  }
}

async function handleUpdateBlog(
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

    const result = await updateBlog(id, {
      ...body,
      status: body.status as BlogStatus | undefined,
      updatedBy: request.user.id,
    });

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to update blog", 400);
    }

    return secureJsonResponse({
      success: true,
      message: "Blog updated successfully",
      data: result.data,
    });
  } catch (error) {
    console.error("Update blog API error:", error);
    return secureErrorResponse("Failed to update blog", 500);
  }
}

async function handleDeleteBlog(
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

    const result = await deleteBlog(id);

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to delete blog", 400);
    }

    return secureJsonResponse({
      success: true,
      message: "Blog deleted successfully",
    });
  } catch (error) {
    console.error("Delete blog API error:", error);
    return secureErrorResponse("Failed to delete blog", 500);
  }
}

export const GET = withCORS(handleGetBlog);
export const PUT = withCORS(requireAuth(handleUpdateBlog));
export const DELETE = withCORS(requireAuth(handleDeleteBlog));
