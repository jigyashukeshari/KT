/**
 * Get Current Admin API Route
 * GET /api/auth/me
 * Get currently authenticated admin details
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
import { getAdminById } from "@/lib/services/auth.service";

async function handleGetMe(
  request: AuthenticatedRequest,
): Promise<NextResponse> {
  try {
    if (!request.user) {
      return secureErrorResponse("Not authenticated", 401);
    }

    const admin = await getAdminById(request.user.id);

    if (!admin) {
      return secureErrorResponse("Admin not found", 404);
    }

    return secureJsonResponse({
      success: true,
      data: admin,
    });
  } catch (error) {
    console.error("Get me API error:", error);
    return secureErrorResponse("Failed to get admin details", 500);
  }
}

export const GET = withCORS(requireAuth(handleGetMe));
