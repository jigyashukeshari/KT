/**
 * Initialize Admin API Route
 * POST /api/auth/init
 * Create initial admin user (only works if no admins exist)
 */

import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { createInitialAdmin } from "@/lib/services/auth.service";

async function handleInitAdmin(request: NextRequest): Promise<NextResponse> {
  try {
    console.log("Initializing admin user...");
    const result = await createInitialAdmin();

    if (!result.success) {
      console.error("Admin initialization failed:", result.error);
      return secureErrorResponse(
        result.error || "Admin initialization failed",
        400,
      );
    }

    return secureJsonResponse({
      success: true,
      message:
        "Initial admin created successfully. Please login with credentials from environment variables.",
    });
  } catch (error) {
    console.error("Init admin API error:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Admin initialization failed";
    return secureErrorResponse(
      `Failed to create initial admin: ${errorMessage}`,
      500,
    );
  }
}

export const POST = withCORS(handleInitAdmin);
