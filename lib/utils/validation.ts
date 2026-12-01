/**
 * Validation Utilities
 * Input validation and sanitization helpers
 */

import { z } from "zod";

/**
 * Common validation schemas
 */
export const schemas = {
  // Email validation
  email: z.string().email("Invalid email format"),

  // Password validation
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),

  // Username validation
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(50, "Username must not exceed 50 characters")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Username can only contain letters, numbers, underscores, and hyphens",
    ),

  // MongoDB ObjectId
  objectId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ID format"),

  // URL validation
  url: z.string().url("Invalid URL format"),

  // Phone number (Indian format)
  phone: z.string().regex(/^[\+]?[0-9]{10,15}$/, "Invalid phone number format"),

  // Slug validation
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug format"),

  // Pagination
  pagination: z.object({
    page: z.number().int().positive().optional().default(1),
    limit: z.number().int().positive().max(100).optional().default(10),
  }),

  // Date string
  dateString: z.string().datetime(),
};

/**
 * Validate data against schema
 */
export function validate<T>(
  schema: z.ZodType<T>,
  data: unknown,
): { success: true; data: T } | { success: false; errors: string[] } {
  try {
    const validatedData = schema.parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.issues.map(
        (err: z.ZodIssue) => `${err.path.join(".")}: ${err.message}`,
      );
      return { success: false, errors };
    }
    return { success: false, errors: ["Validation failed"] };
  }
}

/**
 * Sanitize string input
 */
export function sanitizeString(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, "") // Remove < and > to prevent XSS
    .replace(/\s+/g, " "); // Normalize whitespace
}

/**
 * Sanitize HTML input (basic)
 */
export function sanitizeHTML(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/on\w+="[^"]*"/gi, "")
    .replace(/on\w+='[^']*'/gi, "");
}

/**
 * Validate file upload
 */
export function validateFileUpload(
  file: { size: number; type: string },
  options: {
    maxSize: number;
    allowedTypes: string[];
  },
): { valid: boolean; error?: string } {
  if (file.size > options.maxSize) {
    return {
      valid: false,
      error: `File size exceeds maximum limit of ${options.maxSize / (1024 * 1024)}MB`,
    };
  }

  if (!options.allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `File type ${file.type} is not allowed`,
    };
  }

  return { valid: true };
}

/**
 * Generate slug from title
 */
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "") // Remove special characters
    .replace(/[\s_-]+/g, "-") // Replace spaces and underscores with hyphen
    .replace(/^-+|-+$/g, ""); // Remove leading/trailing hyphens
}

/**
 * Validate pagination params
 */
export function validatePagination(
  page?: string | number,
  limit?: string | number,
): { page: number; limit: number } {
  const parsedPage = typeof page === "string" ? parseInt(page, 10) : page || 1;
  const parsedLimit =
    typeof limit === "string" ? parseInt(limit, 10) : limit || 10;

  return {
    page: Math.max(1, parsedPage),
    limit: Math.min(100, Math.max(1, parsedLimit)),
  };
}

/**
 * Check if string is valid JSON
 */
export function isValidJSON(str: string): boolean {
  try {
    JSON.parse(str);
    return true;
  } catch {
    return false;
  }
}
