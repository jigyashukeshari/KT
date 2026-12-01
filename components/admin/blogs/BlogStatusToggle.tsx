"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleBlogStatusAction } from "@/app/actions/blog-actions";
import { Loader2 } from "lucide-react";

interface BlogStatusToggleProps {
  id: string;
  status: "published" | "draft";
}

export default function BlogStatusToggle({
  id,
  status,
}: BlogStatusToggleProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [currentStatus, setCurrentStatus] = useState<"published" | "draft">(status);
  const isPublished = currentStatus === "published";

  const handleToggle = () => {
    startTransition(async () => {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("accessToken") || localStorage.getItem("token") || undefined
          : undefined;

      const result = await toggleBlogStatusAction(id, currentStatus, token);
      if (result.success && result.newStatus) {
        setCurrentStatus(result.newStatus as "published" | "draft");
      }
      router.refresh();
    });
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={`
                relative inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors duration-200
                ${
                  isPublished
                    ? "bg-green-100 text-green-700 hover:bg-green-200"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }
                ${isPending ? "opacity-70 cursor-wait" : ""}
            `}
      title={isPublished ? "Click to Unpublish" : "Click to Publish"}
    >
      {isPending && <Loader2 size={10} className="animate-spin mr-1.5" />}
      <span
        className={`w-2 h-2 rounded-full mr-1.5 ${isPublished ? "bg-green-500" : "bg-gray-400"}`}
      ></span>
      {isPublished ? "Published" : "Draft"}
    </button>
  );
}
