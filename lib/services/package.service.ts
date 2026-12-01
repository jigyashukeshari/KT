/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Package Service
 * Business logic for package management
 */

import Package, {
  PackageStatus,
  PackageCategory,
} from "@/lib/models/package.model";
import Media from "@/lib/models/media.model";
import { ensureDBConnection } from "@/lib/db/connection";
import { logDebug, logError, logInfo } from "@/lib/utils/debug-logger";

export interface CreatePackageParams {
  title: string;
  slug?: string;
  destination: string;
  price: number;
  originalPrice?: number;
  currency?: string;
  duration: string;
  days: number;
  nights: number;
  coverImage: string;
  gallery?: string[];
  video?: string;
  overview: string;
  highlights?: string[];
  inclusions?: string[];
  exclusions?: string[];
  itinerary?: any[];
  categories?: PackageCategory[];
  tags?: string[];
  isFeatured?: boolean;
  isPopular?: boolean;
  isBestSeller?: boolean;
  availableFrom?: Date;
  availableUntil?: Date;
  maxGroupSize?: number;
  minGroupSize?: number;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[];
  customScripts?: string;
  pdfBrochure?: string;
  status?: PackageStatus;
  createdBy: string;
}

export interface UpdatePackageParams extends Partial<CreatePackageParams> {
  updatedBy: string;
}

export interface PackageFilters {
  status?: PackageStatus;
  categories?: PackageCategory[];
  destination?: string;
  minPrice?: number;
  maxPrice?: number;
  minDays?: number;
  maxDays?: number;
  isFeatured?: boolean;
  isPopular?: boolean;
  isBestSeller?: boolean;
  tags?: string[];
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

function isHttpUrl(value: string): boolean {
  return /^https?:\/\//i.test(value);
}

function extractMediaId(value: unknown): string | undefined {
  if (!value) return undefined;

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^[a-f\d]{24}$/i.test(trimmed)) return trimmed;
    return undefined;
  }

  if (typeof value === "object") {
    const mediaObj = value as { _id?: string; id?: string };
    if (mediaObj._id && /^[a-f\d]{24}$/i.test(mediaObj._id)) return mediaObj._id;
    if (mediaObj.id && /^[a-f\d]{24}$/i.test(mediaObj.id)) return mediaObj.id;
  }

  return undefined;
}

function extractMediaUrl(value: unknown): string | undefined {
  if (!value) return undefined;

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (isHttpUrl(trimmed) || trimmed.startsWith("/")) return trimmed;
    return undefined;
  }

  if (typeof value === "object") {
    const mediaObj = value as { secureUrl?: string; url?: string };
    if (mediaObj.secureUrl) return mediaObj.secureUrl;
    if (mediaObj.url) return mediaObj.url;
  }

  return undefined;
}

async function enrichPackagesMedia<T extends { coverImage?: unknown; gallery?: unknown[]; image?: unknown }>(
  packages: T[],
): Promise<Array<T & { coverImageUrl?: string; galleryUrls?: string[]; coverImageData?: MediaInfo; galleryData?: MediaInfo[] }>> {
  logDebug("package-service", "enrichPackagesMedia.start", {
    inputCount: packages.length,
  });
  if (!packages.length) return [];

  const mediaIds = new Set<string>();

  for (const pkg of packages) {
    const coverId = extractMediaId(pkg.coverImage);
    if (coverId) mediaIds.add(coverId);

    const galleryItems = Array.isArray(pkg.gallery) ? pkg.gallery : [];
    galleryItems.forEach((item) => {
      const mediaId = extractMediaId(item);
      if (mediaId) mediaIds.add(mediaId);
    });
  }

  let mediaMap = new Map<string, MediaInfo>();

  if (mediaIds.size > 0) {
    const mediaDocs = await Media.find({ _id: { $in: Array.from(mediaIds) } })
      .select("_id secureUrl")
      .lean();

    mediaMap = new Map(
      mediaDocs.map((media) => [
        media._id.toString(),
        {
          _id: media._id.toString(),
          secureUrl: media.secureUrl,
        },
      ]),
    );
  }

  return packages.map((pkg) => {
    const coverId = extractMediaId(pkg.coverImage);
    const coverImageData = coverId ? mediaMap.get(coverId) : undefined;
    const coverImageUrl =
      coverImageData?.secureUrl ||
      extractMediaUrl(pkg.coverImage) ||
      extractMediaUrl(pkg.image);

    const galleryItems = Array.isArray(pkg.gallery) ? pkg.gallery : [];
    const galleryData = galleryItems
      .map((item) => {
        const mediaId = extractMediaId(item);
        return mediaId ? mediaMap.get(mediaId) : undefined;
      })
      .filter((item): item is MediaInfo => Boolean(item));

    const galleryUrls = galleryItems
      .map((item) => {
        const mediaId = extractMediaId(item);
        if (mediaId && mediaMap.has(mediaId)) {
          return mediaMap.get(mediaId)?.secureUrl;
        }
        return extractMediaUrl(item);
      })
      .filter((url): url is string => Boolean(url));

    return {
      ...pkg,
      image: coverImageUrl || pkg.image,
      coverImageUrl,
      galleryUrls,
      coverImageData,
      galleryData,
    };
  });
}

/**
 * Create a new package
 */
export async function createPackage(params: CreatePackageParams) {
  try {
    logInfo("package-service", "createPackage.start", {
      title: params.title,
      slug: params.slug,
      destination: params.destination,
      status: params.status,
    });
    await ensureDBConnection();

    // Check if slug already exists
    if (params.slug) {
      const existing = await Package.findOne({ slug: params.slug });
      if (existing) {
        return {
          success: false,
          error: "Package with this slug already exists",
        };
      }
    }

    const packageDoc = await Package.create(params);

    const [enrichedPackage] = await enrichPackagesMedia([
      packageDoc.toObject() as { coverImage?: unknown; gallery?: unknown[]; image?: unknown },
    ]);

    return {
      success: true,
      data: enrichedPackage,
    };
  } catch (error) {
    logError("package-service", "createPackage.error", error, {
      title: params.title,
      slug: params.slug,
      destination: params.destination,
    });
    console.error("Create package error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to create package",
    };
  }
}

/**
 * Get package by ID
 */
export async function getPackageById(
  id: string,
  incrementView: boolean = false,
) {
  try {
    logInfo("package-service", "getPackageById.start", { id, incrementView });
    await ensureDBConnection();

    const packageDoc = await Package.findById(id).lean();

    if (!packageDoc) {
      return { success: false, error: "Package not found" };
    }

    // Increment view count if requested (for public views)
    if (incrementView) {
      await Package.findByIdAndUpdate(id, { $inc: { viewCount: 1 } });
    }

    const [enrichedPackage] = await enrichPackagesMedia([packageDoc]);

    return {
      success: true,
      data: enrichedPackage,
    };
  } catch (error) {
    logError("package-service", "getPackageById.error", error, { id, incrementView });
    console.error("Get package by ID error:", error);
    return {
      success: false,
      error: "Failed to fetch package",
    };
  }
}

/**
 * Get package by slug
 */
export async function getPackageBySlug(
  slug: string,
  incrementView: boolean = false,
) {
  try {
    logInfo("package-service", "getPackageBySlug.start", { slug, incrementView });
    await ensureDBConnection();

    const packageDoc = await Package.findOne({ slug }).lean();

    if (!packageDoc) {
      return { success: false, error: "Package not found" };
    }

    // Increment view count if requested (for public views)
    if (incrementView) {
      await Package.findOneAndUpdate({ slug }, { $inc: { viewCount: 1 } });
    }

    const [enrichedPackage] = await enrichPackagesMedia([packageDoc]);

    return {
      success: true,
      data: enrichedPackage,
    };
  } catch (error) {
    logError("package-service", "getPackageBySlug.error", error, { slug, incrementView });
    console.error("Get package by slug error:", error);
    return {
      success: false,
      error: "Failed to fetch package",
    };
  }
}

/**
 * Get all packages with filters and pagination
 */
export async function getAllPackages(filters: PackageFilters = {}) {
  try {
    logInfo("package-service", "getAllPackages.start", { filters });
    await ensureDBConnection();

    const query: any = {};

    // Status filter
    if (filters.status) {
      query.status = filters.status;
    }

    // Category filter
    if (filters.categories && filters.categories.length > 0) {
      query.categories = { $in: filters.categories };
    }

    // Destination filter
    if (filters.destination) {
      query.destination = new RegExp(filters.destination, "i");
    }

    // Price range filter
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.price = {};
      if (filters.minPrice !== undefined) query.price.$gte = filters.minPrice;
      if (filters.maxPrice !== undefined) query.price.$lte = filters.maxPrice;
    }

    // Days range filter
    if (filters.minDays !== undefined || filters.maxDays !== undefined) {
      query.days = {};
      if (filters.minDays !== undefined) query.days.$gte = filters.minDays;
      if (filters.maxDays !== undefined) query.days.$lte = filters.maxDays;
    }

    // Feature flags
    if (filters.isFeatured !== undefined) query.isFeatured = filters.isFeatured;
    if (filters.isPopular !== undefined) query.isPopular = filters.isPopular;
    if (filters.isBestSeller !== undefined)
      query.isBestSeller = filters.isBestSeller;

    // Tags filter
    if (filters.tags && filters.tags.length > 0) {
      query.tags = { $in: filters.tags };
    }

    // Search filter (text search)
    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    // Pagination
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    // Sorting
    const sortBy = filters.sortBy || "createdAt";
    const sortOrder = filters.sortOrder === "asc" ? 1 : -1;

    const [packages, total] = await Promise.all([
      Package.find(query)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .lean(),
      Package.countDocuments(query),
    ]);

    const enrichedPackages = await enrichPackagesMedia(packages);

    return {
      success: true,
      data: enrichedPackages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    };
  } catch (error) {
    logError("package-service", "getAllPackages.error", error, { filters });
    console.error("Get all packages error:", error);
    return {
      success: false,
      error: "Failed to fetch packages",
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

/**
 * Update package
 */
export async function updatePackage(id: string, params: UpdatePackageParams) {
  try {
    logInfo("package-service", "updatePackage.start", { id, fields: Object.keys(params || {}) });
    await ensureDBConnection();

    // Check if changing slug and if it conflicts
    if (params.slug) {
      const existing = await Package.findOne({
        slug: params.slug,
        _id: { $ne: id },
      });
      if (existing) {
        return {
          success: false,
          error: "Package with this slug already exists",
        };
      }
    }

    const packageDoc = await Package.findByIdAndUpdate(
      id,
      { $set: params },
      { new: true, runValidators: true },
    ).lean();

    if (!packageDoc) {
      return { success: false, error: "Package not found" };
    }

    const [enrichedPackage] = await enrichPackagesMedia([packageDoc]);

    return {
      success: true,
      data: enrichedPackage,
    };
  } catch (error) {
    logError("package-service", "updatePackage.error", error, { id, fields: Object.keys(params || {}) });
    console.error("Update package error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to update package",
    };
  }
}

/**
 * Delete package
 */
export async function deletePackage(id: string) {
  try {
    logInfo("package-service", "deletePackage.start", { id });
    await ensureDBConnection();

    const packageDoc = await Package.findByIdAndDelete(id);

    if (!packageDoc) {
      return { success: false, error: "Package not found" };
    }

    return { success: true };
  } catch (error) {
    logError("package-service", "deletePackage.error", error, { id });
    console.error("Delete package error:", error);
    return {
      success: false,
      error: "Failed to delete package",
    };
  }
}

/**
 * Get featured packages
 */
export async function getFeaturedPackages(limit: number = 6) {
  try {
    logInfo("package-service", "getFeaturedPackages.start", { limit });
    await ensureDBConnection();

    const packages = await Package.find({
      status: "published",
      isFeatured: true,
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    const enrichedPackages = await enrichPackagesMedia(packages);

    return {
      success: true,
      data: enrichedPackages,
    };
  } catch (error) {
    logError("package-service", "getFeaturedPackages.error", error, { limit });
    console.error("Get featured packages error:", error);
    return {
      success: false,
      error: "Failed to fetch featured packages",
      data: [],
    };
  }
}

/**
 * Get popular packages
 */
export async function getPopularPackages(limit: number = 6) {
  try {
    logInfo("package-service", "getPopularPackages.start", { limit });
    await ensureDBConnection();

    const packages = await Package.find({
      status: "published",
      isPopular: true,
    })
      .sort({ bookingCount: -1, viewCount: -1 })
      .limit(limit)
      .lean();

    const enrichedPackages = await enrichPackagesMedia(packages);

    return {
      success: true,
      data: enrichedPackages,
    };
  } catch (error) {
    logError("package-service", "getPopularPackages.error", error, { limit });
    console.error("Get popular packages error:", error);
    return {
      success: false,
      error: "Failed to fetch popular packages",
      data: [],
    };
  }
}

/**
 * Search packages
 */
export async function searchPackages(
  searchTerm: string,
  filters: Partial<PackageFilters> = {},
) {
  try {
    logInfo("package-service", "searchPackages.start", { searchTerm, filters });
    await ensureDBConnection();

    const query: any = {
      status: "published",
      $or: [
        { title: new RegExp(searchTerm, "i") },
        { destination: new RegExp(searchTerm, "i") },
        { overview: new RegExp(searchTerm, "i") },
        { tags: new RegExp(searchTerm, "i") },
      ],
    };

    // Apply additional filters
    if (filters.categories && filters.categories.length > 0) {
      query.categories = { $in: filters.categories };
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.price = {};
      if (filters.minPrice !== undefined) query.price.$gte = filters.minPrice;
      if (filters.maxPrice !== undefined) query.price.$lte = filters.maxPrice;
    }

    const packages = await Package.find(query)
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const enrichedPackages = await enrichPackagesMedia(packages);

    return {
      success: true,
      data: enrichedPackages,
    };
  } catch (error) {
    logError("package-service", "searchPackages.error", error, { searchTerm, filters });
    console.error("Search packages error:", error);
    return {
      success: false,
      error: "Failed to search packages",
      data: [],
    };
  }
}

/**
 * Get package statistics
 */
export async function getPackageStats() {
  try {
    logInfo("package-service", "getPackageStats.start");
    await ensureDBConnection();

    const [total, published, draft, archived, featured, popular] =
      await Promise.all([
        Package.countDocuments(),
        Package.countDocuments({ status: "published" }),
        Package.countDocuments({ status: "draft" }),
        Package.countDocuments({ status: "archived" }),
        Package.countDocuments({ isFeatured: true }),
        Package.countDocuments({ isPopular: true }),
      ]);

    const topViewed = await Package.find({ status: "published" })
      .sort({ viewCount: -1 })
      .limit(10)
      .select("title slug viewCount")
      .lean();

    const topBooked = await Package.find({ status: "published" })
      .sort({ bookingCount: -1 })
      .limit(10)
      .select("title slug bookingCount")
      .lean();

    return {
      success: true,
      data: {
        total,
        published,
        draft,
        archived,
        featured,
        popular,
        topViewed,
        topBooked,
      },
    };
  } catch (error) {
    logError("package-service", "getPackageStats.error", error);
    console.error("Get package stats error:", error);
    return {
      success: false,
      error: "Failed to get statistics",
    };
  }
}

/**
 * Get packages by category
 */
export async function getPackagesByCategory(
  category: PackageCategory,
  limit: number = 12,
) {
  try {
    logInfo("package-service", "getPackagesByCategory.start", { category, limit });
    await ensureDBConnection();

    const packages = await Package.find({
      status: "published",
      categories: category,
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    const enrichedPackages = await enrichPackagesMedia(packages);

    return {
      success: true,
      data: enrichedPackages,
    };
  } catch (error) {
    logError("package-service", "getPackagesByCategory.error", error, { category, limit });
    console.error("Get packages by category error:", error);
    return {
      success: false,
      error: "Failed to fetch packages",
      data: [],
    };
  }
}

/**
 * Increment package booking count
 */
export async function incrementPackageBooking(id: string) {
  try {
    logInfo("package-service", "incrementPackageBooking.start", { id });
    await ensureDBConnection();

    await Package.findByIdAndUpdate(id, { $inc: { bookingCount: 1 } });

    return { success: true };
  } catch (error) {
    logError("package-service", "incrementPackageBooking.error", error, { id });
    console.error("Increment booking error:", error);
    return {
      success: false,
      error: "Failed to update booking count",
    };
  }
}
