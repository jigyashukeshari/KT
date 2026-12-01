"use client";

import { useState, useTransition } from "react";
import { Star } from "lucide-react";
import { toggleFeaturedPackageAction } from "@/app/actions/package-actions";
import { useRouter } from "next/navigation";

interface FeaturedToggleProps {
  id: string;
  isFeatured?: boolean;
}

export function FeaturedToggle({
  id,
  isFeatured = false,
}: FeaturedToggleProps) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent row click or link click

    startTransition(async () => {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("accessToken")
          : null;
      if (!token) {
        alert("Authentication required. Please login again.");
        return;
      }
      await toggleFeaturedPackageAction(id, !isFeatured, token);
    });
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={`p-1.5 rounded transition-colors ${
        isFeatured
          ? "text-yellow-500 hover:bg-yellow-50"
          : "text-gray-300 hover:text-yellow-400 hover:bg-gray-50"
      } ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
      title={isFeatured ? "Remove from Featured" : "Mark as Featured"}
    >
      <Star size={20} fill={isFeatured ? "currentColor" : "none"} />
    </button>
  );
}
