"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { Package as PackageType } from "@/types/package";
import { logDebug, logError, logInfo } from "@/lib/utils/debug-logger";
import {
  getAllPackages as getAllPackagesService,
  getPackageBySlug as getPackageBySlugService,
  getPackageById as getPackageByIdService,
  createPackage as createPackageService,
  updatePackage as updatePackageService,
  deletePackage as deletePackageService,
  getFeaturedPackages as getFeaturedPackagesService,
  getPopularPackages as getPopularPackagesService,
  searchPackages as searchPackagesService,
  getPackageStats as getPackageStatsService,
} from "@/lib/services/package.service";

type PackageFilters = {
  search?: string;
  status?: string;
  categories?: string;
  destination?: string;
  minPrice?: number;
  maxPrice?: number;
  minDays?: number;
  maxDays?: number;
  isFeatured?: boolean;
  isPopular?: boolean;
  isBestSeller?: boolean;
  tags?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
};

type ActionResult<T = unknown> = Promise<{
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
  errors?: unknown;
}>;

// Get token from cookies
async function getAuthToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  logDebug("package-actions", "auth.token.read", { hasToken: Boolean(token) });
  return token;
}

export async function getAllPackages(
  filters?: PackageFilters,
): Promise<PackageType[]> {
  try {
    logInfo("package-actions", "getAllPackages.start", { filters });

    // Build service filters
    const serviceFilters: Record<string, unknown> = {};
    if (filters?.status) serviceFilters.status = filters.status;
    if (filters?.categories) serviceFilters.categories = filters.categories.split(",");
    if (filters?.destination) serviceFilters.destination = filters.destination;
    if (filters?.minPrice !== undefined) serviceFilters.minPrice = filters.minPrice;
    if (filters?.maxPrice !== undefined) serviceFilters.maxPrice = filters.maxPrice;
    if (filters?.minDays !== undefined) serviceFilters.minDays = filters.minDays;
    if (filters?.maxDays !== undefined) serviceFilters.maxDays = filters.maxDays;
    if (filters?.isFeatured !== undefined) serviceFilters.isFeatured = filters.isFeatured;
    if (filters?.isPopular !== undefined) serviceFilters.isPopular = filters.isPopular;
    if (filters?.isBestSeller !== undefined) serviceFilters.isBestSeller = filters.isBestSeller;
    if (filters?.tags) serviceFilters.tags = filters.tags.split(",");
    if (filters?.search) serviceFilters.search = filters.search;
    if (filters?.page) serviceFilters.page = filters.page;
    if (filters?.limit) serviceFilters.limit = filters.limit;
    if (filters?.sortBy) serviceFilters.sortBy = filters.sortBy;
    if (filters?.sortOrder) serviceFilters.sortOrder = filters.sortOrder;

    const result = await getAllPackagesService(serviceFilters as Parameters<typeof getAllPackagesService>[0]);

    if (!result.success) {
      throw new Error(result.error || "Failed to fetch packages");
    }

    logDebug("package-actions", "getAllPackages.success", {
      count: Array.isArray(result.data) ? result.data.length : 0,
    });
    // Serialize to strip Mongoose toJSON / ObjectId wrappers
    return JSON.parse(JSON.stringify(result.data || [])) as PackageType[];
  } catch (err: unknown) {
    logError("package-actions", "getAllPackages.error", err, { filters });
    console.error("Get packages error:", err);
    return [];
  }
}

export async function getPackage(
  idOrSlug: string,
): Promise<PackageType | null> {
  try {
    logInfo("package-actions", "getPackage.start", { idOrSlug });

    // Try slug first, then ID
    let result = await getPackageBySlugService(idOrSlug, false);
    if (!result.success || !result.data) {
      result = await getPackageByIdService(idOrSlug, false);
    }

    if (!result.success || !result.data) return null;

    logDebug("package-actions", "getPackage.success", {
      idOrSlug,
      found: Boolean(result.data),
    });
    return (result.data as unknown as PackageType) || null;
  } catch (err: unknown) {
    logError("package-actions", "getPackage.error", err, { idOrSlug });
    console.error("Get package error:", err);
    return null;
  }
}

export async function getPackageBySlugAction(slug: string) {
  return await getPackage(slug);
}

export async function getAllCategoriesAction(): Promise<string[]> {
  try {
    const packages = await getAllPackages({ status: "published" });
    const categories = new Set<string>();
    packages.forEach((p: PackageType) =>
      p.categories?.forEach((c: string) => categories.add(c)),
    );
    return Array.from(categories).sort();
  } catch (err: unknown) {
    console.error("Get categories error:", err);
    return [];
  }
}

// Create Package
export async function createPackageAction(
  packageData: Partial<PackageType>,
  token?: string,
): ActionResult<PackageType> {
  try {
    logInfo("package-actions", "createPackage.start", {
      slug: packageData.slug,
      title: packageData.title,
      hasTokenParam: Boolean(token),
    });
    const authToken = token || (await getAuthToken());

    if (!authToken) {
      throw new Error("Authentication required");
    }

    const result = await createPackageService({
      ...packageData,
      createdBy: "admin",
    } as Parameters<typeof createPackageService>[0]);

    logDebug("package-actions", "createPackage.response", {
      success: result.success,
    });

    if (!result.success) {
      throw new Error(result.error || "Failed to create package");
    }

    revalidatePath("/admin/packages");
    revalidatePath("/packages");
    revalidatePath("/");

    return {
      success: true,
      message: "Package created successfully",
      data: result.data as unknown as PackageType,
    };
  } catch (err: unknown) {
    logError("package-actions", "createPackage.error", err, {
      slug: packageData.slug,
      title: packageData.title,
    });
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Create package error:", err);
    return { success: false, message };
  }
}

// Update Package
export async function updatePackageAction(
  slug: string,
  packageData: Partial<PackageType>,
  token?: string,
): ActionResult<PackageType> {
  try {
    logInfo("package-actions", "updatePackage.start", {
      slug,
      fields: Object.keys(packageData || {}),
      hasTokenParam: Boolean(token),
    });
    const authToken = token || (await getAuthToken());

    if (!authToken) {
      throw new Error("Authentication required");
    }

    // Get the package ID from slug first
    const existingResult = await getPackageBySlugService(slug, false);
    if (!existingResult.success || !existingResult.data) {
      throw new Error("Package not found");
    }
    const pkgData = existingResult.data as unknown as Record<string, unknown>;
    const pkgId = (pkgData._id || pkgData.id || "") as string;

    const result = await updatePackageService(pkgId.toString(), {
      ...packageData,
      updatedBy: "admin",
    } as Parameters<typeof updatePackageService>[1]);

    logDebug("package-actions", "updatePackage.response", {
      slug,
      success: result.success,
    });

    if (!result.success) {
      throw new Error(result.error || "Failed to update package");
    }

    revalidatePath("/admin/packages");
    revalidatePath(`/packages/${slug}`);
    revalidatePath("/packages");
    revalidatePath("/");

    return {
      success: true,
      message: "Package updated successfully",
      data: result.data as unknown as PackageType,
    };
  } catch (err: unknown) {
    logError("package-actions", "updatePackage.error", err, {
      slug,
      fields: Object.keys(packageData || {}),
    });
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Update package error:", err);
    return { success: false, message };
  }
}

// Delete Package
export async function deletePackageAction(
  slug: string,
  token?: string,
): ActionResult<null> {
  try {
    logInfo("package-actions", "deletePackage.start", { slug, hasTokenParam: Boolean(token) });
    const authToken = token || (await getAuthToken());

    if (!authToken) {
      throw new Error("Authentication required");
    }

    // Get the package ID from slug first
    const existingResult = await getPackageBySlugService(slug, false);
    if (!existingResult.success || !existingResult.data) {
      throw new Error("Package not found");
    }
    const pkgData = existingResult.data as unknown as Record<string, unknown>;
    const pkgId = (pkgData._id || pkgData.id || "") as string;

    const result = await deletePackageService(pkgId.toString());

    logDebug("package-actions", "deletePackage.response", {
      slug,
      success: result.success,
    });

    if (!result.success) {
      throw new Error(result.error || "Failed to delete package");
    }

    revalidatePath("/admin/packages");
    revalidatePath("/packages");
    revalidatePath("/");

    return { success: true, message: "Package deleted successfully" };
  } catch (err: unknown) {
    logError("package-actions", "deletePackage.error", err, { slug });
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Delete package error:", err);
    return { success: false, message };
  }
}

// Toggle Featured Package
export async function toggleFeaturedPackageAction(
  slug: string,
  isFeatured: boolean,
  token?: string,
) {
  try {
    logInfo("package-actions", "toggleFeatured.start", {
      slug,
      isFeatured,
      hasTokenParam: Boolean(token),
    });
    const authToken = token || (await getAuthToken());

    if (!authToken) {
      throw new Error("Authentication required");
    }

    // Get the package ID from slug first
    const existingResult = await getPackageBySlugService(slug, false);
    if (!existingResult.success || !existingResult.data) {
      throw new Error("Package not found");
    }
    const pkgData = existingResult.data as unknown as Record<string, unknown>;
    const pkgId = (pkgData._id || pkgData.id || "") as string;

    const result = await updatePackageService(pkgId.toString(), {
      isFeatured,
      updatedBy: "admin",
    } as Parameters<typeof updatePackageService>[1]);

    logDebug("package-actions", "toggleFeatured.response", {
      slug,
      isFeatured,
      success: result.success,
    });

    if (!result.success) {
      throw new Error(result.error || "Failed to update package");
    }

    revalidatePath("/admin/packages");
    revalidatePath("/");

    return {
      success: true,
      message: `Package ${isFeatured ? "featured" : "removed from featured"}`,
    };
  } catch (err: unknown) {
    logError("package-actions", "toggleFeatured.error", err, { slug, isFeatured });
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("Toggle featured error:", err);
    return { success: false, message };
  }
}

// Get Package Statistics
export async function getPackageStatsAction() {
  try {
    logInfo("package-actions", "getPackageStats.start");
    const token = await getAuthToken();

    if (!token) {
      throw new Error("Authentication required");
    }

    const result = await getPackageStatsService();

    logDebug("package-actions", "getPackageStats.response", {
      success: result.success,
    });

    if (!result.success) {
      throw new Error("Failed to fetch statistics");
    }

    return result.data;
  } catch (err: unknown) {
    logError("package-actions", "getPackageStats.error", err);
    console.error("Get stats error:", err);
    return null;
  }
}

// Get Featured Packages
export async function getFeaturedPackagesAction(limit: number = 6) {
  try {
    logInfo("package-actions", "getFeaturedPackages.start", { limit });

    const result = await getFeaturedPackagesService(limit);

    logDebug("package-actions", "getFeaturedPackages.response", {
      limit,
      success: result.success,
      count: Array.isArray(result.data) ? result.data.length : 0,
    });

    if (!result.success) {
      throw new Error("Failed to fetch featured packages");
    }

    return result.data || [];
  } catch (err: unknown) {
    logError("package-actions", "getFeaturedPackages.error", err, { limit });
    console.error("Get featured packages error:", err);
    return [];
  }
}

// Get Popular Packages
export async function getPopularPackagesAction(limit: number = 6) {
  try {
    logInfo("package-actions", "getPopularPackages.start", { limit });

    const result = await getPopularPackagesService(limit);

    logDebug("package-actions", "getPopularPackages.response", {
      limit,
      success: result.success,
      count: Array.isArray(result.data) ? result.data.length : 0,
    });

    if (!result.success) {
      throw new Error("Failed to fetch popular packages");
    }

    return result.data || [];
  } catch (err: unknown) {
    logError("package-actions", "getPopularPackages.error", err, { limit });
    console.error("Get popular packages error:", err);
    return [];
  }
}

// Search Packages
export async function searchPackagesAction(
  query: string,
  filters?: PackageFilters,
): Promise<PackageType[]> {
  try {
    logInfo("package-actions", "searchPackages.start", { query, filters });

    const serviceFilters: Record<string, unknown> = {};
    if (filters?.categories) serviceFilters.categories = filters.categories.split(",");
    if (filters?.minPrice !== undefined) serviceFilters.minPrice = filters.minPrice;
    if (filters?.maxPrice !== undefined) serviceFilters.maxPrice = filters.maxPrice;

    const result = await searchPackagesService(query, serviceFilters as Parameters<typeof searchPackagesService>[1]);

    logDebug("package-actions", "searchPackages.response", {
      query,
      success: result.success,
      count: Array.isArray(result.data) ? result.data.length : 0,
    });

    if (!result.success) {
      throw new Error("Failed to search packages");
    }

    return (result.data || []) as unknown as PackageType[];
  } catch (err: unknown) {
    logError("package-actions", "searchPackages.error", err, { query, filters });
    console.error("Search packages error:", err);
    return [];
  }
}

// Clean all packages from database (admin only)
export async function cleanAllPackagesAction(
  token?: string,
): ActionResult<null> {
  try {
    logInfo("package-actions", "cleanAllPackages.start", { hasTokenParam: Boolean(token) });
    const authToken = token || (await getAuthToken());
    if (!authToken) {
      return { success: false, message: "Authentication required" };
    }

    // Get all packages first
    const packages = await getAllPackages();
    logDebug("package-actions", "cleanAllPackages.fetched", { count: packages.length });

    if (packages.length === 0) {
      return { success: true, message: "No packages to delete", count: 0 };
    }

    // Delete each package
    let deletedCount = 0;
    const errors = [];

    for (const pkg of packages) {
      try {
        const pkgId = ((pkg as unknown as Record<string, unknown>)._id || pkg.id || pkg.slug) as string;
        const result = await deletePackageService(pkgId);

        if (result.success) {
          deletedCount++;
          logDebug("package-actions", "cleanAllPackages.itemDeleted", { slug: pkg.slug, deletedCount });
        } else {
          errors.push({
            slug: pkg.slug,
            error: result.error ?? "Unknown error",
          });
          logDebug("package-actions", "cleanAllPackages.itemFailed", { slug: pkg.slug, error: result.error ?? "unknown" });
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push({ slug: pkg.slug, error: msg });
        logError("package-actions", "cleanAllPackages.itemError", err, { slug: pkg.slug });
      }
    }

    revalidatePath("/admin/packages");

    return {
      success: true,
      message: `Successfully deleted ${deletedCount} out of ${packages.length} packages`,
      count: deletedCount,
      errors: errors.length > 0 ? errors : undefined,
    };
  } catch (err: unknown) {
    logError("package-actions", "cleanAllPackages.error", err);
    const message =
      err instanceof Error ? err.message : "Failed to clean packages";
    console.error("Clean packages error:", err);
    return { success: false, message };
  }
}
