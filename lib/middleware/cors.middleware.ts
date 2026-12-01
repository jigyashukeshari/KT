/**
 * CORS Middleware
 * Handles Cross-Origin Resource Sharing for API routes
 */

import { NextRequest, NextResponse } from "next/server";
import config from "@/lib/config";

/**
 * Check if origin is allowed
 */
function isOriginAllowed(origin: string | null): boolean {
  if (!origin) return true; // Allow requests with no origin (like Postman, curl)

  return config.cors.allowedOrigins.some((allowedOrigin) => {
    // Exact match
    if (allowedOrigin === origin) return true;

    // Wildcard match
    if (allowedOrigin.includes("*")) {
      const pattern = allowedOrigin.replace(/\*/g, ".*");
      const regex = new RegExp(`^${pattern}$`);
      return regex.test(origin);
    }

    return false;
  });
}

/**
 * CORS middleware wrapper
 */
export function withCORS(
  handler: (request: NextRequest, context?: any) => Promise<NextResponse>,
) {
  return async (request: NextRequest, context?: any): Promise<NextResponse> => {
    const origin = request.headers.get("origin");

    // Handle preflight request
    if (request.method === "OPTIONS") {
      return handlePreflight(origin);
    }

    // Handle actual request
    const response = await handler(request, context);

    // Add CORS headers to response
    if (origin && isOriginAllowed(origin)) {
      response.headers.set("Access-Control-Allow-Origin", origin);
    } else if (!origin) {
      // For requests without origin, allow any
      response.headers.set("Access-Control-Allow-Origin", "*");
    }

    if (config.cors.credentials) {
      response.headers.set("Access-Control-Allow-Credentials", "true");
    }

    response.headers.set(
      "Access-Control-Expose-Headers",
      "Content-Length, Content-Type, Authorization",
    );

    return response;
  };
}

/**
 * Handle preflight OPTIONS request
 */
function handlePreflight(origin: string | null): NextResponse {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": config.cors.allowedMethods.join(", "),
    "Access-Control-Allow-Headers": config.cors.allowedHeaders.join(", "),
    "Access-Control-Max-Age": config.cors.maxAge.toString(),
  };

  if (origin && isOriginAllowed(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  } else if (!origin) {
    headers["Access-Control-Allow-Origin"] = "*";
  }

  if (config.cors.credentials) {
    headers["Access-Control-Allow-Credentials"] = "true";
  }

  return new NextResponse(null, {
    status: 204,
    headers,
  });
}

/**
 * Add CORS headers to a NextResponse
 */
export function addCORSHeaders(
  response: NextResponse,
  origin: string | null,
): NextResponse {
  if (origin && isOriginAllowed(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
  } else if (!origin) {
    response.headers.set("Access-Control-Allow-Origin", "*");
  }

  if (config.cors.credentials) {
    response.headers.set("Access-Control-Allow-Credentials", "true");
  }

  response.headers.set(
    "Access-Control-Allow-Methods",
    config.cors.allowedMethods.join(", "),
  );

  response.headers.set(
    "Access-Control-Allow-Headers",
    config.cors.allowedHeaders.join(", "),
  );

  return response;
}
