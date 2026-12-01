/**
 * Admin Login API Route
 * POST /api/auth/login
 * Authenticate admin and return JWT tokens
 */

import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import { loginAdmin } from "@/lib/services/auth.service";
import { z } from "zod";

const loginSchema = z.object({
  identifier: z.string().min(1, "Username or email is required"),
  password: z.string().min(1, "Password is required"),
});

async function handleLogin(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();

    // Validate input
    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      return secureErrorResponse(validation.error.issues[0].message, 400);
    }

    const { identifier, password } = validation.data;

    // Attempt login
    const result = await loginAdmin(identifier, password);

    if (!result.success) {
      return secureErrorResponse(result.error || "Login failed", 401);
    }

    // Set HTTP-only cookie for refresh token (optional, for better security)
    const response = secureJsonResponse({
      success: true,
      message: "Login successful",
      data: {
        admin: result.data?.admin,
        accessToken: result.data?.tokens.accessToken,
      },
    });

    // Store refresh token in HTTP-only cookie
    response.cookies.set("refreshToken", result.data!.tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login API error:", error);
    return secureErrorResponse("Login failed", 500);
  }
}

export const POST = withCORS(handleLogin);
