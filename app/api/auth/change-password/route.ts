/**
 * Change Password API Route
 * POST /api/auth/change-password
 * Change admin password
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
import { changeAdminPassword } from "@/lib/services/auth.service";
import { z } from "zod";
import { schemas } from "@/lib/utils/validation";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: schemas.password,
});

async function handleChangePassword(
  request: AuthenticatedRequest,
): Promise<NextResponse> {
  try {
    if (!request.user) {
      return secureErrorResponse("Not authenticated", 401);
    }

    const body = await request.json();

    // Validate input
    const validation = changePasswordSchema.safeParse(body);
    if (!validation.success) {
      return secureErrorResponse(validation.error.issues[0].message, 400);
    }

    const { currentPassword, newPassword } = validation.data;

    const result = await changeAdminPassword(
      request.user.id,
      currentPassword,
      newPassword,
    );

    if (!result.success) {
      return secureErrorResponse(result.error || "Password change failed", 400);
    }

    return secureJsonResponse({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Change password API error:", error);
    return secureErrorResponse("Password change failed", 500);
  }
}

export const POST = withCORS(requireAuth(handleChangePassword));
