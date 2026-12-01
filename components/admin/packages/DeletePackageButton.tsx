"use client";

import { useState } from "react";
import { deletePackageAction } from "@/app/actions/package-actions";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface DeleteButtonProps {
  slug: string;
  packageName: string;
}

export function DeletePackageButton({ slug, packageName }: DeleteButtonProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (
      !confirm(
        `Are you sure you want to delete "${packageName}"? This action cannot be undone.`,
      )
    ) {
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

      const result = await deletePackageAction(slug, token);
      if (result.success) {
        router.refresh();
      } else {
        alert(result.message || "Failed to delete package");
      }
    } catch (error) {
      alert("An error occurred while deleting the package");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="p-2 text-red-600 hover:bg-red-50 rounded transition disabled:opacity-50"
      title="Delete package"
    >
      <Trash2 size={18} />
    </button>
  );
}
