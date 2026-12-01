/**
 * Cloudinary Integration Service
 * Handles all Cloudinary operations for image and file uploads
 */

import {
  v2 as cloudinary,
  UploadApiResponse,
  UploadApiOptions,
} from "cloudinary";
import config from "@/lib/config";

// Configure Cloudinary
cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
  secure: true,
});

export interface CloudinaryUploadOptions {
  folder?: string;
  publicId?: string;
  overwrite?: boolean;
  resourceType?: "image" | "video" | "raw" | "auto";
  transformation?: any;
  tags?: string[];
}

export interface CloudinaryUploadResult {
  success: boolean;
  data?: {
    cloudinaryId: string;
    cloudinaryUrl: string;
    secureUrl: string;
    publicId: string;
    format: string;
    width?: number;
    height?: number;
    size: number;
    resourceType: string;
    createdAt: string;
  };
  error?: string;
}

/**
 * Upload file to Cloudinary from buffer or base64
 */
export async function uploadToCloudinary(
  file: string | Buffer,
  options: CloudinaryUploadOptions = {},
): Promise<CloudinaryUploadResult> {
  try {
    const uploadOptions: UploadApiOptions = {
      folder: options.folder || config.cloudinary.folders.media,
      resource_type: options.resourceType || "auto",
      overwrite: options.overwrite ?? false,
      unique_filename: true,
      use_filename: true,
    };

    if (options.publicId) {
      uploadOptions.public_id = options.publicId;
    }

    if (options.transformation) {
      uploadOptions.transformation = options.transformation;
    }

    if (options.tags && options.tags.length > 0) {
      uploadOptions.tags = options.tags;
    }

    let uploadResult: UploadApiResponse;

    if (Buffer.isBuffer(file)) {
      // Upload from buffer
      uploadResult = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          uploadOptions,
          (error, result) => {
            if (error) reject(error);
            else resolve(result as UploadApiResponse);
          },
        );
        uploadStream.end(file);
      });
    } else {
      // Upload from file path or URL or base64
      uploadResult = await cloudinary.uploader.upload(file, uploadOptions);
    }

    return {
      success: true,
      data: {
        cloudinaryId: uploadResult.public_id,
        cloudinaryUrl: uploadResult.url,
        secureUrl: uploadResult.secure_url,
        publicId: uploadResult.public_id,
        format: uploadResult.format,
        width: uploadResult.width,
        height: uploadResult.height,
        size: uploadResult.bytes,
        resourceType: uploadResult.resource_type,
        createdAt: uploadResult.created_at,
      },
    };
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to upload to Cloudinary",
    };
  }
}

/**
 * Delete file from Cloudinary
 */
export async function deleteFromCloudinary(
  publicId: string,
  resourceType: "image" | "video" | "raw" = "image",
): Promise<{ success: boolean; error?: string }> {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true,
    });

    if (result.result === "ok" || result.result === "not found") {
      return { success: true };
    }

    return {
      success: false,
      error: `Failed to delete file: ${result.result}`,
    };
  } catch (error) {
    console.error("Cloudinary delete error:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to delete from Cloudinary",
    };
  }
}

/**
 * Delete multiple files from Cloudinary
 */
export async function bulkDeleteFromCloudinary(
  publicIds: string[],
  resourceType: "image" | "video" | "raw" = "image",
): Promise<{ success: boolean; deleted: string[]; failed: string[] }> {
  const deleted: string[] = [];
  const failed: string[] = [];

  for (const publicId of publicIds) {
    const result = await deleteFromCloudinary(publicId, resourceType);
    if (result.success) {
      deleted.push(publicId);
    } else {
      failed.push(publicId);
    }
  }

  return {
    success: failed.length === 0,
    deleted,
    failed,
  };
}

/**
 * Get file details from Cloudinary
 */
export async function getCloudinaryFileDetails(publicId: string) {
  try {
    const result = await cloudinary.api.resource(publicId);
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error("Error fetching Cloudinary file details:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to fetch file details",
    };
  }
}

/**
 * Generate transformed image URL
 */
export function generateTransformedUrl(
  publicId: string,
  transformation: "thumbnail" | "medium" | "large" | any,
): string {
  let trans;

  if (typeof transformation === "string") {
    trans = (config.cloudinary.transformations as any)[transformation];
  } else {
    trans = transformation;
  }

  return cloudinary.url(publicId, {
    transformation: trans,
    secure: true,
  });
}

/**
 * Generate optimized image URL
 */
export function generateOptimizedUrl(
  publicId: string,
  options: {
    width?: number;
    height?: number;
    crop?: string;
    quality?: string | number;
    format?: string;
  } = {},
): string {
  return cloudinary.url(publicId, {
    width: options.width,
    height: options.height,
    crop: options.crop || "limit",
    quality: options.quality || "auto",
    fetch_format: options.format || "auto",
    secure: true,
  });
}

/**
 * Upload image from base64 string
 */
export async function uploadBase64ToCloudinary(
  base64String: string,
  folder: string,
  options: Partial<CloudinaryUploadOptions> = {},
): Promise<CloudinaryUploadResult> {
  try {
    // Ensure base64 string has proper prefix
    let base64Data = base64String;
    if (!base64Data.startsWith("data:")) {
      throw new Error("Invalid base64 string format");
    }

    return await uploadToCloudinary(base64Data, {
      ...options,
      folder: folder,
    });
  } catch (error) {
    console.error("Base64 upload error:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to upload base64 image",
    };
  }
}

/**
 * Validate Cloudinary configuration
 */
export function validateCloudinaryConfig(): boolean {
  const { cloudName, apiKey, apiSecret } = config.cloudinary;

  if (!cloudName || !apiKey || !apiSecret) {
    console.error("Cloudinary configuration is incomplete");
    return false;
  }

  return true;
}

/**
 * Get Cloudinary folder path
 */
export function getCloudinaryFolder(folderType: string): string {
  const folders = config.cloudinary.folders as Record<string, string>;
  return folders[folderType] || folders.media;
}

// Export cloudinary instance for advanced usage
export { cloudinary };
