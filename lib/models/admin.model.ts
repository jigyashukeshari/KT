/**
 * Admin User Model
 * Authentication and authorization for admin panel
 */

import mongoose, { Schema, Model } from "mongoose";
import bcrypt from "bcryptjs";
import { IAdminDocument, AdminRole, AdminPermission } from "@/types/admin";
import config from "@/lib/config";

const adminSchema = new Schema<IAdminDocument>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 50,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["super-admin", "admin", "editor"],
      default: "editor",
      required: true,
    },
    permissions: {
      type: [String],
      default: [],
      enum: [
        "manage_packages",
        "manage_blogs",
        "manage_hotels",
        "manage_banners",
        "manage_enquiries",
        "manage_careers",
        "manage_media",
        "manage_admins",
        "view_analytics",
        "manage_settings",
      ],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastLogin: {
      type: Date,
    },
    loginAttempts: {
      type: Number,
      default: 0,
    },
    lockoutUntil: {
      type: Date,
    },
    refreshToken: {
      type: String,
    },
  },
  {
    timestamps: true,
    collection: "admins",
  },
);

// Indexes for better query performance
adminSchema.index({ username: 1, isActive: 1 });
adminSchema.index({ email: 1, isActive: 1 });

// Pre-save middleware to hash password
adminSchema.pre("save", async function () {
  if (!this.isModified("passwordHash")) {
    return;
  }

  // Only hash if it's not already hashed
  if (
    !this.passwordHash.startsWith("$2a$") &&
    !this.passwordHash.startsWith("$2b$")
  ) {
    const salt = await bcrypt.genSalt(config.auth.bcryptRounds);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
  }
});

// Method to compare password
adminSchema.methods.comparePassword = async function (
  candidatePassword: string,
): Promise<boolean> {
  try {
    return await bcrypt.compare(candidatePassword, this.passwordHash);
  } catch (error) {
    console.error("Password comparison error:", error);
    return false;
  }
};

// Method to increment login attempts
adminSchema.methods.incrementLoginAttempts = async function (): Promise<void> {
  // Reset attempts if lockout has expired
  if (this.lockoutUntil && this.lockoutUntil < new Date()) {
    this.loginAttempts = 1;
    this.lockoutUntil = undefined;
    return this.save();
  }

  // Increment attempts
  this.loginAttempts += 1;

  // Lock account if max attempts reached
  if (this.loginAttempts >= config.auth.maxLoginAttempts) {
    this.lockoutUntil = new Date(Date.now() + config.auth.lockoutDuration);
  }

  return this.save();
};

// Method to reset login attempts
adminSchema.methods.resetLoginAttempts = async function (): Promise<void> {
  if (this.loginAttempts === 0 && !this.lockoutUntil) {
    return;
  }

  this.loginAttempts = 0;
  this.lockoutUntil = undefined;
  return this.save();
};

// Method to check if account is locked
adminSchema.methods.isLocked = function (): boolean {
  if (!this.lockoutUntil) {
    return false;
  }
  return this.lockoutUntil > new Date();
};

// Static method to find admin by username or email
adminSchema.statics.findByUsernameOrEmail = function (identifier: string) {
  return this.findOne({
    $or: [
      { username: identifier.toLowerCase() },
      { email: identifier.toLowerCase() },
    ],
    isActive: true,
  });
};

// Static method to get all admins with specific role
adminSchema.statics.findByRole = function (role: AdminRole) {
  return this.find({ role, isActive: true }).sort({ createdAt: -1 });
};

// Virtual for full permissions based on role
adminSchema.virtual("effectivePermissions").get(function () {
  const allPermissions: AdminPermission[] = [
    "manage_packages",
    "manage_blogs",
    "manage_hotels",
    "manage_banners",
    "manage_enquiries",
    "manage_careers",
    "manage_media",
    "manage_admins",
    "view_analytics",
    "manage_settings",
  ];

  // Super admin gets all permissions
  if (this.role === "super-admin") {
    return allPermissions;
  }

  // Admin gets all except manage_admins and manage_settings
  if (this.role === "admin") {
    return allPermissions.filter(
      (p) => p !== "manage_admins" && p !== "manage_settings",
    );
  }

  // Editor gets custom permissions
  return this.permissions;
});

// Remove sensitive fields from JSON output
adminSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.refreshToken;
  delete obj.__v;
  return obj;
};

// Ensure virtuals are included in JSON
adminSchema.set("toJSON", { virtuals: true });
adminSchema.set("toObject", { virtuals: true });

// Create and export the model
const Admin: Model<IAdminDocument> =
  mongoose.models.Admin || mongoose.model<IAdminDocument>("Admin", adminSchema);

export default Admin;
