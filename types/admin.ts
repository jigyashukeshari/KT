/**
 * Admin User TypeScript Interface
 */

import { Document, Types } from "mongoose";

export type AdminRole = "super-admin" | "admin" | "editor";

export type AdminPermission =
  | "manage_packages"
  | "manage_blogs"
  | "manage_hotels"
  | "manage_banners"
  | "manage_enquiries"
  | "manage_careers"
  | "manage_media"
  | "manage_admins"
  | "view_analytics"
  | "manage_settings";

export interface IAdmin {
  username: string;
  email: string;
  passwordHash: string;
  role: AdminRole;
  permissions: AdminPermission[];
  isActive: boolean;
  lastLogin?: Date;
  loginAttempts: number;
  lockoutUntil?: Date;
  refreshToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAdminDocument extends IAdmin, Document {
  _id: Types.ObjectId;
  comparePassword(candidatePassword: string): Promise<boolean>;
  incrementLoginAttempts(): Promise<void>;
  resetLoginAttempts(): Promise<void>;
  isLocked(): boolean;
}
