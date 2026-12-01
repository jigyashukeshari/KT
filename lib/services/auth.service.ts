/**
 * Authentication Service
 * Handles admin authentication, JWT generation, and session management
 */

import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import Admin from "@/lib/models/admin.model";
import { ensureDBConnection } from "@/lib/db/connection";
import config from "@/lib/config";
import { IAdminDocument } from "@/types/admin";

export interface JWTPayload {
  id: string;
  username: string;
  email: string;
  role: string;
  permissions: string[];
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResult {
  success: boolean;
  data?: {
    admin: Partial<IAdminDocument>;
    tokens: AuthTokens;
  };
  error?: string;
}

/**
 * Generate access token
 */
export function generateAccessToken(payload: JWTPayload): string {
  return jwt.sign(payload, config.auth.jwtSecret, {
    expiresIn: config.auth.jwtExpiresIn,
    issuer: "keshari-travels",
    audience: "admin",
  });
}

/**
 * Generate refresh token
 */
export function generateRefreshToken(payload: JWTPayload): string {
  return jwt.sign(payload, config.auth.jwtRefreshSecret, {
    expiresIn: config.auth.jwtRefreshExpiresIn,
    issuer: "keshari-travels",
    audience: "admin",
  });
}

/**
 * Generate both access and refresh tokens
 */
export function generateTokens(admin: IAdminDocument): AuthTokens {
  const payload: JWTPayload = {
    id: admin._id.toString(),
    username: admin.username,
    email: admin.email,
    role: admin.role,
    permissions: admin.permissions,
  };

  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
}

/**
 * Verify access token
 */
export function verifyAccessToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, config.auth.jwtSecret, {
      issuer: "keshari-travels",
      audience: "admin",
    }) as JWTPayload;
    return decoded;
  } catch (error) {
    console.error("Access token verification error:", error);
    return null;
  }
}

/**
 * Verify refresh token
 */
export function verifyRefreshToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, config.auth.jwtRefreshSecret, {
      issuer: "keshari-travels",
      audience: "admin",
    }) as JWTPayload;
    return decoded;
  } catch (error) {
    console.error("Refresh token verification error:", error);
    return null;
  }
}

/**
 * Admin login
 */
export async function loginAdmin(
  identifier: string,
  password: string,
): Promise<LoginResult> {
  try {
    await ensureDBConnection();

    // Find admin by username or email
    const admin = await Admin.findOne({
      $or: [
        { username: identifier.toLowerCase() },
        { email: identifier.toLowerCase() },
      ],
    });

    if (!admin) {
      return {
        success: false,
        error: "Invalid credentials",
      };
    }

    // Check if account is active
    if (!admin.isActive) {
      return {
        success: false,
        error: "Account is inactive. Please contact administrator.",
      };
    }

    // Check if account is locked
    if (admin.isLocked()) {
      const lockoutMinutes = Math.ceil(
        (admin.lockoutUntil!.getTime() - Date.now()) / (1000 * 60),
      );
      return {
        success: false,
        error: `Account is locked due to multiple failed login attempts. Try again in ${lockoutMinutes} minutes.`,
      };
    }

    // Verify password
    const isPasswordValid = await admin.comparePassword(password);

    if (!isPasswordValid) {
      // Increment login attempts
      await admin.incrementLoginAttempts();

      const remainingAttempts =
        config.auth.maxLoginAttempts - admin.loginAttempts;

      if (remainingAttempts > 0) {
        return {
          success: false,
          error: `Invalid credentials. ${remainingAttempts} attempts remaining.`,
        };
      } else {
        return {
          success: false,
          error: "Account locked due to multiple failed login attempts.",
        };
      }
    }

    // Reset login attempts on successful login
    await admin.resetLoginAttempts();

    // Generate tokens
    const tokens = generateTokens(admin);

    // Update last login and refresh token
    admin.lastLogin = new Date();
    admin.refreshToken = tokens.refreshToken;
    await admin.save();

    // Remove sensitive data
    const adminData = admin.toJSON();

    return {
      success: true,
      data: {
        admin: adminData,
        tokens,
      },
    };
  } catch (error) {
    console.error("Login error:", error);
    return {
      success: false,
      error: "An error occurred during login. Please try again.",
    };
  }
}

/**
 * Logout admin
 */
export async function logoutAdmin(
  adminId: string,
): Promise<{ success: boolean }> {
  try {
    await ensureDBConnection();

    await Admin.findByIdAndUpdate(adminId, {
      $unset: { refreshToken: 1 },
    });

    return { success: true };
  } catch (error) {
    console.error("Logout error:", error);
    return { success: false };
  }
}

/**
 * Refresh access token using refresh token
 */
export async function refreshAccessToken(
  refreshToken: string,
): Promise<{ success: boolean; accessToken?: string; error?: string }> {
  try {
    await ensureDBConnection();

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);
    if (!decoded) {
      return {
        success: false,
        error: "Invalid or expired refresh token",
      };
    }

    // Find admin and verify refresh token matches
    const admin = await Admin.findById(decoded.id);
    if (!admin || admin.refreshToken !== refreshToken) {
      return {
        success: false,
        error: "Invalid refresh token",
      };
    }

    // Check if admin is still active
    if (!admin.isActive) {
      return {
        success: false,
        error: "Account is inactive",
      };
    }

    // Generate new access token
    const payload: JWTPayload = {
      id: admin._id.toString(),
      username: admin.username,
      email: admin.email,
      role: admin.role,
      permissions: admin.permissions,
    };

    const accessToken = generateAccessToken(payload);

    return {
      success: true,
      accessToken,
    };
  } catch (error) {
    console.error("Refresh token error:", error);
    return {
      success: false,
      error: "Failed to refresh token",
    };
  }
}

/**
 * Get admin by ID
 */
export async function getAdminById(
  adminId: string,
): Promise<IAdminDocument | null> {
  try {
    await ensureDBConnection();
    return await Admin.findById(adminId).select("-passwordHash -refreshToken");
  } catch (error) {
    console.error("Get admin by ID error:", error);
    return null;
  }
}

/**
 * Change admin password
 */
export async function changeAdminPassword(
  adminId: string,
  currentPassword: string,
  newPassword: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    await ensureDBConnection();

    const admin = await Admin.findById(adminId);
    if (!admin) {
      return { success: false, error: "Admin not found" };
    }

    // Verify current password
    const isCurrentPasswordValid = await admin.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return { success: false, error: "Current password is incorrect" };
    }

    // Validate new password
    if (newPassword.length < 8) {
      return {
        success: false,
        error: "New password must be at least 8 characters long",
      };
    }

    // Hash and update new password
    const salt = await bcrypt.genSalt(config.auth.bcryptRounds);
    admin.passwordHash = await bcrypt.hash(newPassword, salt);
    await admin.save();

    return { success: true };
  } catch (error) {
    console.error("Change password error:", error);
    return { success: false, error: "Failed to change password" };
  }
}

/**
 * Create initial admin user (for setup)
 */
export async function createInitialAdmin(): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    console.log("Ensuring database connection...");
    await ensureDBConnection();
    console.log("Database connected. Checking for existing admins...");

    // Check if any admin exists
    const adminCount = await Admin.countDocuments();
    console.log(`Found ${adminCount} existing admins`);

    if (adminCount > 0) {
      console.log(
        "Admin users already exist. Skipping initial admin creation.",
      );
      return { success: false, error: "Admin users already exist" };
    }

    console.log("Creating initial admin with config:", {
      username: config.admin.username,
      email: config.admin.email,
    });

    // Create initial admin from config
    const admin = await Admin.create({
      username: config.admin.username,
      email: config.admin.email,
      passwordHash: config.admin.password, // Will be hashed by pre-save hook
      role: "super-admin",
      permissions: [],
      isActive: true,
    });

    console.log("Initial admin created successfully:", admin.username);
    return { success: true };
  } catch (error) {
    console.error("Create initial admin error:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return {
      success: false,
      error: `Failed to create initial admin: ${errorMessage}`,
    };
  }
}

/**
 * Validate admin permissions
 */
export function hasPermission(
  admin: IAdminDocument | JWTPayload,
  requiredPermission: string,
): boolean {
  // Super admin has all permissions
  if ("role" in admin && admin.role === "super-admin") {
    return true;
  }

  // Check if permission exists in permissions array
  return (admin.permissions as string[]).includes(requiredPermission);
}

/**
 * Validate admin role
 */
export function hasRole(
  admin: IAdminDocument | JWTPayload,
  requiredRole: string,
): boolean {
  return admin.role === requiredRole;
}
