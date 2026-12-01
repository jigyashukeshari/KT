/**
 * Authentication Middleware
 * Protects API routes by verifying JWT tokens
 */

import { NextRequest, NextResponse } from "next/server";
import {
  verifyAccessToken,
  JWTPayload,
  hasPermission,
  hasRole,
} from "@/lib/services/auth.service";

export interface AuthenticatedRequest extends NextRequest {
  user?: JWTPayload;
  url: string;
  formData(): Promise<FormData>;
  json(): Promise<any>;
}

/**
 * Extract token from Authorization header
 */
function extractToken(request: NextRequest): string | null {
  const authHeader = request.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  return authHeader.substring(7);
}

/**
 * Middleware to require authentication
 * Usage: Wrap your API handler with this middleware
 */
export function requireAuth(
  handler: (
    request: AuthenticatedRequest,
    context?: any,
  ) => Promise<NextResponse>,
) {
  return async (request: NextRequest, context?: any): Promise<NextResponse> => {
    try {
      // Extract token
      const token = extractToken(request);

      if (!token) {
        return NextResponse.json(
          {
            success: false,
            error: "Authentication required. No token provided.",
          },
          { status: 401 },
        );
      }

      // Verify token
      const decoded = verifyAccessToken(token);

      if (!decoded) {
        return NextResponse.json(
          { success: false, error: "Invalid or expired token" },
          { status: 401 },
        );
      }

      // Attach user info to request
      const authenticatedRequest = request as AuthenticatedRequest;
      authenticatedRequest.user = decoded;

      // Call the actual handler with context
      return await handler(authenticatedRequest, context);
    } catch (error) {
      console.error("Auth middleware error:", error);
      return NextResponse.json(
        { success: false, error: "Authentication failed" },
        { status: 401 },
      );
    }
  };
}

/**
 * Middleware to require specific permission
 */
export function requirePermission(
  permission: string,
  handler: (
    request: AuthenticatedRequest,
    context?: any,
  ) => Promise<NextResponse>,
) {
  return requireAuth(
    async (
      request: AuthenticatedRequest,
      context?: any,
    ): Promise<NextResponse> => {
      if (!request.user) {
        return NextResponse.json(
          { success: false, error: "Authentication required" },
          { status: 401 },
        );
      }

      if (!hasPermission(request.user, permission)) {
        return NextResponse.json(
          { success: false, error: "Insufficient permissions" },
          { status: 403 },
        );
      }

      return await handler(request, context);
    },
  );
}

/**
 * Middleware to require specific role
 */
export function requireRole(
  role: string,
  handler: (
    request: AuthenticatedRequest,
    context?: any,
  ) => Promise<NextResponse>,
) {
  return requireAuth(
    async (
      request: AuthenticatedRequest,
      context?: any,
    ): Promise<NextResponse> => {
      if (!request.user) {
        return NextResponse.json(
          { success: false, error: "Authentication required" },
          { status: 401 },
        );
      }

      if (!hasRole(request.user, role)) {
        return NextResponse.json(
          { success: false, error: "Insufficient role level" },
          { status: 403 },
        );
      }

      return await handler(request, context);
    },
  );
}

/**
 * Optional auth middleware - doesn't fail if no token
 * Useful for endpoints that have different behavior for authenticated users
 */
export function optionalAuth(
  handler: (
    request: AuthenticatedRequest,
    context?: any,
  ) => Promise<NextResponse>,
) {
  return async (request: NextRequest, context?: any): Promise<NextResponse> => {
    try {
      const token = extractToken(request);

      if (token) {
        const decoded = verifyAccessToken(token);
        if (decoded) {
          const authenticatedRequest = request as AuthenticatedRequest;
          authenticatedRequest.user = decoded;
        }
      }

      return await handler(request as AuthenticatedRequest, context);
    } catch (error) {
      console.error("Optional auth middleware error:", error);
      return await handler(request as AuthenticatedRequest, context);
    }
  };
}

/**
 * Get authenticated user from request
 */
export function getAuthUser(request: AuthenticatedRequest): JWTPayload | null {
  return request.user || null;
}
