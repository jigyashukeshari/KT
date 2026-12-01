"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { Blog } from "@/types/blog";
import { logDebug, logError, logInfo } from "@/lib/utils/debug-logger";
import {
  getAllBlogs as getAllBlogsService,
  getBlogById as getBlogByIdService,
  getBlogBySlug as getBlogBySlugService,
  createBlog as createBlogService,
  updateBlog as updateBlogService,
  deleteBlog as deleteBlogService,
  updateBlogStatus as updateBlogStatusService,
} from "@/lib/services/blog.service";

type BlogFilters = {
  status?: "draft" | "published";
  category?: string;
  tags?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

type BlogListResponse = {
  data: Blog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
};

type ActionResult<T = unknown> = Promise<{
  success: boolean;
  message?: string;
  data?: T;
  errors?: unknown;
}>;

async function getAuthToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  logDebug("blog-actions", "auth.token.read", { hasToken: Boolean(token) });
  return token;
}

const isObjectId = (value?: string) => Boolean(value && /^[a-f\d]{24}$/i.test(value));

function normalizeBlog(raw: Record<string, unknown>): Blog {
  const rawBlog = raw as Partial<Blog> & { _id?: string; imageUrl?: string };
  const resolvedImage = rawBlog.imageUrl
    ? rawBlog.imageUrl
    : isObjectId(rawBlog.image)
      ? `/api/media/${rawBlog.image}/url`
      : (rawBlog.image || "/images/placeholder.jpg");

  return {
    ...(rawBlog as Blog),
    id: rawBlog.id || rawBlog._id || "",
    _id: rawBlog._id || rawBlog.id,
    image: rawBlog.image || "",
    imageUrl: resolvedImage,
  };
}

export async function getBlogsPaginatedAction(
  filters?: BlogFilters,
): Promise<BlogListResponse> {
  try {
    logInfo("blog-actions", "getBlogsPaginated.start", { filters });

    // Call the service layer directly — no HTTP roundtrip
    const serviceFilters: Record<string, unknown> = {};
    if (filters?.status) serviceFilters.status = filters.status;
    if (filters?.category) serviceFilters.category = filters.category;
    if (filters?.tags) serviceFilters.tags = filters.tags.split(",").map((t: string) => t.trim()).filter(Boolean);
    if (filters?.search) serviceFilters.search = filters.search;
    if (filters?.page) serviceFilters.page = filters.page;
    if (filters?.limit) serviceFilters.limit = filters.limit;
    if (filters?.sortBy) serviceFilters.sortBy = filters.sortBy;
    if (filters?.sortOrder) serviceFilters.sortOrder = filters.sortOrder;

    const result = await getAllBlogsService(serviceFilters as Parameters<typeof getAllBlogsService>[0]);

    if (!result.success) {
      throw new Error(result.error || "Failed to fetch blogs");
    }

    // Serialize to strip Mongoose toJSON / ObjectId wrappers
    const plainData = JSON.parse(JSON.stringify(result.data || [])) as Array<Record<string, unknown>>;
    const normalized = plainData.map(normalizeBlog);

    logDebug("blog-actions", "getBlogsPaginated.success", { count: normalized.length });

    return {
      data: normalized,
      pagination: result.pagination || {
        page: 1,
        limit: filters?.limit || 20,
        total: normalized.length,
        totalPages: 1,
        hasMore: false,
      },
    };
  } catch (error) {
    logError("blog-actions", "getBlogsPaginated.error", error, { filters });
    console.error("Get all blogs action error:", error);
    return {
      data: [],
      pagination: {
        page: 1,
        limit: filters?.limit || 20,
        total: 0,
        totalPages: 0,
        hasMore: false,
      },
    };
  }
}

export async function getAllBlogsAction(filters?: BlogFilters): Promise<Blog[]> {
  logInfo("blog-actions", "getAllBlogs.start", { filters });
  const result = await getBlogsPaginatedAction(filters);
  logDebug("blog-actions", "getAllBlogs.success", { count: result.data.length });
  return result.data;
}

export async function getBlogBySlugAction(slug: string) {
  try {
    logInfo("blog-actions", "getBlogBySlug.start", { slug });

    const result = await getBlogBySlugService(slug, false);

    if (!result.success || !result.data) return null;

    const normalized = normalizeBlog(result.data as unknown as Record<string, unknown>);
    logDebug("blog-actions", "getBlogBySlug.success", { slug, id: normalized.id });
    return normalized;
  } catch (error) {
    logError("blog-actions", "getBlogBySlug.error", error, { slug });
    console.error("Get blog by slug action error:", error);
    return null;
  }
}

export async function getBlogByIdAction(id: string): Promise<Blog | null> {
  try {
    logInfo("blog-actions", "getBlogById.start", { id });

    const result = await getBlogByIdService(id, false);

    if (!result.success || !result.data) return null;

    const normalized = normalizeBlog(result.data as unknown as Record<string, unknown>);
    logDebug("blog-actions", "getBlogById.success", { id, slug: normalized.slug });
    return normalized;
  } catch (error) {
    logError("blog-actions", "getBlogById.error", error, { id });
    console.error("Get blog by ID action error:", error);
    return null;
  }
}

export async function createBlogAction(
  blogData: Partial<Blog>,
  token?: string,
): ActionResult<Blog> {
  try {
    logInfo("blog-actions", "createBlog.start", {
      title: blogData.title,
      status: blogData.status,
      hasTokenParam: Boolean(token),
    });
    const authToken = token || (await getAuthToken());

    if (!authToken) {
      return { success: false, message: "Authentication required" };
    }

    // Verify token (import auth middleware for validation if needed)
    const result = await createBlogService({
      title: blogData.title || "",
      excerpt: blogData.excerpt || "",
      content: blogData.content || "",
      image: blogData.image || "",
      category: blogData.category || "",
      tags: blogData.tags,
      segment: blogData.segment,
      metaTitle: blogData.metaTitle,
      metaDescription: blogData.metaDescription,
      metaKeywords: blogData.metaKeywords ? blogData.metaKeywords.split(",").map(k => k.trim()).filter(Boolean) : undefined,
      customScripts: blogData.customScripts,
      author: blogData.author || "admin",
      status: (blogData.status as "draft" | "published") || "draft",
      createdBy: "admin",
    });

    if (!result.success) {
      return { success: false, message: result.error || "Failed to create blog" };
    }

    revalidatePath("/admin/blogs");
    revalidatePath("/blogs");

    return {
      success: true,
      message: "Blog created successfully",
      data: normalizeBlog(result.data as unknown as Record<string, unknown>),
    };
  } catch (error) {
    logError("blog-actions", "createBlog.error", error, {
      title: blogData.title,
      status: blogData.status,
    });
    console.error("Create blog action error:", error);
    return { success: false, message: "Failed to create blog" };
  }
}

export async function updateBlogAction(
  id: string,
  blogData: Partial<Blog>,
  token?: string,
): ActionResult<Blog> {
  try {
    logInfo("blog-actions", "updateBlog.start", {
      id,
      fields: Object.keys(blogData || {}),
      hasTokenParam: Boolean(token),
    });
    const authToken = token || (await getAuthToken());

    if (!authToken) {
      return { success: false, message: "Authentication required" };
    }

    const result = await updateBlogService(id, {
      ...blogData,
      updatedBy: "admin",
    } as Parameters<typeof updateBlogService>[1]);

    if (!result.success) {
      return { success: false, message: result.error || "Failed to update blog" };
    }

    revalidatePath("/admin/blogs");
    revalidatePath("/blogs");
    revalidatePath(`/blogs/${id}`);

    return {
      success: true,
      message: "Blog updated successfully",
      data: normalizeBlog(result.data as unknown as Record<string, unknown>),
    };
  } catch (error) {
    logError("blog-actions", "updateBlog.error", error, {
      id,
      fields: Object.keys(blogData || {}),
    });
    console.error("Update blog action error:", error);
    return { success: false, message: "Failed to update blog" };
  }
}

export async function deleteBlogAction(id: string, token?: string) {
  try {
    logInfo("blog-actions", "deleteBlog.start", { id, hasTokenParam: Boolean(token) });
    const authToken = token || (await getAuthToken());

    if (!authToken) {
      return { success: false, message: "Authentication required" };
    }

    const result = await deleteBlogService(id);

    if (!result.success) {
      return { success: false, message: result.error || "Failed to delete blog." };
    }

    revalidatePath("/admin/blogs");
    revalidatePath("/blogs");

    return { success: true };
  } catch (error) {
    logError("blog-actions", "deleteBlog.error", error, { id });
    console.error("Error deleting blog:", error);
    return { success: false, message: "Failed to delete blog." };
  }
}

export async function toggleBlogStatusAction(
  id: string,
  currentStatus: string,
  token?: string,
) {
  try {
    logInfo("blog-actions", "toggleBlogStatus.start", {
      id,
      currentStatus,
      hasTokenParam: Boolean(token),
    });
    const authToken = token || (await getAuthToken());

    if (!authToken) {
      return { success: false, message: "Authentication required" };
    }

    const newStatus = currentStatus === "published" ? "draft" : "published";

    const result = await updateBlogStatusService(id, newStatus as "draft" | "published", "admin");

    if (!result.success) {
      return { success: false, message: result.error || "Failed to update status." };
    }

    revalidatePath("/admin/blogs");
    revalidatePath("/blogs");

    return { success: true, newStatus };
  } catch (error) {
    logError("blog-actions", "toggleBlogStatus.error", error, {
      id,
      currentStatus,
    });
    console.error("Error updates blog status:", error);
    return { success: false, message: "Failed to update status." };
  }
}
