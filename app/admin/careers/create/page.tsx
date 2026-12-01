"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createJobAction } from "@/app/actions/career-actions";
import {
  ArrowLeft,
  Save,
  Briefcase,
  MapPin,
  AlignLeft,
  List,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import styles from "../admin-career.module.css"; // Reusing the same module

export default function CreateJobPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    const result = await createJobAction(formData);

    if (result.success) {
      router.push("/admin/careers");
    } else {
      alert(result.message);
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.pageHeader}>
        <div className={styles.titleGroup}>
          <Link href="/admin/careers" className={styles.backBtn}>
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className={styles.pageTitle}>Post New Job</h1>
          </div>
        </div>
      </div>

      <form action={handleSubmit}>
        <div className={styles.formGrid}>
          {/* Left Column: Main Info */}
          <div>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <Briefcase size={20} color="#3b82f6" />
                <h2>Job Details</h2>
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.label}>Job Title</label>
                <input
                  type="text"
                  name="title"
                  required
                  className={styles.input}
                  placeholder="e.g. Senior Travel Consultant"
                />
              </div>

              <div className={styles.row}>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Department</label>
                  <input
                    type="text"
                    name="department"
                    required
                    className={styles.input}
                    placeholder="e.g. Sales"
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Location</label>
                  <div style={{ position: "relative" }}>
                    <MapPin
                      style={{
                        position: "absolute",
                        left: "10px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "#9ca3af",
                      }}
                      size={16}
                    />
                    <input
                      type="text"
                      name="location"
                      required
                      className={styles.input}
                      style={{ paddingLeft: "2.25rem" }}
                      placeholder="e.g. Remote / New Delhi"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <AlignLeft size={20} color="#3b82f6" />
                <h2>Description & Requirements</h2>
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.label}>Description</label>
                <textarea
                  name="description"
                  required
                  rows={6}
                  className={`${styles.input} ${styles.textarea}`}
                  placeholder="Provide a comprehensive job overview..."
                ></textarea>
              </div>

              <div className={styles.inputGroup}>
                <label className={styles.label}>
                  Requirements{" "}
                  <span style={{ color: "#9ca3af", fontWeight: 400 }}>
                    (One per line)
                  </span>
                </label>
                <div style={{ position: "relative" }}>
                  <List
                    style={{
                      position: "absolute",
                      left: "10px",
                      top: "14px",
                      color: "#9ca3af",
                    }}
                    size={16}
                  />
                  <textarea
                    name="requirements"
                    required
                    rows={6}
                    className={`${styles.input} ${styles.textarea}`}
                    style={{ paddingLeft: "2.25rem" }}
                    placeholder="- 3+ years experience&#10;- Knowledge of Amadeus&#10;- Excellent communication skills"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Settings & Actions */}
          <div>
            <div className={styles.card}>
              <h3
                style={{
                  fontWeight: 600,
                  color: "#111827",
                  marginBottom: "1rem",
                }}
              >
                Settings
              </h3>

              <div className={styles.inputGroup}>
                <label className={styles.label}>Employment Type</label>
                <select name="type" required className={styles.input}>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>
            </div>

            <div className={styles.actionsCard}>
              <button
                type="submit"
                disabled={submitting}
                className={styles.publishBtn}
              >
                {submitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Publishing...
                  </>
                ) : (
                  <>
                    <Save size={18} /> Publish Job
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => router.back()}
                className={styles.cancelBtn}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
