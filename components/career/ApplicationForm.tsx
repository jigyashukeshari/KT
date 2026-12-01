"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Send,
  CheckCircle,
  AlertCircle,
  FileText,
  X,
} from "lucide-react";
import styles from "./ApplicationForm.module.css";

interface ApplicationFormProps {
  jobId: string;
  jobTitle: string;
}

export default function ApplicationForm({
  jobId,
  jobTitle,
}: ApplicationFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<
    "idle" | "uploading" | "submitting"
  >("idle");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileError(null);

    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setFileError("File size exceeds 5 MB limit.");
        return;
      }

      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];
      const ext = "." + (file.name.split(".").pop() || "").toLowerCase();
      const allowedExts = [".pdf", ".doc", ".docx"];

      if (!allowedTypes.includes(file.type) && !allowedExts.includes(ext)) {
        setFileError("Only PDF and Word documents are allowed.");
        return;
      }

      setResumeFile(file);
    }
  };

  const removeFile = () => {
    setResumeFile(null);
    setFileError(null);
  };

  async function handleSubmit(formData: FormData) {
    if (!resumeFile) {
      setFileError("Please upload your resume.");
      return;
    }

    setSubmitting(true);
    setStatus("idle");
    setErrorMessage("");

    try {
      // ── Step 1: Upload resume to Cloudinary ───────────────
      setUploadProgress("uploading");

      const uploadForm = new FormData();
      uploadForm.append("resume", resumeFile);
      uploadForm.append(
        "applicantName",
        (formData.get("name") as string) || "",
      );
      uploadForm.append("jobTitle", jobTitle);

      const uploadRes = await fetch(
        "/api/careers/applications/upload-resume",
        {
          method: "POST",
          body: uploadForm,
        },
      );

      const uploadData = await uploadRes.json();

      if (!uploadRes.ok || !uploadData.success) {
        throw new Error(
          uploadData.error || "Failed to upload resume. Please try again.",
        );
      }

      const resumeLink: string = uploadData.data.resumeLink;

      // ── Step 2: Submit application record ─────────────────
      setUploadProgress("submitting");

      const payload = {
        jobId,
        jobTitle,
        applicantName: (formData.get("name") as string)?.trim(),
        email: (formData.get("email") as string)?.trim(),
        phone: (formData.get("phone") as string)?.trim(),
        coverLetter: (formData.get("coverLetter") as string)?.trim() || "",
        resumeLink,
      };

      const appRes = await fetch("/api/careers/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const appData = await appRes.json();

      if (!appRes.ok || !appData.success) {
        throw new Error(
          appData.error || "Failed to submit application. Please try again.",
        );
      }

      setStatus("success");
      setTimeout(() => {
        router.push("/career?applied=true");
        router.refresh();
      }, 2500);
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
      setUploadProgress("idle");
    }
  }

  const submitLabel = () => {
    if (!submitting) return <>Submit Application <Send size={18} /></>;
    if (uploadProgress === "uploading") return <>Uploading Resume...</>;
    if (uploadProgress === "submitting") return <>Submitting...</>;
    return <>Processing...</>;
  };

  if (status === "success") {
    return (
      <div className={styles.successCard}>
        <div className={styles.successIconWrapper}>
          <CheckCircle size={32} />
        </div>
        <h3 className={styles.successTitle}>Application Received!</h3>
        <p className={styles.successText}>
          Thank you for applying. We will review your application and get back
          to you soon.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.formCard}>
      <h3 className={styles.title}>Apply for this Position</h3>

      <form action={handleSubmit} className={styles.form}>
        <div>
          <label className={styles.label}>Full Name</label>
          <input
            type="text"
            name="name"
            required
            className={styles.input}
            placeholder="e.g. Alex Morgan"
          />
        </div>

        <div>
          <label className={styles.label}>Email Address</label>
          <input
            type="email"
            name="email"
            required
            className={styles.input}
            placeholder="e.g. alex@example.com"
          />
        </div>

        <div>
          <label className={styles.label}>Phone Number</label>
          <input
            type="tel"
            name="phone"
            required
            className={styles.input}
            placeholder="e.g. +1 (555) 000-0000"
          />
        </div>

        <div>
          <label className={styles.label}>Resume / Portfolio</label>

          {!resumeFile ? (
            <div
              className={`relative ${styles.input} ${styles.fileInputWrapper} ${fileError ? "border-red-500" : ""}`}
            >
              <div className="flex items-center gap-3 text-gray-500 pointer-events-none">
                <Upload size={18} />
                <span>Upload Resume (PDF/Doc, Max 5MB)</span>
              </div>
              <input
                type="file"
                name="resumeFile" // Changing name to avoid conflict, handled by state
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          ) : (
            <div
              className={`flex items-center justify-between p-3 border rounded-lg bg-blue-50 border-blue-200`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="p-2 bg-blue-100 rounded text-blue-600">
                  <FileText size={20} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-medium text-gray-700 truncate">
                    {resumeFile.name}
                  </span>
                  <span className="text-xs text-gray-500">
                    {(resumeFile.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={removeFile}
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          )}

          {fileError && (
            <p className="text-red-500 text-sm mt-1 flex items-center gap-1">
              <AlertCircle size={14} /> {fileError}
            </p>
          )}
        </div>

        <div>
          <label className={styles.label}>
            Cover Letter <span className={styles.optional}>(Optional)</span>
          </label>
          <textarea
            name="coverLetter"
            rows={4}
            className={`${styles.input} ${styles.textarea}`}
            placeholder="Tell us why you're a great fit..."
          ></textarea>
        </div>

        {status === "error" && (
          <div className={styles.errorState}>
            <AlertCircle size={16} />
            <span>{errorMessage || "Something went wrong. Please try again."}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className={styles.submitBtn}
        >
          {submitLabel()}
        </button>

        <p className={styles.terms}>
          By submitting, you agree to our privacy policy and terms of service.
        </p>
      </form>
    </div>
  );
}
