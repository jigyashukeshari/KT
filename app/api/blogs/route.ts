/**
 * Blogs API Route
 * GET /api/blogs - List blogs (filters + pagination)
 * POST /api/blogs - Create blog (admin)
 */

import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import { secureJsonResponse, secureErrorResponse } from "@/lib/middleware/security.middleware";
import { requireAuth, AuthenticatedRequest } from "@/lib/middleware/auth.middleware";
import { BlogStatus } from "@/lib/models/blog.model";
import { getAllBlogs, createBlog } from "@/lib/services/blog.service";

async function handleGetBlogs(request: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);

    const filters: {
      status?: BlogStatus;
      category?: string;
      tags?: string[];
      author?: string;
      search?: string;
      page?: number;
      limit?: number;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
    } = {};

    if (searchParams.get("status")) {
      filters.status = searchParams.get("status") as BlogStatus;
    }

    if (searchParams.get("category")) {
      filters.category = searchParams.get("category") || undefined;
    }

    if (searchParams.get("tags")) {
      filters.tags = searchParams.get("tags")!.split(",").map((tag) => tag.trim()).filter(Boolean);
    }

    if (searchParams.get("author")) {
      filters.author = searchParams.get("author") || undefined;
    }

    if (searchParams.get("search")) {
      filters.search = searchParams.get("search") || undefined;
    }

    if (searchParams.get("page")) {
      filters.page = parseInt(searchParams.get("page") || "1", 10);
    }

    if (searchParams.get("limit")) {
      filters.limit = parseInt(searchParams.get("limit") || "20", 10);
    }

    if (searchParams.get("sortBy")) {
      filters.sortBy = searchParams.get("sortBy") || undefined;
    }

    if (searchParams.get("sortOrder")) {
      filters.sortOrder = searchParams.get("sortOrder") as "asc" | "desc";
    }

    const result = await getAllBlogs(filters);

    if (!result.success) {
      return secureErrorResponse(result.error || "Failed to fetch blogs", 500);
    }

    return secureJsonResponse({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("Get blogs API error:", error);
    return secureErrorResponse("Failed to fetch blogs", 500);
  }
}

async function handleCreateBlog(request: AuthenticatedRequest): Promise<NextResponse> {
  try {
    if (!request.user) {
      return secureErrorResponse("Authentication required", 401);
    }

    const body = await request.json();

    const requiredFields = ["title", "excerpt", "content", "image", "category"];
    const missing = requiredFields.filter((field) => !body[field]);

    if (missing.length > 0) {
      return secureErrorResponse(`Missing required fields: ${missing.join(", ")}`, 400);
    }

    const result = await createBlog({
      ...body,
      status: (body.status as BlogStatus) || "draft",
      author: body.author || request.user.username,
      createdBy: request.user.id,
    });

    if (!result.success) {
      const isValidationError =
        result.error?.includes("validation failed") ||
        result.error?.includes("is required") ||
        result.error?.includes("shorter than") ||
        result.error?.includes("more than maximum");
      return secureErrorResponse(
        result.error || "Failed to create blog",
        isValidationError ? 400 : 500
      );
    }

    return secureJsonResponse(
      {
        success: true,
        message: "Blog created successfully",
        data: result.data,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create blog API error:", error);
    return secureErrorResponse("Failed to create blog", 500);
  }
}

export const GET = withCORS(handleGetBlogs);
export const POST = withCORS(requireAuth(handleCreateBlog));
