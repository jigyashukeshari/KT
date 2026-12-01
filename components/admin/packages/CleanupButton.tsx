"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { cleanAllPackagesAction } from "@/app/actions/package-actions";
import styles from "./CleanupButton.module.css";

export function CleanupButton() {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleCleanup = async () => {
    if (!showConfirm) {
      setShowConfirm(true);
      return;
    }

    setIsDeleting(true);
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("accessToken")
          : null;
      if (!token) {
        alert("Authentication required. Please login again.");
        return;
      }

      const result = await cleanAllPackagesAction(token);

      if (result.success) {
        alert(result.message);
        setShowConfirm(false);
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      alert(`Error: ${message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancel = () => {
    setShowConfirm(false);
  };

  if (showConfirm) {
    return (
      <div className={styles.confirmBox}>
        <p className={styles.confirmText}>
          Are you sure? This will delete ALL packages from the database!
        </p>
        <div className={styles.confirmButtons}>
          <button
            onClick={handleCleanup}
            disabled={isDeleting}
            className={`${styles.button} ${styles.buttonDanger}`}
          >
            {isDeleting ? "Deleting..." : "Yes, Delete All"}
          </button>
          <button
            onClick={handleCancel}
            disabled={isDeleting}
            className={`${styles.button} ${styles.buttonSecondary}`}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={handleCleanup}
      className={`${styles.button} ${styles.buttonDanger}`}
      title="Delete all packages"
    >
      <Trash2 size={18} />
      Clean All Packages
    </button>
  );
}
