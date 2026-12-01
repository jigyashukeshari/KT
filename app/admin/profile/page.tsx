"use client";

import React, { useState, useEffect } from "react";
import { AuthService } from "@/lib/utils/auth-client";
import {
  User,
  Mail,
  Shield,
  Key,
  Calendar,
  Loader2,
  Save,
  Check,
} from "lucide-react";
import styles from "./profile.module.css";

interface AdminUser {
  _id: string;
  username: string;
  email: string;
  role: string;
  permissions: string[];
  isActive: boolean;
  lastLogin: string;
  createdAt: string;
  updatedAt: string;
  effectivePermissions?: string[];
}

export default function AdminProfilePage() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const response = await AuthService.fetchWithAuth("/api/auth/me");
      const data = await response.json();

      if (data.success) {
        setUser(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch profile:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: "error", text: "New passwords do not match" });
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setMessage({
        type: "error",
        text: "Password must be at least 8 characters",
      });
      return;
    }

    setIsSaving(true);

    try {
      const response = await AuthService.fetchWithAuth(
        "/api/auth/change-password",
        {
          method: "POST",
          body: JSON.stringify({
            currentPassword: passwordData.currentPassword,
            newPassword: passwordData.newPassword,
          }),
        },
      );

      const data = await response.json();

      if (data.success) {
        setMessage({ type: "success", text: "Password changed successfully" });
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        setShowPasswordForm(false);
      } else {
        setMessage({
          type: "error",
          text: data.error || "Password change failed",
        });
      }
    } catch (error) {
      console.error("Password change error:", error);
      setMessage({ type: "error", text: "Password change failed" });
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "super-admin":
        return styles.badgeRed;
      case "admin":
        return styles.badgeBlue;
      default:
        return styles.badgeGreen;
    }
  };

  if (isLoading) {
    return (
      <div className={styles.loading}>
        <Loader2 size={48} className={styles.spinner} />
        <p>Loading profile...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>Failed to load profile</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Admin Profile</h1>
        <p className={styles.subtitle}>
          Manage your account settings and security
        </p>
      </div>

      {message && (
        <div
          className={`${styles.message} ${message.type === "success" ? styles.messageSuccess : styles.messageError}`}
        >
          {message.type === "success" && <Check size={20} />}
          {message.text}
        </div>
      )}

      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>
              <User size={20} />
              Account Information
            </h2>
          </div>
          <div className={styles.cardContent}>
            <div className={styles.infoRow}>
              <div className={styles.infoLabel}>
                <User size={16} />
                Username
              </div>
              <div className={styles.infoValue}>{user.username}</div>
            </div>
            <div className={styles.infoRow}>
              <div className={styles.infoLabel}>
                <Mail size={16} />
                Email
              </div>
              <div className={styles.infoValue}>{user.email}</div>
            </div>
            <div className={styles.infoRow}>
              <div className={styles.infoLabel}>
                <Shield size={16} />
                Role
              </div>
              <div className={styles.infoValue}>
                <span
                  className={`${styles.badge} ${getRoleBadgeColor(user.role)}`}
                >
                  {user.role}
                </span>
              </div>
            </div>
            <div className={styles.infoRow}>
              <div className={styles.infoLabel}>
                <Calendar size={16} />
                Last Login
              </div>
              <div className={styles.infoValue}>
                {formatDate(user.lastLogin)}
              </div>
            </div>
            <div className={styles.infoRow}>
              <div className={styles.infoLabel}>
                <Calendar size={16} />
                Member Since
              </div>
              <div className={styles.infoValue}>
                {formatDate(user.createdAt)}
              </div>
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>
              <Shield size={20} />
              Permissions
            </h2>
          </div>
          <div className={styles.cardContent}>
            {user.role === "super-admin" ? (
              <div className={styles.allPermissions}>
                <Shield size={24} />
                <p>Super Admin has all permissions</p>
              </div>
            ) : (
              <div className={styles.permissionsList}>
                {user.effectivePermissions &&
                user.effectivePermissions.length > 0 ? (
                  user.effectivePermissions.map((permission, idx) => (
                    <div key={idx} className={styles.permission}>
                      <Check size={16} />
                      {permission.replace(/_/g, " ")}
                    </div>
                  ))
                ) : (
                  <p className={styles.noPermissions}>
                    No specific permissions assigned
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>
              <Key size={20} />
              Security
            </h2>
          </div>
          <div className={styles.cardContent}>
            {!showPasswordForm ? (
              <button
                className={styles.changePasswordButton}
                onClick={() => setShowPasswordForm(true)}
              >
                <Key size={20} />
                Change Password
              </button>
            ) : (
              <form onSubmit={handlePasswordChange} className={styles.form}>
                <div className={styles.formGroup}>
                  <label>Current Password</label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        currentPassword: e.target.value,
                      })
                    }
                    required
                    disabled={isSaving}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>New Password</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        newPassword: e.target.value,
                      })
                    }
                    required
                    disabled={isSaving}
                    minLength={8}
                  />
                  <small>Minimum 8 characters</small>
                </div>
                <div className={styles.formGroup}>
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        confirmPassword: e.target.value,
                      })
                    }
                    required
                    disabled={isSaving}
                  />
                </div>
                <div className={styles.formActions}>
                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={() => {
                      setShowPasswordForm(false);
                      setPasswordData({
                        currentPassword: "",
                        newPassword: "",
                        confirmPassword: "",
                      });
                      setMessage(null);
                    }}
                    disabled={isSaving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={isSaving}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 size={20} className={styles.spinner} />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={20} />
                        Save Password
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
