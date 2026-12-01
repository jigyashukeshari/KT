/**
 * Admin Logout API Route
 * POST /api/auth/logout
 * Logout admin and invalidate refresh token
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
import { logoutAdmin } from "@/lib/services/auth.service";

async function handleLogout(
  request: AuthenticatedRequest,
): Promise<NextResponse> {
  try {
    if (!request.user) {
      return secureErrorResponse("Not authenticated", 401);
    }

    await logoutAdmin(request.user.id);

    const response = secureJsonResponse({
      success: true,
      message: "Logout successful",
    });

    // Clear refresh token cookie
    response.cookies.delete("refreshToken");

    return response;
  } catch (error) {
    console.error("Logout API error:", error);
    return secureErrorResponse("Logout failed", 500);
  }
}

export const POST = withCORS(requireAuth(handleLogout));
