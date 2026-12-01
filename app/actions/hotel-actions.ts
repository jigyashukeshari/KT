"use server";

/**
 * Hotel Server Actions
 * All operations go directly through the service layer — no HTTP roundtrip.
 */

import { Hotel } from "@/types/hotel";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { logDebug, logError, logInfo } from "@/lib/utils/debug-logger";
import {
  getAllHotels as getAllHotelsService,
  getHotelById as getHotelByIdService,
  getHotelByIdForEdit as getHotelByIdForEditService,
  createHotel as createHotelService,
  updateHotel as updateHotelService,
  deleteHotel as deleteHotelService,
  getFeaturedHotels as getFeaturedHotelsService,
  searchHotels as searchHotelsService,
} from "@/lib/services/hotel-service";

// Get token from cookies
async function getAuthToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  logDebug("hotel-actions", "auth.token.read", { hasToken: Boolean(token) });
  return token;
}

/**
 * Get all hotels (Public)
 */
export async function getAllHotels() {
  try {
    logInfo("hotel-actions", "getAllHotels.start");

    const result = await getAllHotelsService();

    logDebug("hotel-actions", "getAllHotels.response", {
      success: result.success,
      count: Array.isArray(result.data) ? result.data.length : 0,
    });

    if (!result.success) throw new Error("Failed to fetch hotels");

    return result.data || [];
  } catch (error) {
    logError("hotel-actions", "getAllHotels.error", error);
    console.error("Error fetching hotels:", error);
    return [];
  }
}

/**
 * Get only active hotels for public listing
 */
export async function getActiveHotels() {
  try {
    logInfo("hotel-actions", "getActiveHotels.start");

    const result = await getAllHotelsService({ status: "active" });

    logDebug("hotel-actions", "getActiveHotels.response", {
      success: result.success,
      count: Array.isArray(result.data) ? result.data.length : 0,
    });

    if (!result.success) throw new Error("Failed to fetch active hotels");

    return result.data || [];
  } catch (error) {
    logError("hotel-actions", "getActiveHotels.error", error);
    console.error("Error fetching active hotels:", error);
    return [];
  }
}

/**
 * Get hotel by ID (Public)
 */
export async function getHotel(id: string) {
  try {
    logInfo("hotel-actions", "getHotel.start", { id });

    const result = await getHotelByIdService(id);

    logDebug("hotel-actions", "getHotel.response", {
      id,
      success: result.success,
      found: Boolean(result.data),
    });

    if (!result.success) return undefined;

    return result.data;
  } catch (error) {
    logError("hotel-actions", "getHotel.error", error, { id });
    console.error("Error fetching hotel:", error);
    return undefined;
  }
}

/**
 * Get hotel by ID for admin edit form (raw media IDs)
 */
export async function getHotelForAdminEdit(id: string) {
  try {
    logInfo("hotel-actions", "getHotelForAdminEdit.start", { id });

    const result = await getHotelByIdForEditService(id);

    logDebug("hotel-actions", "getHotelForAdminEdit.response", {
      id,
      success: result.success,
      found: Boolean(result.data),
    });

    if (!result.success) return undefined;

    return result.data;
  } catch (error) {
    logError("hotel-actions", "getHotelForAdminEdit.error", error, { id });
    console.error("Error fetching hotel for admin edit:", error);
    return undefined;
  }
}

/**
 * Save or Update Hotel (Admin Only)
 */
export async function saveHotelAction(prevState: unknown, formData: FormData) {
  try {
    logInfo("hotel-actions", "saveHotel.start", {
      hasPrevState: Boolean(prevState),
      formDataKeys: Array.from(formData.keys()),
    });
    const hotelDataRaw = formData.get("hotelData") as string;
    const token = formData.get("token") as string;

    if (!hotelDataRaw) throw new Error("Missing hotel data");
    if (!token) throw new Error("Authentication required");

    const hotelData: Hotel = JSON.parse(hotelDataRaw);

    if (!hotelData.name || !hotelData.price) {
      throw new Error("Name and Price are required");
    }

    const isUpdate = !!hotelData.id;

    let result;
    if (isUpdate) {
      result = await updateHotelService(hotelData.id!, {
        ...hotelData,
        updatedBy: "admin",
      } as Parameters<typeof updateHotelService>[1]);
    } else {
      result = await createHotelService({
        ...hotelData,
        createdBy: "admin",
      } as Parameters<typeof createHotelService>[0]);
    }

    if (!result.success) {
      logDebug("hotel-actions", "saveHotel.response.error", {
        error: result.error,
      });
      throw new Error(result.error || "Failed to save hotel");
    }

    logDebug("hotel-actions", "saveHotel.success", {
      isUpdate,
      id: (result.data as Record<string, unknown>)?.id,
    });

    revalidatePath("/admin/hotels");
    revalidatePath("/hotels");
    revalidatePath("/");

    return {
      success: true,
      message: `Hotel ${isUpdate ? "updated" : "created"} successfully`,
      hotel: result.data,
    };
  } catch (error: unknown) {
    logError("hotel-actions", "saveHotel.error", error);
    const message = error instanceof Error ? error.message : "Failed to save hotel";
    return {
      success: false,
      error: message,
    };
  }
}

/**
 * Delete Hotel (Admin Only)
 */
export async function deleteHotelAction(id: string, token: string) {
  try {
    logInfo("hotel-actions", "deleteHotel.start", { id, hasToken: Boolean(token) });
    if (!token) throw new Error("Authentication required");

    const result = await deleteHotelService(id);

    if (!result.success) {
      logDebug("hotel-actions", "deleteHotel.response.error", {
        id,
        error: result.error,
      });
      throw new Error(result.error || "Failed to delete hotel");
    }

    logDebug("hotel-actions", "deleteHotel.success", { id });

    revalidatePath("/admin/hotels");
    revalidatePath("/hotels");
    revalidatePath("/");

    return {
      success: true,
      message: "Hotel deleted successfully",
    };
  } catch (error: unknown) {
    logError("hotel-actions", "deleteHotel.error", error, { id });
    const message = error instanceof Error ? error.message : "Failed to delete hotel";
    return {
      success: false,
      error: message,
    };
  }
}

/**
 * Get featured hotels (Public)
 */
export async function getFeaturedHotels(limit: number = 6) {
  try {
    logInfo("hotel-actions", "getFeaturedHotels.start", { limit });

    const result = await getFeaturedHotelsService(limit);

    if (!result.success) throw new Error("Failed to fetch featured hotels");

    logDebug("hotel-actions", "getFeaturedHotels.success", {
      limit,
      count: Array.isArray(result.data) ? result.data.length : 0,
    });
    return result.data || [];
  } catch (error) {
    logError("hotel-actions", "getFeaturedHotels.error", error, { limit });
    console.error("Error fetching featured hotels:", error);
    return [];
  }
}

/**
 * Search hotels (Public)
 */
export async function searchHotels(query: string, limit: number = 10) {
  try {
    logInfo("hotel-actions", "searchHotels.start", { query, limit });

    const result = await searchHotelsService(query, limit);

    if (!result.success) throw new Error("Failed to search hotels");

    logDebug("hotel-actions", "searchHotels.success", {
      query,
      limit,
      count: Array.isArray(result.data) ? result.data.length : 0,
    });
    return result.data || [];
  } catch (error) {
    logError("hotel-actions", "searchHotels.error", error, { query, limit });
    console.error("Error searching hotels:", error);
    return [];
  }
}

/**
 * Upload Hotel Media (uses Media API) — this one still needs HTTP since it's a file upload
 */
export async function uploadHotelMediaAction(formData: FormData) {
  try {
    logInfo("hotel-actions", "uploadHotelMedia.start", {
      formDataKeys: Array.from(formData.keys()),
    });
    const token = formData.get("token") as string;
    if (!token) throw new Error("Authentication required");

    formData.delete("token");

    // For file uploads, we still need to use the API route
    // Construct URL dynamically at runtime, not module level
    const apiBase = process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

    const response = await fetch(`${apiBase}/api/media/upload`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      logDebug("hotel-actions", "uploadHotelMedia.response.error", {
        status: response.status,
        error,
      });
      throw new Error(error.error || "Failed to upload media");
    }

    const result = await response.json();
    logDebug("hotel-actions", "uploadHotelMedia.success", {
      status: response.status,
      mediaId: result?.data?.id,
      secureUrl: result?.data?.secureUrl,
    });

    return {
      success: true,
      url: result.data.secureUrl,
      mediaId: result.data.id,
    };
  } catch (error: unknown) {
    logError("hotel-actions", "uploadHotelMedia.error", error);
    const message = error instanceof Error ? error.message : "Failed to upload media";
    console.error("Upload failed:", error);
    return {
      success: false,
      message,
    };
  }
}
