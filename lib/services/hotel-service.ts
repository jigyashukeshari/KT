/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Hotel Service
 * Business logic for hotel management
 */

import Hotel, { IHotelDocument, HotelStatus } from "@/lib/models/hotel.model";
import Media from "@/lib/models/media.model";
import { ensureDBConnection } from "@/lib/db/connection";
import { Types } from "mongoose";
import { logDebug, logError, logInfo } from "@/lib/utils/debug-logger";

export interface CreateHotelParams {
  name: string;
  location: string;
  price: number;
  crossPrice?: number;
  rating?: number;
  description: string;
  image: string; // Media ID
  gallery?: string[]; // Array of Media IDs
  contactNumber: string;
  amenities?: string[];
  roomTypes?: string[];
  bookingUrl?: string;
  directionUrl?: string;
  coordinates?: {
    lat: number;
    lng: number;
    latDirection?: "N" | "S";
    lngDirection?: "E" | "W";
  };
  status?: HotelStatus;
  isFeatured?: boolean;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[];
  customScripts?: string;
  createdBy: string;
}

export interface UpdateHotelParams extends Partial<CreateHotelParams> {
  updatedBy: string;
}

export interface HotelFilters {
  status?: HotelStatus;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  isFeatured?: boolean;
  amenities?: string[];
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// type MediaInfo = {
//   _id: string;
//   secureUrl: string;
// };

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
    if (mediaObj._id && /^[a-f\d]{24}$/i.test(mediaObj._id))
      return mediaObj._id;
    if (mediaObj.id && /^[a-f\d]{24}$/i.test(mediaObj.id)) return mediaObj.id;
  }

  return undefined;
}

async function resolveMediaUrls(hotel: IHotelDocument): Promise<any> {
  try {
    logDebug("hotel-service", "resolveMediaUrls.start", {
      hotelId: hotel?._id?.toString?.(),
      hasImage: Boolean(hotel?.image),
      galleryCount: Array.isArray(hotel?.gallery) ? hotel.gallery.length : 0,
    });
    let imageUrl = hotel.image;
    const galleryUrls: string[] = [];

    // Resolve main image
    if (hotel.image && !isHttpUrl(hotel.image)) {
      const mediaId = extractMediaId(hotel.image);
      if (mediaId) {
        const media = await Media.findById(mediaId);
        if (media) imageUrl = media.secureUrl;
      }
    }

    // Resolve gallery images
    if (hotel.gallery && hotel.gallery.length > 0) {
      const galleryIds = hotel.gallery
        .map((item) => extractMediaId(item))
        .filter((id): id is string => Boolean(id));

      if (galleryIds.length > 0) {
        const mediaItems = await Media.find({ _id: { $in: galleryIds } });
        const mediaMap = new Map<string, string>(
          mediaItems.map((m) => [m._id.toString(), m.secureUrl])
        );

        for (const item of hotel.gallery) {
          if (isHttpUrl(item)) {
            galleryUrls.push(item);
          } else {
            const id = extractMediaId(item);
            if (id && mediaMap.has(id)) {
              galleryUrls.push(mediaMap.get(id)!);
            }
          }
        }
      }
    }

    return {
      id: hotel._id.toString(),
      name: hotel.name,
      location: hotel.location,
      price: hotel.price,
      crossPrice: hotel.crossPrice,
      rating: hotel.rating,
      description: hotel.description,
      image: imageUrl,
      gallery: galleryUrls,
      contactNumber: hotel.contactNumber,
      amenities: hotel.amenities,
      roomTypes: hotel.roomTypes,
      bookingUrl: hotel.bookingUrl,
      directionUrl: hotel.directionUrl,
      coordinates: hotel.coordinates,
      status: hotel.status,
      isFeatured: hotel.isFeatured,
      metaTitle: hotel.metaTitle,
      metaDescription: hotel.metaDescription,
      metaKeywords: hotel.metaKeywords,
      customScripts: hotel.customScripts,
      viewCount: hotel.viewCount,
      createdBy: hotel.createdBy,
      updatedBy: hotel.updatedBy,
      createdAt: hotel.createdAt.toISOString(),
      updatedAt: hotel.updatedAt.toISOString(),
    };
  } catch (error) {
    logError("hotel-service", "resolveMediaUrls.error", error, {
      hotelId: hotel?._id?.toString?.(),
    });
    console.error("Error resolving media URLs:", error);
    return {
      id: hotel._id.toString(),
      name: hotel.name,
      location: hotel.location,
      price: hotel.price,
      crossPrice: hotel.crossPrice,
      rating: hotel.rating,
      description: hotel.description,
      image: hotel.image,
      gallery: hotel.gallery,
      contactNumber: hotel.contactNumber,
      amenities: hotel.amenities,
      roomTypes: hotel.roomTypes,
      bookingUrl: hotel.bookingUrl,
      directionUrl: hotel.directionUrl,
      coordinates: hotel.coordinates,
      status: hotel.status,
      isFeatured: hotel.isFeatured,
      metaTitle: hotel.metaTitle,
      metaDescription: hotel.metaDescription,
      metaKeywords: hotel.metaKeywords,
      customScripts: hotel.customScripts,
      viewCount: hotel.viewCount,
      createdBy: hotel.createdBy,
      updatedBy: hotel.updatedBy,
      createdAt: hotel.createdAt.toISOString(),
      updatedAt: hotel.updatedAt.toISOString(),
    };
  }
}

/**
 * Create a new hotel
 */
export async function createHotel(params: CreateHotelParams) {
  try {
    logInfo("hotel-service", "createHotel.start", {
      name: params.name,
      location: params.location,
      status: params.status,
      isFeatured: params.isFeatured,
    });
    await ensureDBConnection();

    // Validate media references
    const mediaId = extractMediaId(params.image);
    if (!mediaId) {
      return {
        success: false,
        error: "Invalid image media reference",
      };
    }

    const imageMedia = await Media.findById(mediaId);
    if (!imageMedia) {
      return {
        success: false,
        error: "Image media not found",
      };
    }

    // Validate gallery media if provided
    if (params.gallery && params.gallery.length > 0) {
      const galleryIds = params.gallery
        .map((item) => extractMediaId(item))
        .filter((id): id is string => Boolean(id));

      if (galleryIds.length > 0) {
        const galleryMedia = await Media.find({ _id: { $in: galleryIds } });
        if (galleryMedia.length !== galleryIds.length) {
          return {
            success: false,
            error: "Some gallery media references are invalid",
          };
        }
      }
    }

    const hotel = new Hotel({
      ...params,
      status: params.status || "active",
      isFeatured: params.isFeatured || false,
      viewCount: 0,
      metaKeywords: params.metaKeywords || [],
    });

    await hotel.save();

    const hotelData = await resolveMediaUrls(hotel);

    return {
      success: true,
      data: hotelData,
    };
  } catch (error: any) {
    logError("hotel-service", "createHotel.error", error, {
      name: params.name,
      location: params.location,
    });
    console.error("Error creating hotel:", error);
    return {
      success: false,
      error: error.message || "Failed to create hotel",
    };
  }
}

/**
 * Get hotel by ID
 */
export async function getHotelById(id: string) {
  try {
    logInfo("hotel-service", "getHotelById.start", { id });
    await ensureDBConnection();

    if (!Types.ObjectId.isValid(id)) {
      return {
        success: false,
        error: "Invalid hotel ID",
      };
    }

    const hotel = await Hotel.findById(id).lean();

    if (!hotel) {
      return {
        success: false,
        error: "Hotel not found",
      };
    }

    const hotelData = await resolveMediaUrls(hotel);

    return {
      success: true,
      data: hotelData,
    };
  } catch (error: any) {
    logError("hotel-service", "getHotelById.error", error, { id });
    console.error("Error getting hotel:", error);
    return {
      success: false,
      error: error.message || "Failed to get hotel",
    };
  }
}

/**
 * Get hotel by ID for admin editing (returns media IDs, not resolved URLs)
 */
export async function getHotelByIdForEdit(id: string) {
  try {
    logInfo("hotel-service", "getHotelByIdForEdit.start", { id });
    await ensureDBConnection();

    if (!Types.ObjectId.isValid(id)) {
      return {
        success: false,
        error: "Invalid hotel ID",
      };
    }

    const hotel = await Hotel.findById(id);

    if (!hotel) {
      return {
        success: false,
        error: "Hotel not found",
      };
    }

    return {
      success: true,
      data: {
        id: hotel._id.toString(),
        name: hotel.name,
        location: hotel.location,
        price: hotel.price,
        crossPrice: hotel.crossPrice,
        rating: hotel.rating,
        description: hotel.description,
        image: hotel.image,
        gallery: Array.isArray(hotel.gallery) ? hotel.gallery : [],
        contactNumber: hotel.contactNumber,
        amenities: Array.isArray(hotel.amenities) ? hotel.amenities : [],
        roomTypes: Array.isArray(hotel.roomTypes) ? hotel.roomTypes : [],
        bookingUrl: hotel.bookingUrl,
        directionUrl: hotel.directionUrl,
        coordinates: hotel.coordinates
          ? {
              lat: Math.abs(Number(hotel.coordinates.lat)),
              lng: Math.abs(Number(hotel.coordinates.lng)),
              latDirection:
                hotel.coordinates.latDirection ||
                (Number(hotel.coordinates.lat) < 0 ? "S" : "N"),
              lngDirection:
                hotel.coordinates.lngDirection ||
                (Number(hotel.coordinates.lng) < 0 ? "W" : "E"),
            }
          : undefined,
        status: hotel.status,
        isFeatured: hotel.isFeatured,
        metaTitle: hotel.metaTitle,
        metaDescription: hotel.metaDescription,
        metaKeywords: hotel.metaKeywords,
        customScripts: hotel.customScripts,
        viewCount: hotel.viewCount,
        createdBy: hotel.createdBy ? String(hotel.createdBy) : undefined,
        updatedBy: hotel.updatedBy ? String(hotel.updatedBy) : undefined,
        createdAt: hotel.createdAt ? new Date(hotel.createdAt).toISOString() : new Date().toISOString(),
        updatedAt: hotel.updatedAt ? new Date(hotel.updatedAt).toISOString() : new Date().toISOString(),
      },
    };
  } catch (error: any) {
    logError("hotel-service", "getHotelByIdForEdit.error", error, { id });
    console.error("Error getting hotel for edit:", error);
    return {
      success: false,
      error: error.message || "Failed to get hotel",
    };
  }
}

/**
 * Get all hotels with filters and pagination
 */
export async function getAllHotels(filters: HotelFilters = {}) {
  try {
    logInfo("hotel-service", "getAllHotels.start", { filters });
    await ensureDBConnection();

    const query: any = {};

    // Status filter
    if (filters.status) {
      query.status = filters.status;
    }

    // Location filter
    if (filters.location) {
      query.location = { $regex: filters.location, $options: "i" };
    }

    // Price range filter
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      query.price = {};
      if (filters.minPrice !== undefined) {
        query.price.$gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        query.price.$lte = filters.maxPrice;
      }
    }

    // Rating filter
    if (filters.minRating !== undefined) {
      query.rating = { $gte: filters.minRating };
    }

    // Featured filter
    if (filters.isFeatured !== undefined) {
      query.isFeatured = filters.isFeatured;
    }

    // Amenities filter
    if (filters.amenities && filters.amenities.length > 0) {
      query.amenities = { $in: filters.amenities };
    }

    // Search filter (name, location, description)
    if (filters.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: "i" } },
        { location: { $regex: filters.search, $options: "i" } },
        { description: { $regex: filters.search, $options: "i" } },
      ];
    }

    // Pagination
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const skip = (page - 1) * limit;

    // Sorting
    const sortBy = filters.sortBy || "createdAt";
    const sortOrder = filters.sortOrder === "asc" ? 1 : -1;
    const sort: any = { [sortBy]: sortOrder };

    const [hotels, total] = await Promise.all([
      Hotel.find(query).sort(sort).skip(skip).limit(limit).lean(),
      Hotel.countDocuments(query),
    ]);

    const hotelsWithUrls = await Promise.all(
      hotels.map((hotel) => resolveMediaUrls(hotel as IHotelDocument))
    );

    return {
      success: true,
      data: hotelsWithUrls,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error: any) {
    logError("hotel-service", "getAllHotels.error", error, { filters });
    console.error("Error getting hotels:", error);
    return {
      success: false,
      error: error.message || "Failed to get hotels",
    };
  }
}

/**
 * Update hotel
 */
export async function updateHotel(id: string, params: UpdateHotelParams) {
  try {
    logInfo("hotel-service", "updateHotel.start", { id, fields: Object.keys(params || {}) });
    await ensureDBConnection();

    if (!Types.ObjectId.isValid(id)) {
      return {
        success: false,
        error: "Invalid hotel ID",
      };
    }

    const hotel = await Hotel.findById(id);

    if (!hotel) {
      return {
        success: false,
        error: "Hotel not found",
      };
    }

    // Validate media references if updating
    if (params.image) {
      const mediaId = extractMediaId(params.image);
      if (!mediaId) {
        return {
          success: false,
          error: "Invalid image media reference",
        };
      }

      const imageMedia = await Media.findById(mediaId);
      if (!imageMedia) {
        return {
          success: false,
          error: "Image media not found",
        };
      }
    }

    // Validate gallery media if provided
    if (params.gallery && params.gallery.length > 0) {
      const galleryIds = params.gallery
        .map((item) => extractMediaId(item))
        .filter((id): id is string => Boolean(id));

      if (galleryIds.length > 0) {
        const galleryMedia = await Media.find({ _id: { $in: galleryIds } });
        if (galleryMedia.length !== galleryIds.length) {
          return {
            success: false,
            error: "Some gallery media references are invalid",
          };
        }
      }
    }

    Object.assign(hotel, params);
    await hotel.save();

    const hotelData = await resolveMediaUrls(hotel);

    return {
      success: true,
      data: hotelData,
    };
  } catch (error: any) {
    logError("hotel-service", "updateHotel.error", error, { id, fields: Object.keys(params || {}) });
    console.error("Error updating hotel:", error);
    return {
      success: false,
      error: error.message || "Failed to update hotel",
    };
  }
}

/**
 * Delete hotel
 */
export async function deleteHotel(id: string) {
  try {
    logInfo("hotel-service", "deleteHotel.start", { id });
    await ensureDBConnection();

    if (!Types.ObjectId.isValid(id)) {
      return {
        success: false,
        error: "Invalid hotel ID",
      };
    }

    const hotel = await Hotel.findByIdAndDelete(id);

    if (!hotel) {
      return {
        success: false,
        error: "Hotel not found",
      };
    }

    return {
      success: true,
      message: "Hotel deleted successfully",
    };
  } catch (error: any) {
    logError("hotel-service", "deleteHotel.error", error, { id });
    console.error("Error deleting hotel:", error);
    return {
      success: false,
      error: error.message || "Failed to delete hotel",
    };
  }
}

/**
 * Search hotels
 */
export async function searchHotels(query: string, limit: number = 10) {
  try {
    logInfo("hotel-service", "searchHotels.start", { query, limit });
    await ensureDBConnection();

    const hotels = await Hotel.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { location: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } },
      ],
      status: "active",
    })
      .limit(limit)
      .lean();

    const hotelsWithUrls = await Promise.all(
      hotels.map((hotel) => resolveMediaUrls(hotel as IHotelDocument))
    );

    return {
      success: true,
      data: hotelsWithUrls,
    };
  } catch (error: any) {
    logError("hotel-service", "searchHotels.error", error, { query, limit });
    console.error("Error searching hotels:", error);
    return {
      success: false,
      error: error.message || "Failed to search hotels",
    };
  }
}

/**
 * Get hotels by location
 */
export async function getHotelsByLocation(location: string) {
  try {
    logInfo("hotel-service", "getHotelsByLocation.start", { location });
    await ensureDBConnection();

    const hotels = await Hotel.find({
      location: { $regex: location, $options: "i" },
      status: "active",
    })
      .sort({ rating: -1, viewCount: -1 })
      .lean();

    const hotelsWithUrls = await Promise.all(
      hotels.map((hotel) => resolveMediaUrls(hotel as IHotelDocument))
    );

    return {
      success: true,
      data: hotelsWithUrls,
    };
  } catch (error: any) {
    logError("hotel-service", "getHotelsByLocation.error", error, { location });
    console.error("Error getting hotels by location:", error);
    return {
      success: false,
      error: error.message || "Failed to get hotels by location",
    };
  }
}

/**
 * Get featured hotels
 */
export async function getFeaturedHotels(limit: number = 6) {
  try {
    logInfo("hotel-service", "getFeaturedHotels.start", { limit });
    await ensureDBConnection();

    const hotels = await Hotel.find({
      isFeatured: true,
      status: "active",
    })
      .sort({ rating: -1, viewCount: -1 })
      .limit(limit)
      .lean();

    const hotelsWithUrls = await Promise.all(
      hotels.map((hotel) => resolveMediaUrls(hotel as IHotelDocument))
    );

    return {
      success: true,
      data: hotelsWithUrls,
    };
  } catch (error: any) {
    logError("hotel-service", "getFeaturedHotels.error", error, { limit });
    console.error("Error getting featured hotels:", error);
    return {
      success: false,
      error: error.message || "Failed to get featured hotels",
    };
  }
}

/**
 * Toggle featured status
 */
export async function toggleFeaturedStatus(id: string) {
  try {
    logInfo("hotel-service", "toggleFeaturedStatus.start", { id });
    await ensureDBConnection();

    if (!Types.ObjectId.isValid(id)) {
      return {
        success: false,
        error: "Invalid hotel ID",
      };
    }

    const hotel = await Hotel.findById(id);

    if (!hotel) {
      return {
        success: false,
        error: "Hotel not found",
      };
    }

    hotel.isFeatured = !hotel.isFeatured;
    await hotel.save();

    const hotelData = await resolveMediaUrls(hotel);

    return {
      success: true,
      data: hotelData,
    };
  } catch (error: any) {
    logError("hotel-service", "toggleFeaturedStatus.error", error, { id });
    console.error("Error toggling featured status:", error);
    return {
      success: false,
      error: error.message || "Failed to toggle featured status",
    };
  }
}

/**
 * Update hotel status
 */
export async function updateHotelStatus(id: string, status: HotelStatus) {
  try {
    logInfo("hotel-service", "updateHotelStatus.start", { id, status });
    await ensureDBConnection();

    if (!Types.ObjectId.isValid(id)) {
      return {
        success: false,
        error: "Invalid hotel ID",
      };
    }

    const hotel = await Hotel.findById(id);

    if (!hotel) {
      return {
        success: false,
        error: "Hotel not found",
      };
    }

    hotel.status = status;
    await hotel.save();

    const hotelData = await resolveMediaUrls(hotel);

    return {
      success: true,
      data: hotelData,
    };
  } catch (error: any) {
    logError("hotel-service", "updateHotelStatus.error", error, { id, status });
    console.error("Error updating hotel status:", error);
    return {
      success: false,
      error: error.message || "Failed to update hotel status",
    };
  }
}

/**
 * Increment view count
 */
export async function incrementViewCount(id: string) {
  try {
    logInfo("hotel-service", "incrementViewCount.start", { id });
    await ensureDBConnection();

    if (!Types.ObjectId.isValid(id)) {
      return {
        success: false,
        error: "Invalid hotel ID",
      };
    }

    await Hotel.findByIdAndUpdate(id, { $inc: { viewCount: 1 } });

    return {
      success: true,
    };
  } catch (error: any) {
    logError("hotel-service", "incrementViewCount.error", error, { id });
    console.error("Error incrementing view count:", error);
    return {
      success: false,
      error: error.message || "Failed to increment view count",
    };
  }
}

/**
 * Get hotel statistics
 */
export async function getHotelStats() {
  try {
    logInfo("hotel-service", "getHotelStats.start");
    await ensureDBConnection();

    const [total, active, inactive, featured, avgRating, totalViews] =
      await Promise.all([
        Hotel.countDocuments(),
        Hotel.countDocuments({ status: "active" }),
        Hotel.countDocuments({ status: "inactive" }),
        Hotel.countDocuments({ isFeatured: true, status: "active" }),
        Hotel.aggregate([
          { $match: { rating: { $exists: true, $ne: null } } },
          { $group: { _id: null, avgRating: { $avg: "$rating" } } },
        ]),
        Hotel.aggregate([
          { $group: { _id: null, totalViews: { $sum: "$viewCount" } } },
        ]),
      ]);

    return {
      success: true,
      data: {
        total,
        active,
        inactive,
        featured,
        averageRating:
          avgRating.length > 0 ? avgRating[0].avgRating.toFixed(2) : 0,
        totalViews: totalViews.length > 0 ? totalViews[0].totalViews : 0,
      },
    };
  } catch (error: any) {
    logError("hotel-service", "getHotelStats.error", error);
    console.error("Error getting hotel stats:", error);
    return {
      success: false,
      error: error.message || "Failed to get hotel statistics",
    };
  }
}
