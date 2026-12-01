/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @next/next/no-img-element */
"use client";

import React, { useState, useEffect } from "react";
import { AuthService } from "@/lib/utils/auth-client";
import {
  Upload,
  Folder,
  Image as ImageIcon,
  FileText,
  Trash2,
  Edit,
  Search,
  X,
  Loader2,
  Files,
  CheckCircle2,
  AlertCircle,
  Link as LinkIcon,
  CheckSquare,
} from "lucide-react";
import styles from "./media.module.css";

interface MediaFile {
  _id: string;
  filename: string;
  originalFilename: string;
  fileType: string;
  folder: string;
  cloudinaryUrl: string;
  secureUrl: string;
  size: number;
  width?: number;
  height?: number;
  altText?: string;
  title?: string;
  description?: string;
  tags: string[];
  createdAt: string;
  thumbnailUrl?: string;
}

interface MediaStats {
  totalFiles: number;
  totalSize: number;
  byFolder: { [key: string]: number };
  byType: { [key: string]: number };
}

export default function MediaManagementPage() {
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [stats, setStats] = useState<MediaStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<MediaFile | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // Bulk upload state
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkFolder, setBulkFolder] = useState("media");
  const [bulkFiles, setBulkFiles] = useState<File[]>([]);
  const [bulkProgress, setBulkProgress] = useState<
    { name: string; status: "pending" | "uploading" | "done" | "error" }[]
  >([]);
  const [isBulkUploading, setIsBulkUploading] = useState(false);

  // Multi-select state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isDeletingBulk, setIsDeletingBulk] = useState(false);

  // Copy-link toast: stores the id of the card that just copied
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const folders = [
    "banners",
    "packages",
    "hotels",
    "blogs",
    "documents",
    "careers",
    "media",
    "resumes",
  ];
  const fileTypes = ["image", "document", "video"];

  useEffect(() => {
    fetchMedia();
    fetchStats();
  }, [selectedFolder, selectedType, searchQuery]);

  const fetchMedia = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedFolder) params.append("folder", selectedFolder);
      if (selectedType) params.append("fileType", selectedType);
      if (searchQuery) params.append("search", searchQuery);

      const response = await AuthService.fetchWithAuth(`/api/media?${params}`);
      const data = await response.json();

      if (data.success) {
        setMedia(data.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch media:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await AuthService.fetchWithAuth("/api/media/stats");
      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsUploading(true);

    try {
      const formData = new FormData(e.currentTarget);

      const response = await fetch("/api/media/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${AuthService.getToken()}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setShowUploadModal(false);
        fetchMedia();
        fetchStats();
        alert("File uploaded successfully!");
      } else {
        alert(data.error || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this file?")) return;

    console.log("Deleting media with ID:", id, "Type:", typeof id);

    try {
      const response = await AuthService.fetchWithAuth(`/api/media/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        fetchMedia();
        fetchStats();
        alert("File deleted successfully!");
      } else {
        alert(data.error || "Delete failed");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Delete failed");
    }
  };

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedFile) return;

    console.log(
      "Editing media with ID:",
      selectedFile._id,
      "Type:",
      typeof selectedFile._id,
    );

    try {
      const formData = new FormData(e.currentTarget);
      const updateData = {
        altText: formData.get("altText"),
        title: formData.get("title"),
        description: formData.get("description"),
        tags: (formData.get("tags") as string)?.split(",").map((t) => t.trim()),
      };

      console.log("Update data:", updateData);

      const response = await AuthService.fetchWithAuth(
        `/api/media/${selectedFile._id}`,
        {
          method: "PUT",
          body: JSON.stringify(updateData),
        },
      );

      const data = await response.json();

      if (data.success) {
        setShowEditModal(false);
        setSelectedFile(null);
        fetchMedia();
        alert("File updated successfully!");
      } else {
        alert(data.error || "Update failed");
      }
    } catch (error) {
      console.error("Update error:", error);
      alert("Update failed");
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const handleBulkUpload = async () => {
    if (!bulkFiles.length) return;
    setIsBulkUploading(true);
    setBulkProgress(bulkFiles.map((f) => ({ name: f.name, status: "pending" })));

    for (let i = 0; i < bulkFiles.length; i++) {
      const file = bulkFiles[i];
      setBulkProgress((prev) =>
        prev.map((p, idx) => (idx === i ? { ...p, status: "uploading" } : p)),
      );

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", bulkFolder);
        // Auto-generate title from filename (strip extension)
        const autoTitle = file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
        formData.append("title", autoTitle);
        formData.append("altText", autoTitle);

        const res = await fetch("/api/media/upload", {
          method: "POST",
          headers: { Authorization: `Bearer ${AuthService.getToken()}` },
          body: formData,
        });
        const data = await res.json();
        setBulkProgress((prev) =>
          prev.map((p, idx) =>
            idx === i
              ? { ...p, status: data.success ? "done" : "error" }
              : p,
          ),
        );
      } catch {
        setBulkProgress((prev) =>
          prev.map((p, idx) => (idx === i ? { ...p, status: "error" } : p)),
        );
      }
    }

    setIsBulkUploading(false);
    fetchMedia();
    fetchStats();
    // Auto-close after a short delay so user can see all statuses
    setTimeout(() => {
      setShowBulkModal(false);
      setBulkFiles([]);
      setBulkProgress([]);
    }, 1500);
  };

  const closeBulkModal = () => {
    if (isBulkUploading) return;
    setShowBulkModal(false);
    setBulkFiles([]);
    setBulkProgress([]);
  };

  // Toggle a single card's selection
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // Select / deselect all visible
  const toggleSelectAll = () => {
    if (selectedIds.size === media.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(media.map((f) => f._id)));
    }
  };

  // Bulk delete selected
  const handleBulkDelete = async () => {
    if (!selectedIds.size) return;
    if (!confirm(`Delete ${selectedIds.size} file(s)? This cannot be undone.`)) return;
    setIsDeletingBulk(true);
    await Promise.all(
      Array.from(selectedIds).map((id) =>
        AuthService.fetchWithAuth(`/api/media/${id}`, { method: "DELETE" }).catch(() => null),
      ),
    );
    setSelectedIds(new Set());
    setIsDeletingBulk(false);
    fetchMedia();
    fetchStats();
  };

  // Copy secureUrl to clipboard
  const handleCopyLink = (url: string, id: string) => {
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Media Management</h1>
          <p className={styles.subtitle}>Upload and manage all media files</p>
        </div>
        <div className={styles.headerActions}>
          <button
            className={styles.uploadButton}
            onClick={() => setShowUploadModal(true)}
          >
            <Upload size={20} />
            Upload File
          </button>
          <button
            className={styles.bulkUploadButton}
            onClick={() => setShowBulkModal(true)}
          >
            <Files size={20} />
            Bulk Upload
          </button>
        </div>
      </div>

      {stats && (
        <div className={styles.statsGrid}>
          <div className={styles.stat}>
            <div className={styles.statIcon}>
              <Folder size={24} />
            </div>
            <div>
              <p className={styles.statLabel}>Total Files</p>
              <p className={styles.statValue}>{stats.totalFiles}</p>
            </div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statIcon}>
              <ImageIcon size={24} />
            </div>
            <div>
              <p className={styles.statLabel}>Total Size</p>
              <p className={styles.statValue}>{formatSize(stats.totalSize)}</p>
            </div>
          </div>
        </div>
      )}

      <div className={styles.filters}>
        <div className={styles.searchBox}>
          <Search size={20} />
          <input
            type="text"
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <select
          value={selectedFolder}
          onChange={(e) => setSelectedFolder(e.target.value)}
          className={styles.select}
        >
          <option value="">All Folders</option>
          {folders.map((folder) => (
            <option key={folder} value={folder}>
              {folder}
            </option>
          ))}
        </select>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className={styles.select}
        >
          <option value="">All Types</option>
          {fileTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {/* Selection toolbar */}
      {selectedIds.size > 0 && (
        <div className={styles.selectionBar}>
          <span className={styles.selectionCount}>
            <CheckSquare size={16} />
            {selectedIds.size} selected
          </span>
          <div className={styles.selectionActions}>
            <button className={styles.selectAllBtn} onClick={toggleSelectAll}>
              {selectedIds.size === media.length ? "Deselect All" : "Select All"}
            </button>
            <button
              className={styles.bulkDeleteBtn}
              onClick={handleBulkDelete}
              disabled={isDeletingBulk}
            >
              {isDeletingBulk ? (
                <Loader2 size={15} className={styles.spinner} />
              ) : (
                <Trash2 size={15} />
              )}
              Delete Selected
            </button>
            <button
              className={styles.clearSelectBtn}
              onClick={() => setSelectedIds(new Set())}
            >
              <X size={15} /> Clear
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className={styles.loading}>
          <Loader2 size={48} className={styles.spinner} />
          <p>Loading media...</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {media.map((file) => {
            const isSelected = selectedIds.has(file._id);
            return (
              <div
                key={file._id}
                className={`${styles.card} ${isSelected ? styles.cardSelected : ""}`}
              >
                {/* Checkbox overlay */}
                <button
                  className={`${styles.cardCheckbox} ${isSelected ? styles.cardCheckboxActive : ""}`}
                  onClick={() => toggleSelect(file._id)}
                  aria-label="Select file"
                >
                  {isSelected && <CheckCircle2 size={16} />}
                </button>

                <div className={styles.preview}>
                  {file.fileType === "image" ? (
                    <img
                      src={file.thumbnailUrl || file.secureUrl}
                      alt={file.altText || file.filename}
                    />
                  ) : (
                    <div className={styles.fileIcon}>
                      <FileText size={48} />
                    </div>
                  )}
                </div>
                <div className={styles.cardContent}>
                  <h3 className={styles.cardTitle}>
                    {file.title || file.originalFilename}
                  </h3>
                  <p className={styles.cardMeta}>
                    {file.folder} • {formatSize(file.size)}
                  </p>
                  {file.tags.length > 0 && (
                    <div className={styles.tags}>
                      {file.tags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className={styles.tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className={styles.actions}>
                  {/* Copy link */}
                  <button
                    className={styles.actionButton}
                    onClick={() => handleCopyLink(file.secureUrl, file._id)}
                    title="Copy link"
                  >
                    {copiedId === file._id ? (
                      <CheckCircle2 size={16} className={styles.copiedIcon} />
                    ) : (
                      <LinkIcon size={16} />
                    )}
                  </button>
                  <button
                    className={styles.actionButton}
                    onClick={() => {
                      setSelectedFile(file);
                      setShowEditModal(true);
                    }}
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    className={styles.actionButton}
                    onClick={() => handleDelete(file._id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showUploadModal && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2>Upload File</h2>
              <button onClick={() => setShowUploadModal(false)}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleUpload} className={styles.form}>
              <div className={styles.formGroup}>
                <label>File</label>
                <input type="file" name="file" required />
              </div>
              <div className={styles.formGroup}>
                <label>Folder</label>
                <select name="folder" required>
                  {folders.map((folder) => (
                    <option key={folder} value={folder}>
                      {folder}
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.formGroup}>
                <label>Alt Text</label>
                <input
                  type="text"
                  name="altText"
                  placeholder="Description for accessibility"
                />
              </div>
              <div className={styles.formGroup}>
                <label>Title</label>
                <input type="text" name="title" placeholder="Display title" />
              </div>
              <div className={styles.formGroup}>
                <label>Tags (comma separated)</label>
                <input
                  type="text"
                  name="tags"
                  placeholder="nature, travel, banner"
                />
              </div>
              <div className={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className={styles.cancelButton}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className={styles.submitButton}
                >
                  {isUploading ? (
                    <Loader2 size={20} className={styles.spinner} />
                  ) : (
                    "Upload"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {showBulkModal && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2>Bulk Upload</h2>
              <button onClick={closeBulkModal} disabled={isBulkUploading}>
                <X size={24} />
              </button>
            </div>

            <div className={styles.form}>
              {/* Folder picker */}
              <div className={styles.formGroup}>
                <label>Upload to Folder</label>
                <select
                  value={bulkFolder}
                  onChange={(e) => setBulkFolder(e.target.value)}
                  disabled={isBulkUploading}
                >
                  {folders.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              {/* Drop zone */}
              <div
                className={styles.dropZone}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = Array.from(e.dataTransfer.files);
                  setBulkFiles((prev) => [...prev, ...dropped]);
                  setBulkProgress([]);
                }}
                onClick={() => document.getElementById("bulkInput")?.click()}
              >
                <Files size={36} className={styles.dropIcon} />
                <p className={styles.dropText}>Click or drag &amp; drop files here</p>
                <p className={styles.dropSub}>Images, PDFs, videos — any file type</p>
                <input
                  id="bulkInput"
                  type="file"
                  multiple
                  style={{ display: "none" }}
                  disabled={isBulkUploading}
                  onChange={(e) => {
                    const selected = Array.from(e.target.files || []);
                    setBulkFiles((prev) => [...prev, ...selected]);
                    setBulkProgress([]);
                    e.target.value = "";
                  }}
                />
              </div>

              {/* File list with progress */}
              {bulkFiles.length > 0 && (
                <div className={styles.bulkFileList}>
                  {bulkFiles.map((file, idx) => {
                    const prog = bulkProgress[idx];
                    return (
                      <div key={idx} className={styles.bulkFileItem}>
                        <span className={styles.bulkFileName} title={file.name}>
                          {file.name}
                        </span>
                        <span className={styles.bulkFileSize}>
                          {formatSize(file.size)}
                        </span>
                        <span className={styles.bulkFileStatus}>
                          {!prog || prog.status === "pending" ? (
                            <span className={styles.statusPending}>Pending</span>
                          ) : prog.status === "uploading" ? (
                            <Loader2 size={16} className={styles.spinner} />
                          ) : prog.status === "done" ? (
                            <CheckCircle2 size={16} className={styles.statusDone} />
                          ) : (
                            <AlertCircle size={16} className={styles.statusError} />
                          )}
                        </span>
                        {!isBulkUploading && (
                          <button
                            className={styles.removeFile}
                            onClick={() => {
                              setBulkFiles((prev) => prev.filter((_, i) => i !== idx));
                              setBulkProgress([]);
                            }}
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className={styles.modalActions}>
              <button
                type="button"
                onClick={closeBulkModal}
                className={styles.cancelButton}
                disabled={isBulkUploading}
              >
                {bulkProgress.some((p) => p.status === "done") && !isBulkUploading
                  ? "Close"
                  : "Cancel"}
              </button>
              <button
                className={styles.submitButton}
                onClick={handleBulkUpload}
                disabled={isBulkUploading || bulkFiles.length === 0}
              >
                {isBulkUploading ? (
                  <><Loader2 size={16} className={styles.spinner} /> Uploading…</>
                ) : (
                  <><Files size={16} /> Upload {bulkFiles.length} File{bulkFiles.length !== 1 ? "s" : ""}</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && selectedFile && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2>Edit File</h2>
              <button onClick={() => setShowEditModal(false)}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleEdit} className={styles.form}>
              <div className={styles.formGroup}>
                <label>Alt Text</label>
                <input
                  type="text"
                  name="altText"
                  defaultValue={selectedFile.altText}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Title</label>
                <input
                  type="text"
                  name="title"
                  defaultValue={selectedFile.title}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Description</label>
                <textarea
                  name="description"
                  defaultValue={selectedFile.description}
                  rows={3}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Tags (comma separated)</label>
                <input
                  type="text"
                  name="tags"
                  defaultValue={selectedFile.tags.join(", ")}
                />
              </div>
              <div className={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className={styles.cancelButton}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.submitButton}>
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
