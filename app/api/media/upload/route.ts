/**
 * Media Upload API Route
 * POST /api/media/upload
 * Upload media files to Cloudinary and save to database
 */

import { NextRequest, NextResponse } from "next/server";
import {
  requireAuth,
  AuthenticatedRequest,
} from "@/lib/middleware/auth.middleware";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { uploadMedia } from "@/lib/services/media.service";
import { validateFileUpload } from "@/lib/utils/validation";
import config from "@/lib/config";
import { MediaFolder } from "@/types/media";

async function handleUpload(
  request: AuthenticatedRequest,
): Promise<NextResponse> {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const folder = (formData.get("folder") as MediaFolder) || "media";
    const altText = formData.get("altText") as string;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const tagsString = formData.get("tags") as string;

    // Validate file presence
    if (!file) {
      return secureErrorResponse("No file provided", 400);
    }

    // Validate file type and size
    const fileValidation = validateFileUpload(
      { size: file.size, type: file.type },
      {
        maxSize: config.upload.maxFileSize,
        allowedTypes: [
          ...config.upload.allowedImageTypes,
          ...config.upload.allowedDocumentTypes,
          ...config.upload.allowedVideoTypes,
        ],
      },
    );

    if (!fileValidation.valid) {
      return secureErrorResponse(fileValidation.error || "Invalid file", 400);
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Parse tags
    const tags = tagsString
      ? tagsString.split(",").map((tag) => tag.trim())
      : [];

    // Upload media
    const result = await uploadMedia({
      file: buffer,
      originalFilename: file.name,
      mimetype: file.type,
      size: file.size,
      folder,
      altText,
      title,
      description,
      tags,
      uploadedBy: request.user?.id,
    });

    if (!result.success) {
      return secureErrorResponse(result.error || "Upload failed", 500);
    }

    return secureJsonResponse({
      success: true,
      message: "File uploaded successfully",
      data: result.data,
    });
  } catch (error) {
    console.error("Upload API error:", error);
    return secureErrorResponse("Failed to upload file", 500);
  }
}

export const POST = withCORS(requireAuth(handleUpload));
