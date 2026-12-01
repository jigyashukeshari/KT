/**
 * Refresh Token API Route
 * POST /api/auth/refresh
 * Refresh access token using refresh token
 */

import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { refreshAccessToken } from "@/lib/services/auth.service";

async function handleRefresh(request: NextRequest): Promise<NextResponse> {
  try {
    // Get refresh token from cookie or body
    const refreshTokenFromCookie = request.cookies.get("refreshToken")?.value;
    const body = await request.json().catch(() => ({}));
    const refreshTokenFromBody = body.refreshToken;

    const refreshToken = refreshTokenFromCookie || refreshTokenFromBody;

    if (!refreshToken) {
      return secureErrorResponse("Refresh token is required", 401);
    }

    const result = await refreshAccessToken(refreshToken);

    if (!result.success) {
      // Clear invalid refresh token cookie
      const response = secureErrorResponse(
        result.error || "Token refresh failed",
        401,
      );
      response.cookies.delete("refreshToken");
      return response;
    }

    return secureJsonResponse({
      success: true,
      message: "Token refreshed successfully",
      data: {
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    console.error("Refresh token API error:", error);
    return secureErrorResponse("Token refresh failed", 500);
  }
}

export const POST = withCORS(handleRefresh);
