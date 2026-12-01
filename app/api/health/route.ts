/**
 * Database Health Check API Route
 * GET /api/health
 * Check database connection status
 */

import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import { secureJsonResponse } from "@/lib/middleware/security.middleware";
import { checkDBHealth, getConnectionStatus } from "@/lib/db/connection";
import { validateCloudinaryConfig } from "@/lib/services/cloudinary.service";

async function handleHealthCheck(request: NextRequest): Promise<NextResponse> {
  try {
    // Try to establish connection first
    let dbHealth;
    try {
      dbHealth = await checkDBHealth();
    } catch (dbError) {
      console.error("Database health check failed:", dbError);
      dbHealth = {
        isHealthy: false,
        status: "error",
        details:
          dbError instanceof Error
            ? dbError.message
            : "Database connection failed",
      };
    }

    const dbStatus = getConnectionStatus();
    const cloudinaryValid = validateCloudinaryConfig();

    const isHealthy = dbHealth.isHealthy && cloudinaryValid;

    return secureJsonResponse(
      {
        success: isHealthy,
        status: isHealthy ? "healthy" : "unhealthy",
        timestamp: new Date().toISOString(),
        services: {
          database: {
            status: dbHealth.status,
            details: dbHealth.details,
            connection: dbStatus,
          },
          cloudinary: {
            status: cloudinaryValid ? "configured" : "not configured",
          },
          api: {
            status: "operational",
          },
        },
      },
      { status: isHealthy ? 200 : 503 },
    );
  } catch (error) {
    console.error("Health check error:", error);
    return secureJsonResponse(
      {
        success: false,
        status: "error",
        error: error instanceof Error ? error.message : "Health check failed",
      },
      { status: 503 },
    );
  }
}

export const GET = withCORS(handleHealthCheck);
