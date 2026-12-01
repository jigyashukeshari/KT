/**
 * Security Headers Middleware
 * Adds security headers to API responses
 */

import { NextResponse } from "next/server";
import config from "@/lib/config";

/**
 * Add security headers to response
 */
export function addSecurityHeaders(response: NextResponse): NextResponse {
  // X-Content-Type-Options
  response.headers.set("X-Content-Type-Options", "nosniff");

  // X-Frame-Options
  response.headers.set("X-Frame-Options", "DENY");

  // X-XSS-Protection
  response.headers.set("X-XSS-Protection", "1; mode=block");

  // Referrer-Policy
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // Permissions-Policy
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  );

  // Strict-Transport-Security (HSTS) - only in production with HTTPS
  if (config.app.isProduction) {
    const hstsValue = `max-age=${config.security.hsts.maxAge}${
      config.security.hsts.includeSubDomains ? "; includeSubDomains" : ""
    }${config.security.hsts.preload ? "; preload" : ""}`;

    response.headers.set("Strict-Transport-Security", hstsValue);
  }

  // Content-Security-Policy
  const cspDirectives = Object.entries(
    config.security.contentSecurityPolicy.directives,
  )
    .map(([key, values]) => {
      const directiveName = key.replace(/([A-Z])/g, "-$1").toLowerCase();
      const directiveValues = Array.isArray(values) ? values.join(" ") : values;
      return `${directiveName} ${directiveValues}`;
    })
    .join("; ");

  response.headers.set("Content-Security-Policy", cspDirectives);

  return response;
}

/**
 * Create a JSON response with security headers
 */
export function secureJsonResponse(
  data: any,
  options: {
    status?: number;
    headers?: Record<string, string>;
  } = {},
): NextResponse {
  const response = NextResponse.json(data, {
    status: options.status || 200,
    headers: options.headers,
  });

  return addSecurityHeaders(response);
}

/**
 * Create an error response with security headers
 */
export function secureErrorResponse(
  error: string,
  status: number = 500,
): NextResponse {
  return secureJsonResponse(
    {
      success: false,
      error,
    },
    { status },
  );
}
