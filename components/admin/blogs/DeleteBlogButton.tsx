"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteBlogAction } from "@/app/actions/blog-actions";

export default function DeleteBlogButton({ id }: { id: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this article?")) return;

    setIsDeleting(true);
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("accessToken") || localStorage.getItem("token") || undefined
        : undefined;

    const res = await deleteBlogAction(id, token);
    if (!res.success) {
      alert(res.message);
      setIsDeleting(false);
      return;
    }

    router.refresh();
    setIsDeleting(false);
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: "36px",
        height: "36px",
        borderRadius: "8px",
        background: isDeleting ? "#fecaca" : "#fee2e2",
        color: isDeleting ? "#991b1b" : "#991b1b",
        border: "none",
        cursor: isDeleting ? "not-allowed" : "pointer",
        transition: "all 0.2s ease",
        opacity: isDeleting ? 0.6 : 1,
      }}
      onMouseEnter={(e) => {
        if (!isDeleting) {
          e.currentTarget.style.background = "#ef4444";
          e.currentTarget.style.color = "white";
          e.currentTarget.style.transform = "translateY(-2px)";
          e.currentTarget.style.boxShadow = "0 4px 12px rgba(239, 68, 68, 0.3)";
        }
      }}
      onMouseLeave={(e) => {
        if (!isDeleting) {
          e.currentTarget.style.background = "#fee2e2";
          e.currentTarget.style.color = "#991b1b";
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = "none";
        }
      }}
      title={isDeleting ? "Deleting..." : "Delete Article"}
    >
      <Trash2 size={16} />
    </button>
  );
}
