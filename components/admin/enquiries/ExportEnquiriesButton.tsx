"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { AuthService } from "@/lib/utils/auth-client";

export default function ExportEnquiriesButton() {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await AuthService.fetchWithAuth("/api/enquiries/export", {
        method: "GET",
      });
      const result = await response.json();

      if (response.ok && result.success && result.data) {
        // Create a blob and download link
        const blob = new Blob([result.data], {
          type: "text/csv;charset=utf-8;",
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute(
          "download",
          `enquiries_${new Date().toISOString().split("T")[0]}.csv`,
        );
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        alert("Failed to export data: " + (result.error || result.message));
      }
    } catch (error) {
      console.error("Export failed:", error);
      alert("An error occurred during export.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={isExporting}
      className="flex items-center gap-2 bg-blue-600 hover:bg-orange-500 text-white px-4 py-2 rounded-md transition-all text-sm shadow-md hover:shadow-lg font-medium transform hover:-translate-y-0.5"
    >
      <Download size={16} />
      {isExporting ? "Exporting..." : "Export CSV"}
    </button>
  );
}
