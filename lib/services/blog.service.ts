/**
 * Blog Service
 * Business logic for blog management
 */

import Blog, { BlogStatus } from "@/lib/models/blog.model";
import Media from "@/lib/models/media.model";
import { ensureDBConnection } from "@/lib/db/connection";
import { generateSlug } from "@/lib/utils/validation";
import { logDebug, logError, logInfo } from "@/lib/utils/debug-logger";

export interface CreateBlogParams {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  image: string;
  category: string;
  tags?: string[];
  segment?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[];
  customScripts?: string;
  author: string;
  status?: BlogStatus;
  createdBy: string;
}

export interface UpdateBlogParams extends Partial<CreateBlogParams> {
  updatedBy: string;
}

export interface BlogFilters {
  status?: BlogStatus;
  category?: string;
  tags?: string[];
  author?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

type MediaInfo = {
  _id: string;
  secureUrl: string;
};

type BlogLike = {
  image?: unknown;
};

function isObjectId(value: string): boolean {
  return /^[a-f\d]{24}$/i.test(value);
}

function extractMediaId(value: unknown): string | undefined {
  if (!value) return undefined;

  if (typeof value === "string") {
    const trimmed = value.trim();
    return isObjectId(trimmed) ? trimmed : undefined;
  }

  if (typeof value === "object") {
    const mediaObj = value as { _id?: string; id?: string };
    if (mediaObj._id && isObjectId(mediaObj._id)) return mediaObj._id;
    if (mediaObj.id && isObjectId(mediaObj.id)) return mediaObj.id;
  }

  return undefined;
}

function extractMediaUrl(value: unknown): string | undefined {
  if (!value) return undefined;

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")) return trimmed;
    return undefined;
  }

  if (typeof value === "object") {
    const mediaObj = value as { secureUrl?: string; url?: string };
    if (mediaObj.secureUrl) return mediaObj.secureUrl;
    if (mediaObj.url) return mediaObj.url;
  }

  return undefined;
}

async function enrichBlogsMedia<T extends BlogLike>(
  blogs: T[],
): Promise<Array<T & { imageUrl?: string; imageData?: MediaInfo }>> {
  if (!blogs.length) return [];

  const imageIds = Array.from(
    new Set(
      blogs
        .map((blog) => extractMediaId(blog.image))
        .filter((id): id is string => Boolean(id)),
    ),
  );

  let mediaMap = new Map<string, MediaInfo>();

  if (imageIds.length > 0) {
    const mediaDocs = await Media.find({ _id: { $in: imageIds } })
      .select("_id secureUrl")
      .lean();

    mediaMap = new Map(
      mediaDocs.map((media) => [
        media._id.toString(),
        { _id: media._id.toString(), secureUrl: media.secureUrl },
      ]),
    );
  }

  return blogs.map((blog) => {
    const imageId = extractMediaId(blog.image);
    const imageData = imageId ? mediaMap.get(imageId) : undefined;

    return {
      ...blog,
      imageUrl: imageData?.secureUrl || extractMediaUrl(blog.image),
      imageData,
    };
  });
}

function normalizeMetaKeywords(metaKeywords?: string[] | string): string[] {
  if (!metaKeywords) return [];
  if (Array.isArray(metaKeywords)) return metaKeywords.map((k) => k.trim()).filter(Boolean);
  return metaKeywords
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
}

async function validateBlogImageMediaId(image: string): Promise<{ valid: boolean; error?: string }> {
  if (!isObjectId(image)) {
    return { valid: false, error: "Image must be a valid media ID" };
  }

  const media = await Media.findById(image).select("_id fileType isActive").lean();

  if (!media) {
    return { valid: false, error: "Referenced image media not found" };
  }

  if (!media.isActive) {
    return { valid: false, error: "Referenced image media is inactive" };
  }

  if (media.fileType !== "image") {
    return { valid: false, error: "Referenced media must be an image" };
  }

  return { valid: true };
}

async function generateUniqueSlug(baseTitleOrSlug: string, excludeId?: string): Promise<string> {
  const base = generateSlug(baseTitleOrSlug);
  let slug = base;
  let counter = 1;

  while (true) {
    const query: { slug: string; _id?: { $ne: string } } = { slug };
    if (excludeId) query._id = { $ne: excludeId };

    const existing = await Blog.findOne(query).select("_id").lean();
    if (!existing) return slug;

    counter += 1;
    slug = `${base}-${counter}`;
  }
}

export function calculateReadingTime(content: string): string {
  const plainText = content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = plainText ? plainText.split(" ").length : 0;
  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return `${minutes} min read`;
}

export async function createBlog(params: CreateBlogParams) {
  try {
    logInfo("blog-service", "createBlog.start", {
      title: params.title,
      slug: params.slug,
      status: params.status,
      category: params.category,
    });
    await ensureDBConnection();

    const imageValidation = await validateBlogImageMediaId(params.image);
    if (!imageValidation.valid) {
      return {
        success: false,
        error: imageValidation.error || "Invalid blog image",
      };
    }

    const slug = await generateUniqueSlug(params.slug || params.title);

    const blogDoc = await Blog.create({
      ...params,
      slug,
      metaKeywords: normalizeMetaKeywords(params.metaKeywords),
      readingTime: calculateReadingTime(params.content),
      publishedAt: params.status === "published" ? new Date() : undefined,
    });

    const [enrichedBlog] = await enrichBlogsMedia([blogDoc.toObject()]);

    return {
      success: true,
      data: enrichedBlog,
    };
  } catch (error) {
    logError("blog-service", "createBlog.error", error, {
      title: params.title,
      slug: params.slug,
      status: params.status,
    });
    console.error("Create blog error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create blog",
    };
  }
}

export async function updateBlog(id: string, params: UpdateBlogParams) {
  try {
    logInfo("blog-service", "updateBlog.start", { id, fields: Object.keys(params || {}) });
    await ensureDBConnection();

    if (params.image !== undefined) {
      const imageValidation = await validateBlogImageMediaId(params.image);
      if (!imageValidation.valid) {
        return {
          success: false,
          error: imageValidation.error || "Invalid blog image",
        };
      }
    }

    const updatePayload: Record<string, unknown> = { ...params };

    if (params.slug || params.title) {
      updatePayload.slug = await generateUniqueSlug(params.slug || params.title || "blog", id);
    }

    if (params.metaKeywords !== undefined) {
      updatePayload.metaKeywords = normalizeMetaKeywords(params.metaKeywords);
    }

    if (params.content) {
      updatePayload.readingTime = calculateReadingTime(params.content);
    }

    if (params.status === "published") {
      updatePayload.publishedAt = new Date();
    }

    if (params.status === "draft") {
      updatePayload.publishedAt = undefined;
    }

    const blogDoc = await Blog.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true, runValidators: true },
    ).lean();

    if (!blogDoc) {
      return { success: false, error: "Blog not found" };
    }

    const [enrichedBlog] = await enrichBlogsMedia([blogDoc]);

    return {
      success: true,
      data: enrichedBlog,
    };
  } catch (error) {
    logError("blog-service", "updateBlog.error", error, { id, fields: Object.keys(params || {}) });
    console.error("Update blog error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update blog",
    };
  }
}

export async function deleteBlog(id: string) {
  try {
    logInfo("blog-service", "deleteBlog.start", { id });
    await ensureDBConnection();

    const blogDoc = await Blog.findByIdAndDelete(id);

    if (!blogDoc) {
      return { success: false, error: "Blog not found" };
    }

    return { success: true };
  } catch (error) {
    logError("blog-service", "deleteBlog.error", error, { id });
    console.error("Delete blog error:", error);
    return {
      success: false,
      error: "Failed to delete blog",
    };
  }
}

export async function getBlogById(id: string, incrementView = false) {
  try {
    logInfo("blog-service", "getBlogById.start", { id, incrementView });
    await ensureDBConnection();

    const blogDoc = await Blog.findById(id).lean();

    if (!blogDoc) {
      return { success: false, error: "Blog not found" };
    }

    if (incrementView) {
      await Blog.findByIdAndUpdate(id, { $inc: { viewCount: 1 } });
    }

    const [enrichedBlog] = await enrichBlogsMedia([blogDoc]);

    return {
      success: true,
      data: enrichedBlog,
    };
  } catch (error) {
    logError("blog-service", "getBlogById.error", error, { id, incrementView });
    console.error("Get blog by ID error:", error);
    return {
      success: false,
      error: "Failed to fetch blog",
    };
  }
}

export async function getBlogBySlug(slug: string, incrementView = false) {
  try {
    logInfo("blog-service", "getBlogBySlug.start", { slug, incrementView });
    await ensureDBConnection();

    const blogDoc = await Blog.findOne({ slug }).lean();

    if (!blogDoc) {
      return { success: false, error: "Blog not found" };
    }

    if (incrementView) {
      await Blog.findOneAndUpdate({ slug }, { $inc: { viewCount: 1 } });
    }

    const [enrichedBlog] = await enrichBlogsMedia([blogDoc]);

    return {
      success: true,
      data: enrichedBlog,
    };
  } catch (error) {
    logError("blog-service", "getBlogBySlug.error", error, { slug, incrementView });
    console.error("Get blog by slug error:", error);
    return {
      success: false,
      error: "Failed to fetch blog",
    };
  }
}

export async function getAllBlogs(filters: BlogFilters = {}) {
  try {
    logInfo("blog-service", "getAllBlogs.start", { filters });
    await ensureDBConnection();

    const query: Record<string, unknown> = {};

    if (filters.status) query.status = filters.status;
    if (filters.category) query.category = filters.category;
    if (filters.tags?.length) query.tags = { $in: filters.tags };
    if (filters.author) query.author = new RegExp(filters.author, "i");

    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const sortBy = filters.sortBy || "createdAt";
    const sortOrder = filters.sortOrder === "asc" ? 1 : -1;

    const [blogs, total] = await Promise.all([
      Blog.find(query).sort({ [sortBy]: sortOrder }).skip(skip).limit(limit).lean(),
      Blog.countDocuments(query),
    ]);

    const enrichedBlogs = await enrichBlogsMedia(blogs);

    return {
      success: true,
      data: enrichedBlogs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    };
  } catch (error) {
    logError("blog-service", "getAllBlogs.error", error, { filters });
    console.error("Get all blogs error:", error);
    return {
      success: false,
      error: "Failed to fetch blogs",
      data: [],
      pagination: {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
        hasMore: false,
      },
    };
  }
}

export async function updateBlogStatus(id: string, status: BlogStatus, updatedBy: string) {
  logInfo("blog-service", "updateBlogStatus.start", { id, status, updatedBy });
  return updateBlog(id, { status, updatedBy });
}

export async function searchBlogs(searchTerm: string, filters: Partial<BlogFilters> = {}) {
  try {
    logInfo("blog-service", "searchBlogs.start", { searchTerm, filters });
    await ensureDBConnection();

    const query: Record<string, unknown> = {
      status: filters.status || "published",
      $or: [
        { title: new RegExp(searchTerm, "i") },
        { excerpt: new RegExp(searchTerm, "i") },
        { content: new RegExp(searchTerm, "i") },
        { category: new RegExp(searchTerm, "i") },
        { tags: new RegExp(searchTerm, "i") },
      ],
    };

    if (filters.category) query.category = filters.category;
    if (filters.tags?.length) query.tags = { $in: filters.tags };

    const blogs = await Blog.find(query).sort({ publishedAt: -1, createdAt: -1 }).limit(50).lean();

    const enrichedBlogs = await enrichBlogsMedia(blogs);

    return {
      success: true,
      data: enrichedBlogs,
    };
  } catch (error) {
    logError("blog-service", "searchBlogs.error", error, { searchTerm, filters });
    console.error("Search blogs error:", error);
    return {
      success: false,
      error: "Failed to search blogs",
      data: [],
    };
  }
}

export async function getRelatedBlogs(idOrSlug: string, limit = 4) {
  try {
    logInfo("blog-service", "getRelatedBlogs.start", { idOrSlug, limit });
    await ensureDBConnection();

    const currentBlog = isObjectId(idOrSlug)
      ? await Blog.findById(idOrSlug).select("_id category tags").lean()
      : await Blog.findOne({ slug: idOrSlug }).select("_id category tags").lean();

    if (!currentBlog) {
      return { success: false, error: "Blog not found", data: [] };
    }

    const query: Record<string, unknown> = {
      _id: { $ne: currentBlog._id },
      status: "published",
      $or: [
        { category: currentBlog.category },
        ...(Array.isArray(currentBlog.tags) && currentBlog.tags.length > 0
          ? [{ tags: { $in: currentBlog.tags } }]
          : []),
      ],
    };

    const blogs = await Blog.find(query).sort({ publishedAt: -1, createdAt: -1 }).limit(limit).lean();

    const enrichedBlogs = await enrichBlogsMedia(blogs);

    return {
      success: true,
      data: enrichedBlogs,
    };
  } catch (error) {
    logError("blog-service", "getRelatedBlogs.error", error, { idOrSlug, limit });
    console.error("Get related blogs error:", error);
    return {
      success: false,
      error: "Failed to fetch related blogs",
      data: [],
    };
  }
}

export async function getBlogStats() {
  try {
    logInfo("blog-service", "getBlogStats.start");
    await ensureDBConnection();

    const [total, published, draft] = await Promise.all([
      Blog.countDocuments(),
      Blog.countDocuments({ status: "published" }),
      Blog.countDocuments({ status: "draft" }),
    ]);

    const topViewed = await Blog.find({ status: "published" })
      .sort({ viewCount: -1 })
      .limit(10)
      .select("title slug viewCount")
      .lean();

    return {
      success: true,
      data: {
        total,
        published,
        draft,
        topViewed,
      },
    };
  } catch (error) {
    logError("blog-service", "getBlogStats.error", error);
    console.error("Get blog stats error:", error);
    return {
      success: false,
      error: "Failed to get blog statistics",
    };
  }
}

export function isBlogId(value: string): boolean {
  logDebug("blog-service", "isBlogId.check", { value, isValid: isObjectId(value) });
  return isObjectId(value);
}
