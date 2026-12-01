"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteHotelAction } from "@/app/actions/hotel-actions";
import styles from "@/app/admin/hotels/admin-hotels.module.css";

interface DeleteHotelButtonProps {
  id: string;
  hotelName: string;
}

export default function DeleteHotelButton({
  id,
  hotelName,
}: DeleteHotelButtonProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${hotelName}"?`)) return;

    setIsDeleting(true);
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("accessToken") ||
            localStorage.getItem("token") ||
            ""
          : "";

      if (!token) {
        alert("Authentication required. Please login again.");
        return;
      }

      const result = await deleteHotelAction(id, token);
      if (!result.success) {
        alert(result.error || result.message || "Failed to delete hotel");
        return;
      }

      router.refresh();
    } catch {
      alert("An error occurred while deleting hotel.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      className={`${styles.actionBtn} ${styles.delete}`}
      title={isDeleting ? "Deleting..." : "Delete hotel"}
    >
      <Trash2 size={18} />
    </button>
  );
}
