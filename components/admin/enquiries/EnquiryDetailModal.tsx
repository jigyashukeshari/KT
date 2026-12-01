"use client";

import { Enquiry } from "@/types/enquiry";
import { AuthService } from "@/lib/utils/auth-client";
import {
  X,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Tag,
  MessageSquare,
  Trash2,
  Send,
  User,
  CheckCircle,
} from "lucide-react";
import { useState } from "react";
import styles from "@/app/admin/enquiries/enquiries.module.css";

interface Props {
  enquiry: Enquiry;
  onClose: () => void;
  onDeleted: (id: string) => void;
  onStatusChanged: (id: string, status: Enquiry["status"]) => void;
}

const STATUS_OPTIONS: { value: Enquiry["status"]; label: string }[] = [
  { value: "new", label: "New" },
  { value: "pending", label: "Pending" },
  { value: "contacted", label: "Contacted" },
  { value: "hot", label: "Hot Lead" },
  { value: "warm", label: "Warm Lead" },
  { value: "cold", label: "Cold" },
];

const STATUS_STYLE: Record<Enquiry["status"], string> = {
  new: styles.statusNew,
  contacted: styles.statusContacted,
  pending: styles.statusPending,
  hot: styles.statusHot,
  warm: styles.statusWarm,
  cold: styles.statusCold,
};

export default function EnquiryDetailModal({
  enquiry,
  onClose,
  onDeleted,
  onStatusChanged,
}: Props) {
  const [status, setStatus] = useState<Enquiry["status"]>(enquiry.status);
  const [isSaving, setIsSaving] = useState(false);
  const [isSendingMail, setIsSendingMail] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [mailSuccess, setMailSuccess] = useState(false);

  const handleStatusChange = async (newStatus: Enquiry["status"]) => {
    setIsSaving(true);
    try {
      const response = await AuthService.fetchWithAuth(
        `/api/enquiries/${enquiry.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: newStatus }),
        },
      );
      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || "Failed to update status");
      }
      setStatus(newStatus);
      onStatusChanged(enquiry.id, newStatus);
    } catch {
      alert("Failed to update status");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendMail = async () => {
    if (!confirm(`Send acknowledgement email to ${enquiry.email}?`)) return;
    setIsSendingMail(true);
    setMailSuccess(false);
    try {
      const response = await AuthService.fetchWithAuth(
        `/api/enquiries/${enquiry.id}/acknowledgement`,
        {
          method: "POST",
          body: JSON.stringify({}),
        },
      );
      const result = await response.json();
      if (response.ok && result.success) {
        setMailSuccess(true);
        setTimeout(() => setMailSuccess(false), 3000);
      } else {
        alert(result.error || "Failed to send email");
      }
    } catch {
      alert("Error sending email");
    } finally {
      setIsSendingMail(false);
    }
  };

  const handleDelete = async () => {
    if (
      !confirm(
        `Delete enquiry from ${enquiry.name}? This action cannot be undone.`,
      )
    )
      return;
    setIsDeleting(true);
    try {
      const response = await AuthService.fetchWithAuth(
        `/api/enquiries/${enquiry.id}`,
        { method: "DELETE" },
      );
      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || "Failed to delete");
      }
      onDeleted(enquiry.id);
      onClose();
    } catch {
      alert("Failed to delete enquiry");
      setIsDeleting(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div
      className={styles.modalBackdrop}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={styles.modal}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <div>
            <h2 className={styles.modalTitle}>{enquiry.name}</h2>
            <p className={styles.modalMeta}>
              <Calendar size={12} />
              {formatDate(enquiry.date)}
              <span
                className={`${styles.statusBadge} ${STATUS_STYLE[status]} ml-2`}
              >
                {status}
              </span>
            </p>
          </div>
          <button
            className={styles.modalCloseBtn}
            onClick={onClose}
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className={styles.modalBody}>
          <div className={styles.infoGrid}>
            {/* Name */}
            <div className={styles.infoField}>
              <span className={styles.infoLabel}>
                <User size={11} style={{ display: "inline", marginRight: 4 }} />
                Full Name
              </span>
              <span className={styles.infoValue}>{enquiry.name}</span>
            </div>

            {/* Destination */}
            <div className={styles.infoField}>
              <span className={styles.infoLabel}>
                <MapPin
                  size={11}
                  style={{ display: "inline", marginRight: 4 }}
                />
                Destination
              </span>
              <span className={styles.infoValue}>
                {enquiry.destination || "Not specified"}
              </span>
            </div>

            {/* Email */}
            <div className={styles.infoField}>
              <span className={styles.infoLabel}>
                <Mail size={11} style={{ display: "inline", marginRight: 4 }} />
                Email
              </span>
              <span className={styles.infoValue}>
                <a href={`mailto:${enquiry.email}`} className="hover:underline" style={{ color: "#2563eb" }}>
                  {enquiry.email}
                </a>
              </span>
            </div>

            {/* Phone */}
            <div className={styles.infoField}>
              <span className={styles.infoLabel}>
                <Phone
                  size={11}
                  style={{ display: "inline", marginRight: 4 }}
                />
                Phone
              </span>
              <span className={styles.infoValue}>
                <a href={`tel:${enquiry.phone}`} className="hover:underline" style={{ color: "#2563eb" }}>
                  {enquiry.phone}
                </a>
              </span>
            </div>

            {/* Services */}
            {enquiry.services && enquiry.services.length > 0 && (
              <div className={`${styles.infoField} ${styles.fullWidth}`}>
                <span className={styles.infoLabel}>
                  <Tag
                    size={11}
                    style={{ display: "inline", marginRight: 4 }}
                  />
                  Services Interested In
                </span>
                <div className={styles.servicesWrap}>
                  {enquiry.services.map((s, i) => (
                    <span key={i} className={styles.serviceChip}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Message */}
            <div className={`${styles.infoField} ${styles.fullWidth}`}>
              <span className={styles.infoLabel}>
                <MessageSquare
                  size={11}
                  style={{ display: "inline", marginRight: 4 }}
                />
                Message
              </span>
              <div className={styles.infoValueMessage}>
                {enquiry.message || (
                  <span style={{ color: "#94a3b8" }}>No message provided.</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <div className={styles.modalSecondaryActions}>
            <select
              className={styles.statusSelectModal}
              value={status}
              onChange={(e) =>
                handleStatusChange(e.target.value as Enquiry["status"])
              }
              disabled={isSaving}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              className={styles.btnDelete}
              onClick={handleDelete}
              disabled={isDeleting}
            >
              <Trash2 size={15} />
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>

          <div className={styles.modalPrimaryActions}>
            <button className={styles.btnClose} onClick={onClose}>
              Close
            </button>
            <button
              className={styles.btnSendMail}
              onClick={handleSendMail}
              disabled={isSendingMail}
            >
              {mailSuccess ? (
                <>
                  <CheckCircle size={15} />
                  Sent!
                </>
              ) : (
                <>
                  <Send size={15} />
                  {isSendingMail ? "Sending..." : "Send Acknowledgement"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
