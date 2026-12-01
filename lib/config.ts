/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Centralized Configuration Management
 * All environment variables are loaded here with fallback values
 * No hardcoded values should exist anywhere else in the application
 */

const config = {
  // Database Configuration
  database: {
    uri: process.env.MONGODB_URI || "mongodb://localhost:27017/keshari-travels",
    dbName: process.env.MONGODB_DB_NAME || "keshari-travels",
    options: {
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    },
  },

  // Cloudinary Configuration
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
    folders: {
      banners: "keshari-travels/banners",
      packages: "keshari-travels/packages",
      hotels: "keshari-travels/hotels",
      blogs: "keshari-travels/blogs",
      documents: "keshari-travels/documents",
      careers: "keshari-travels/careers",
      resumes: "keshari-travels/careers/resumes",
      media: "keshari-travels/media",
    },
    transformations: {
      thumbnail: {
        width: 300,
        height: 200,
        crop: "fill",
        quality: "auto",
        fetch_format: "auto",
      },
      medium: {
        width: 800,
        height: 600,
        crop: "limit",
        quality: "auto",
        fetch_format: "auto",
      },
      large: {
        width: 1920,
        height: 1080,
        crop: "limit",
        quality: "auto",
        fetch_format: "auto",
      },
    },
  },

  // Authentication Configuration
  auth: {
    jwtSecret:
      process.env.JWT_SECRET || "fallback_jwt_secret_change_in_production",
    jwtRefreshSecret:
      process.env.JWT_REFRESH_SECRET ||
      "fallback_refresh_secret_change_in_production",
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "15m",
    jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
    bcryptRounds: 12,
    maxLoginAttempts: 5,
    lockoutDuration: 30 * 60 * 1000, // 30 minutes in milliseconds
  },

  // Admin Credentials (Initial Setup)
  admin: {
    username: process.env.ADMIN_USERNAME || "admin@kesharitravels.com",
    password: process.env.ADMIN_PASSWORD || "Admin@123456",
    email: process.env.ADMIN_EMAIL || "admin@kesharitravels.com",
  },

  // Email Configuration (Resend)
  email: {
    resendApiKey: process.env.RESEND_API_KEY || "",
    from: {
      email: process.env.EMAIL_FROM || "noreply@kesharitravels.com",
      name: process.env.EMAIL_FROM_NAME || "Keshari Travels",
    },
  },

  // CORS Configuration
  cors: {
    allowedOrigins: process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(",").map((origin) => origin.trim())
      : [
        "https://kesharitravels.com",
        "https://www.kesharitravels.com",
        "https://test.kesharitravels.com",
        "https://keshari-travels.vercel.app",
      ],
    allowedMethods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    credentials: true,
    maxAge: 86400, // 24 hours
  },

  // Application Configuration
  app: {
    version: process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0",
    url: process.env.NEXT_PUBLIC_APP_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
    apiUrl: process.env.NEXT_PUBLIC_API_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
    env: process.env.NODE_ENV || "development",
    isDevelopment: process.env.NODE_ENV !== "production",
    isProduction: process.env.NODE_ENV === "production",
  },

  // Rate Limiting Configuration
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000", 10), // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || "100", 10),
    message: "Too many requests from this IP, please try again later.",
  },

  // File Upload Configuration
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || "10485760", 10), // 10MB default
    allowedImageTypes: process.env.ALLOWED_IMAGE_TYPES
      ? process.env.ALLOWED_IMAGE_TYPES.split(",").map((type) => type.trim())
      : ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"],
    allowedDocumentTypes: process.env.ALLOWED_DOCUMENT_TYPES
      ? process.env.ALLOWED_DOCUMENT_TYPES.split(",").map((type) => type.trim())
      : [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ],
    allowedVideoTypes: process.env.ALLOWED_VIDEO_TYPES
      ? process.env.ALLOWED_VIDEO_TYPES.split(",").map((type) => type.trim())
      : [
        "video/mp4",
        "video/webm",
        "video/quicktime",
        "video/x-msvideo",
        "video/x-matroska",
      ],
  },

  // Pagination Configuration
  pagination: {
    defaultPageSize: parseInt(process.env.DEFAULT_PAGE_SIZE || "10", 10),
    maxPageSize: parseInt(process.env.MAX_PAGE_SIZE || "100", 10),
  },

  // Session Configuration
  session: {
    secret:
      process.env.SESSION_SECRET ||
      "fallback_session_secret_change_in_production",
    maxAge: parseInt(process.env.SESSION_MAX_AGE || "86400000", 10), // 24 hours
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax" as const,
  },

  // Security Headers Configuration
  security: {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        fontSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"],
        frameSrc: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  },
} as const;

/**
 * Validate critical configuration values
 * Throws error if required values are missing in production
 */
export function validateConfig() {
  const errors: string[] = [];

  if (config.app.isProduction) {
    // Check critical production configs
    if (!process.env.MONGODB_URI) {
      errors.push("MONGODB_URI is required in production");
    }
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      errors.push("JWT_SECRET must be at least 32 characters in production");
    }
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
      errors.push("Cloudinary credentials are required in production");
    }
    if (config.auth.jwtSecret.includes("fallback")) {
      errors.push(
        "JWT secrets must be changed from fallback values in production",
      );
    }
  }

  if (errors.length > 0) {
    throw new Error(`Configuration validation failed:\n${errors.join("\n")}`);
  }

  return true;
}

/**
 * Get configuration value by path
 * Example: getConfig('database.uri')
 */
export function getConfig(path: string) {
  return path.split(".").reduce((obj: any, key: string) => obj?.[key], config);
}

export default config;
