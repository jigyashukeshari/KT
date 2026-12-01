/**
 * Media Service
 * Business logic for media management using Media model and Cloudinary
 */

import Media from "@/lib/models/media.model";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
  uploadBase64ToCloudinary,
  getCloudinaryFolder,
} from "@/lib/services/cloudinary.service";
import { ensureDBConnection } from "@/lib/db/connection";
import { IMediaDocument, MediaFileType, MediaFolder } from "@/types/media";

export interface UploadMediaParams {
  file: Buffer | string;
  originalFilename: string;
  mimetype: string;
  size: number;
  folder: MediaFolder;
  altText?: string;
  title?: string;
  description?: string;
  tags?: string[];
  uploadedBy?: string;
}

export interface UploadMediaResult {
  success: boolean;
  data?: IMediaDocument;
  error?: string;
}

/**
 * Upload media file and save to database
 */
export async function uploadMedia(
  params: UploadMediaParams,
): Promise<UploadMediaResult> {
  try {
    await ensureDBConnection();

    // Determine file type from mimetype
    const fileType: MediaFileType = params.mimetype.startsWith("image/")
      ? "image"
      : params.mimetype.startsWith("video/")
        ? "video"
        : "document";

    // Get Cloudinary folder path
    const cloudinaryFolder = getCloudinaryFolder(params.folder);

    // Upload to Cloudinary
    const uploadResult = await uploadToCloudinary(params.file, {
      folder: cloudinaryFolder,
      resourceType: fileType === "document" ? "raw" : fileType,
      tags: params.tags || [params.folder],
    });

    if (!uploadResult.success || !uploadResult.data) {
      return {
        success: false,
        error: uploadResult.error || "Failed to upload to Cloudinary",
      };
    }

    // Create media record in database
    const media = await Media.create({
      cloudinaryId: uploadResult.data.cloudinaryId,
      cloudinaryUrl: uploadResult.data.cloudinaryUrl,
      publicId: uploadResult.data.publicId,
      secureUrl: uploadResult.data.secureUrl,
      originalFilename: params.originalFilename,
      filename:
        uploadResult.data.publicId.split("/").pop() || params.originalFilename,
      fileType,
      mimetype: params.mimetype,
      size: params.size,
      width: uploadResult.data.width,
      height: uploadResult.data.height,
      format: uploadResult.data.format,
      altText: params.altText,
      title: params.title,
      description: params.description,
      tags: params.tags || [],
      folder: params.folder,
      isActive: true,
      usageCount: 0,
      usedIn: [],
      uploadedBy: params.uploadedBy,
    });

    return {
      success: true,
      data: media,
    };
  } catch (error) {
    console.error("Upload media error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to upload media",
    };
  }
}

/**
 * Delete media file from Cloudinary and database
 */
export async function deleteMedia(
  mediaId: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    await ensureDBConnection();

    const media = await Media.findById(mediaId);
    if (!media) {
      return { success: false, error: "Media not found" };
    }

    // Check if media is in use
    if (media.usageCount > 0) {
      return {
        success: false,
        error: `Media is currently in use in ${media.usageCount} place(s). Cannot delete.`,
      };
    }

    // Delete from Cloudinary
    const resourceType = media.fileType === "document" ? "raw" : media.fileType;
    const cloudinaryResult = await deleteFromCloudinary(
      media.publicId,
      resourceType,
    );

    if (!cloudinaryResult.success) {
      console.warn(
        "Failed to delete from Cloudinary, but proceeding with database deletion",
      );
    }

    // Delete from database
    await Media.findByIdAndDelete(mediaId);

    return { success: true };
  } catch (error) {
    console.error("Delete media error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete media",
    };
  }
}

/**
 * Get media by ID
 */
export async function getMediaById(
  mediaId: string,
): Promise<IMediaDocument | null> {
  try {
    await ensureDBConnection();
    return await Media.findById(mediaId).lean();
  } catch (error) {
    console.error("Get media by ID error:", error);
    return null;
  }
}

/**
 * Get all media with filters and pagination
 */
export async function getAllMedia(filters: {
  folder?: MediaFolder;
  fileType?: MediaFileType;
  isActive?: boolean;
  tags?: string[];
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}) {
  try {
    await ensureDBConnection();

    const query: any = {};

    if (filters.folder) query.folder = filters.folder;
    if (filters.fileType) query.fileType = filters.fileType;
    if (filters.isActive !== undefined) query.isActive = filters.isActive;
    if (filters.tags && filters.tags.length > 0)
      query.tags = { $in: filters.tags };
    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;
    const sortBy = filters.sortBy || "createdAt";
    const sortOrder = filters.sortOrder === "asc" ? 1 : -1;

    const [media, total] = await Promise.all([
      Media.find(query)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .lean(),
      Media.countDocuments(query),
    ]);

    return {
      success: true,
      data: media,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    };
  } catch (error) {
    console.error("Get all media error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to fetch media",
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
 * Update media metadata
 */
export async function updateMediaMetadata(
  mediaId: string,
  updates: {
    altText?: string;
    title?: string;
    description?: string;
    tags?: string[];
    isActive?: boolean;
  },
): Promise<{ success: boolean; data?: IMediaDocument; error?: string }> {
  try {
    await ensureDBConnection();

    const media = await Media.findByIdAndUpdate(
      mediaId,
      { $set: updates },
      { new: true, runValidators: true },
    ).lean();

    if (!media) {
      return { success: false, error: "Media not found" };
    }

    return { success: true, data: media };
  } catch (error) {
    console.error("Update media metadata error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update media",
    };
  }
}

/**
 * Search media by tags or filename
 */
export async function searchMedia(searchTerm: string, folder?: MediaFolder) {
  try {
    await ensureDBConnection();

    const query: any = {
      $or: [
        { filename: { $regex: searchTerm, $options: "i" } },
        { altText: { $regex: searchTerm, $options: "i" } },
        { title: { $regex: searchTerm, $options: "i" } },
        { tags: { $in: [new RegExp(searchTerm, "i")] } },
      ],
      isActive: true,
    };

    if (folder) {
      query.folder = folder;
    }

    const media = await Media.find(query)
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return {
      success: true,
      data: media,
    };
  } catch (error) {
    console.error("Search media error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to search media",
      data: [],
    };
  }
}

/**
 * Get media usage information
 */
export async function getMediaUsage(mediaId: string) {
  try {
    await ensureDBConnection();

    const media = await Media.findById(mediaId);
    if (!media) {
      return { success: false, error: "Media not found" };
    }

    return {
      success: true,
      data: {
        usageCount: media.usageCount,
        usedIn: media.usedIn,
        canDelete: media.usageCount === 0,
      },
    };
  } catch (error) {
    console.error("Get media usage error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to get media usage",
    };
  }
}

/**
 * Get unused media (for cleanup)
 */
export async function getUnusedMedia() {
  try {
    await ensureDBConnection();
    const media = await Media.find({ usageCount: 0 })
      .sort({ createdAt: -1 })
      .lean();
    return { success: true, data: media };
  } catch (error) {
    console.error("Get unused media error:", error);
    return { success: false, error: "Failed to get unused media", data: [] };
  }
}

/**
 * Get media statistics
 */
export async function getMediaStats() {
  try {
    await ensureDBConnection();

    const [
      totalMedia,
      totalImages,
      totalDocuments,
      totalVideos,
      usedMedia,
      unusedMedia,
      totalSize,
    ] = await Promise.all([
      Media.countDocuments(),
      Media.countDocuments({ fileType: "image" }),
      Media.countDocuments({ fileType: "document" }),
      Media.countDocuments({ fileType: "video" }),
      Media.countDocuments({ usageCount: { $gt: 0 } }),
      Media.countDocuments({ usageCount: 0 }),
      Media.aggregate([{ $group: { _id: null, total: { $sum: "$size" } } }]),
    ]);

    return {
      success: true,
      data: {
        total: totalMedia,
        byType: {
          images: totalImages,
          documents: totalDocuments,
          videos: totalVideos,
        },
        usage: {
          used: usedMedia,
          unused: unusedMedia,
        },
        totalSize: totalSize[0]?.total || 0,
      },
    };
  } catch (error) {
    console.error("Get media stats error:", error);
    return { success: false, error: "Failed to get media statistics" };
  }
}
