"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Download, X } from "lucide-react";
import { EnquiryForm } from "@/components/contact/EnquiryForm";
import styles from "./DownloadItineraryButton.module.css";

interface DownloadItineraryButtonProps {
  pdfUrl: string | null;
  packageTitle?: string;
}

export function DownloadItineraryButton({
  pdfUrl,
  packageTitle = "Itinerary",
}: DownloadItineraryButtonProps) {
  const [showModal, setShowModal] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!pdfUrl) return;
    setDownloading(true);
    try {
      const res = await fetch(pdfUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(
        new Blob([blob], { type: "application/pdf" }),
      );
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `${packageTitle.replace(/[^a-z0-9]/gi, "_")}_Itinerary.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      alert("Failed to download the itinerary. Please try again.");
    } finally {
      setDownloading(false);
      setShowModal(false);
    }
  };

  if (!pdfUrl) {
    return (
      <Button variant="outline" className="gap-2 w-full sm:w-auto" disabled>
        <Download size={18} /> Itinerary Unavailable
      </Button>
    );
  }

  return (
    <>
      <Button
        variant="outline"
        className="gap-2 w-full sm:w-auto"
        onClick={() => setShowModal(true)}
      >
        <Download size={18} /> Download Itinerary
      </Button>

      {/* Modal */}
      {showModal && (
        <div
          className={styles.overlay}
          onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
        >
          <div className={styles.modal}>
            <button
              className={styles.closeBtn}
              onClick={() => setShowModal(false)}
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <div className={styles.modalHeader}>
              <Download size={22} className={styles.modalIcon} />
              <div>
                <h2 className={styles.modalTitle}>Download Itinerary</h2>
                <p className={styles.modalSub}>
                  Please fill in your details to download the itinerary PDF.
                </p>
              </div>
            </div>

            {downloading ? (
              <div className={styles.downloadingState}>
                <div className={styles.spinner} />
                <p>Preparing your download…</p>
              </div>
            ) : (
              <EnquiryForm
                showTitle={false}
                layout="grid"
                onSuccess={handleDownload}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}
