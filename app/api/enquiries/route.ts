import { NextRequest, NextResponse } from "next/server";
import { withCORS } from "@/lib/middleware/cors.middleware";
import {
  secureJsonResponse,
  secureErrorResponse,
} from "@/lib/middleware/security.middleware";
import {
  requireAuth,
  AuthenticatedRequest,
} from "@/lib/middleware/auth.middleware";
import { createEnquiry, getEnquiries } from "../../../lib/services/enquiry-service";
import { Enquiry } from "@/types/enquiry";

const VALID_STATUSES: Enquiry["status"][] = [
  "new",
  "contacted",
  "pending",
  "cold",
  "hot",
  "warm",
];

async function handleGetEnquiries(
  request: AuthenticatedRequest,
): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(
      100,
      Math.max(1, parseInt(searchParams.get("limit") || "20", 10)),
    );

    let enquiries: Enquiry[] = await getEnquiries();

    enquiries = enquiries.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    if (status && VALID_STATUSES.includes(status as Enquiry["status"])) {
      enquiries = enquiries.filter((item) => item.status === status);
    }

    if (search) {
      enquiries = enquiries.filter((item) => {
        const haystack = [
          item.name,
          item.email,
          item.phone,
          item.destination || "",
          item.message || "",
          ...(item.services || []),
        ]
          .join(" ")
          .toLowerCase();

        return haystack.includes(search);
      });
    }

    const total = enquiries.length;
    const start = (page - 1) * limit;
    const data = enquiries.slice(start, start + limit);

    return secureJsonResponse({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get enquiries API error:", error);
    return secureErrorResponse("Failed to fetch enquiries", 500);
  }
}

async function handleCreateEnquiry(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();

    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const destination =
      typeof body?.destination === "string" ? body.destination.trim() : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    const services = Array.isArray(body?.services)
      ? body.services
          .map((item: unknown) => (typeof item === "string" ? item.trim() : ""))
          .filter(Boolean)
      : [];
    const normalizedServices: string[] = [...new Set(services as string[])];

    if (!name || !email || !phone) {
      return secureErrorResponse("Name, email and phone are required", 400);
    }

    const enquiry = await createEnquiry({
      name,
      email,
      phone,
      destination: destination || "Not specified",
      message,
      services: normalizedServices,
      status: "new",
      date: new Date().toISOString(),
    });

    return secureJsonResponse(
      {
        success: true,
        message: "Enquiry submitted successfully",
        data: enquiry,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create enquiry API error:", error);
    return secureErrorResponse("Failed to submit enquiry", 500);
  }
}

export const GET = withCORS(requireAuth(handleGetEnquiries));
export const POST = withCORS(handleCreateEnquiry);
