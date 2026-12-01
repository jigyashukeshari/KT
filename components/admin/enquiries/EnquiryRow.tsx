"use client";

import { Enquiry } from "@/types/enquiry";
import { AuthService } from "@/lib/utils/auth-client";
import { Trash2, Mail, Phone, Calendar, Eye } from "lucide-react";
import { useState } from "react";
import styles from "@/app/admin/enquiries/enquiries.module.css";

interface Props {
  enquiry: Enquiry;
  onView: (enquiry: Enquiry) => void;
  onDeleted: (id: string) => void;
  onStatusChanged: (id: string, status: Enquiry["status"]) => void;
}

const STATUS_STYLE: Record<Enquiry["status"], string> = {
  new: styles.statusNew,
  contacted: styles.statusContacted,
  pending: styles.statusPending,
  hot: styles.statusHot,
  warm: styles.statusWarm,
  cold: styles.statusCold,
};

export default function EnquiryRow({
  enquiry,
  onView,
  onDeleted,
  onStatusChanged,
}: Props) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSendingMail, setIsSendingMail] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<Enquiry["status"]>(
    enquiry.status,
  );

  const handleStatusChange = async (newStatus: string) => {
    const status = newStatus as Enquiry["status"];
    setIsUpdating(true);
    try {
      const response = await AuthService.fetchWithAuth(
        `/api/enquiries/${enquiry.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
      );
      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || data?.message || "Failed to update status");
      }
      setCurrentStatus(status);
      onStatusChanged(enquiry.id, status);
    } catch {
      alert("Failed to update status");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSendMail = async () => {
    if (!confirm(`Send acknowledgement email to ${enquiry.email}?`)) return;
    setIsSendingMail(true);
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
        alert("Email sent successfully!");
      } else {
        alert(result.error || result.message || "Failed to send email");
      }
    } catch {
      alert("Error sending email");
    } finally {
      setIsSendingMail(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this enquiry?")) return;
    try {
      const response = await AuthService.fetchWithAuth(
        `/api/enquiries/${enquiry.id}`,
        { method: "DELETE" },
      );
      const data = await response.json();
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || data?.message || "Failed to delete enquiry");
      }
      onDeleted(enquiry.id);
    } catch {
      alert("Failed to delete enquiry");
    }
  };

  return (
    <tr>
      <td>
        <div style={{ fontWeight: 600, color: "#0f172a" }}>{enquiry.name}</div>
        <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: 2 }}>
          {enquiry.destination || "No destination"}
        </div>
      </td>
      <td>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.25rem",
            fontSize: "0.85rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Mail size={13} style={{ color: "#94a3b8", flexShrink: 0 }} />
            <span style={{ color: "#374151" }}>{enquiry.email}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Phone size={13} style={{ color: "#94a3b8", flexShrink: 0 }} />
            <span style={{ color: "#374151" }}>{enquiry.phone}</span>
          </div>
        </div>
      </td>
      <td>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.25rem" }}>
          {enquiry.services && enquiry.services.length > 0 ? (
            enquiry.services.slice(0, 2).map((s, i) => (
              <span key={i} className={styles.serviceChip}>
                {s}
              </span>
            ))
          ) : (
            <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
              General
            </span>
          )}
          {enquiry.services && enquiry.services.length > 2 && (
            <span className={styles.serviceChip}>
              +{enquiry.services.length - 2}
            </span>
          )}
        </div>
      </td>
      <td>
        <select
          value={currentStatus}
          onChange={(e) => handleStatusChange(e.target.value)}
          disabled={isUpdating}
          className={`${styles.statusBadge} ${STATUS_STYLE[currentStatus]}`}
          style={{ border: "none", cursor: "pointer", fontWeight: 600 }}
        >
          <option value="new">New</option>
          <option value="pending">Pending</option>
          <option value="contacted">Contacted</option>
          <option value="hot">Hot</option>
          <option value="warm">Warm</option>
          <option value="cold">Cold</option>
        </select>
      </td>
      <td>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            fontSize: "0.85rem",
            color: "#64748b",
          }}
        >
          <Calendar size={13} />
          {new Date(enquiry.date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </div>
      </td>
      <td>
        <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
          {/* View Detail */}
          <button
            className={`${styles.actionBtn} ${styles.actionBtnView}`}
            onClick={() => onView(enquiry)}
            title="View details"
          >
            <Eye size={16} />
          </button>

          {/* Send Mail */}
          <button
            className={`${styles.actionBtn} ${styles.actionBtnMail}`}
            onClick={handleSendMail}
            disabled={isSendingMail}
            title="Send acknowledgement email"
          >
            <Mail size={16} />
            {isSendingMail && (
              <span className={styles.loadingPulse} />
            )}
          </button>

          {/* Delete */}
          <button
            className={`${styles.actionBtn} ${styles.actionBtnDelete}`}
            onClick={handleDelete}
            title="Delete enquiry"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
}
