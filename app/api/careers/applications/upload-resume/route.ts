import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { uploadMedia } from "../../../../../lib/services/media.service";

const ALLOWED_MIMETYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * POST /api/careers/applications/upload-resume
 * Public endpoint — accepts a multipart form with a `resume` file,
 * uploads it to Cloudinary under keshari-travels/careers/resumes,
 * saves a media record in the DB, and returns the secureUrl + mediaId.
 *
 * FormData fields:
 *   resume        — File (required)
 *   applicantName — string (optional, used as media title)
 *   jobTitle      — string (optional, stored in description)
 */
async function handleUploadResume(
  request: NextRequest,
): Promise<NextResponse> {
  try {
    const formData = await request.formData();

    const file = formData.get("resume");
    if (!file || !(file instanceof File)) {
      return secureErrorResponse("resume file is required", 400);
    }

    // Validate size
    if (file.size > MAX_SIZE_BYTES) {
      return secureErrorResponse(
        "File size exceeds 5 MB limit",
        400,
      );
    }

    // Validate MIME type
    const mimetype = file.type;
    if (!ALLOWED_MIMETYPES.includes(mimetype)) {
      // Also check by extension as some browsers may not set the right MIME
      const ext = "." + (file.name.split(".").pop() || "").toLowerCase();
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        return secureErrorResponse(
          "Only PDF and Word documents (.pdf, .doc, .docx) are allowed",
          400,
        );
      }
    }

    const applicantName =
      (formData.get("applicantName") as string | null)?.trim() || "Unknown Applicant";
    const jobTitle =
      (formData.get("jobTitle") as string | null)?.trim() || "";

    // Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Build original filename — sanitize spaces
    const originalFilename = file.name.replace(/\s+/g, "-");

    // Upload to Cloudinary + save media record
    const result = await uploadMedia({
      file: buffer,
      originalFilename,
      mimetype: ALLOWED_MIMETYPES.includes(mimetype) ? mimetype : "application/pdf",
      size: file.size,
      folder: "resumes",               // → keshari-travels/careers/resumes in Cloudinary
      title: `Resume — ${applicantName}`,
      altText: applicantName,
      description: jobTitle ? `Application for: ${jobTitle}` : undefined,
      tags: ["resume", "career", "application"],
    });

    if (!result.success || !result.data) {
      console.error("Resume upload failed:", result.error);
      return secureErrorResponse(
        result.error || "Failed to upload resume",
        500,
      );
    }

    const media = result.data;

    return secureJsonResponse({
      success: true,
      data: {
        resumeLink: media.secureUrl,
        mediaId: media._id.toString(),
        filename: media.originalFilename,
        size: media.size,
        format: media.format,
      },
    });
  } catch (error) {
    console.error("POST /api/careers/applications/upload-resume error:", error);
    return secureErrorResponse("Failed to process resume upload", 500);
  }
}

export const POST = withCORS(handleUploadResume);
