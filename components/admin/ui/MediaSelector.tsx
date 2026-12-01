"use client";

import React, { useState, useEffect } from "react";
import { AuthService } from "@/lib/utils/auth-client";
import {
  X,
  Search,
  Image as ImageIcon,
  FileText,
  Film,
  Check,
  Upload,
  Loader2,
} from "lucide-react";
import styles from "./MediaSelector.module.css";

interface MediaFile {
  _id: string;
  filename: string;
  originalFilename: string;
  fileType: string;
  folder: string;
  secureUrl: string;
  size: number;
  width?: number;
  height?: number;
  altText?: string;
  title?: string;
  thumbnailUrl?: string;
}

interface MediaSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (media: MediaFile | MediaFile[]) => void;
  folder?: string;
  fileType?: "image" | "document" | "video";
  multiple?: boolean;
  selectedIds?: string[];
}

export default function MediaSelector({
  isOpen,
  onClose,
  onSelect,
  folder,
  fileType,
  multiple = false,
  selectedIds = [],
}: MediaSelectorProps) {
  const [media, setMedia] = useState<MediaFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFolder, setSelectedFolder] = useState(folder || "");
  const [selectedType, setSelectedType] = useState(fileType || "");
  const [selected, setSelected] = useState<string[]>(selectedIds);
  const [showUpload, setShowUpload] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const folders = [
    "banners",
    "packages",
    "hotels",
    "blogs",
    "documents",
    "careers",
    "media",
  ];

  useEffect(() => {
    if (isOpen) {
      fetchMedia();
      setSelected(selectedIds);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, selectedFolder, selectedType, searchQuery]);

  const fetchMedia = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedFolder) params.append("folder", selectedFolder);
      if (selectedType) params.append("fileType", selectedType);
      if (searchQuery) params.append("search", searchQuery);
      params.append("limit", "50");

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

  const handleSelect = (id: string) => {
    if (multiple) {
      setSelected((prev) =>
        prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
      );
    } else {
      setSelected([id]);
    }
  };

  const handleConfirm = () => {
    const selectedMedia = media.filter((m) => selected.includes(m._id));
    onSelect(multiple ? selectedMedia : selectedMedia[0]);
    onClose();
  };

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsUploading(true);

    try {
      const formData = new FormData(e.currentTarget);
      if (!formData.get("folder")) {
        formData.append("folder", selectedFolder || "media");
      }

      const response = await fetch("/api/media/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${AuthService.getToken()}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setShowUpload(false);
        fetchMedia();
        alert("File uploaded successfully");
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

  const getFileIcon = (type: string) => {
    switch (type) {
      case "image":
        return <ImageIcon size={20} />;
      case "video":
        return <Film size={20} />;
      case "document":
        return <FileText size={20} />;
      default:
        return <FileText size={20} />;
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>Select Media</h2>
            <p className={styles.subtitle}>
              {multiple ? "Select one or more files" : "Select a file"}
            </p>
          </div>
          <button className={styles.closeButton} onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={18} />
            <input
              type="text"
              placeholder="Search files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className={styles.filters}>
            <select
              value={selectedFolder}
              onChange={(e) => setSelectedFolder(e.target.value)}
              disabled={!!folder}
            >
              <option value="">All Folders</option>
              {folders.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              disabled={!!fileType}
            >
              <option value="">All Types</option>
              <option value="image">Images</option>
              <option value="document">Documents</option>
              <option value="video">Videos</option>
            </select>
          </div>

          <button
            className={styles.uploadButton}
            onClick={() => setShowUpload(!showUpload)}
          >
            <Upload size={18} />
            Upload New
          </button>
        </div>

        {showUpload && (
          <div className={styles.uploadSection}>
            <form onSubmit={handleUpload} className={styles.uploadForm}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>File</label>
                  <input
                    type="file"
                    name="file"
                    required
                    accept={
                      fileType === "image"
                        ? "image/jpeg,image/png,image/webp,image/gif,image/jpg,image/avif"
                        : fileType === "document"
                          ? ".pdf,.doc,.docx,.txt"
                          : undefined
                    }
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Folder</label>
                  <select
                    name="folder"
                    defaultValue={selectedFolder || "media"}
                  >
                    {folders.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Title (optional)</label>
                  <input type="text" name="title" placeholder="File title" />
                </div>

                <div className={styles.formGroup}>
                  <label>Alt Text (optional)</label>
                  <input
                    type="text"
                    name="altText"
                    placeholder="e.g. Photo of the hotel lobby"
                  />
                </div>
              </div>

              <div className={styles.uploadActions}>
                <button
                  type="button"
                  onClick={() => setShowUpload(false)}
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
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload size={18} />
                      Upload
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className={styles.content}>
          {isLoading ? (
            <div className={styles.loading}>
              <Loader2 size={32} className="animate-spin" />
              <p>Loading media...</p>
            </div>
          ) : media.length === 0 ? (
            <div className={styles.empty}>
              <ImageIcon size={48} />
              <p>No media files found</p>
              <button
                className={styles.uploadButton}
                onClick={() => setShowUpload(true)}
              >
                <Upload size={18} />
                Upload Your First File
              </button>
            </div>
          ) : (
            <div className={styles.grid}>
              {media.map((item) => (
                <div
                  key={item._id}
                  className={`${styles.card} ${
                    selected.includes(item._id) ? styles.selected : ""
                  }`}
                  onClick={() => handleSelect(item._id)}
                >
                  {selected.includes(item._id) && (
                    <div className={styles.checkmark}>
                      <Check size={16} />
                    </div>
                  )}

                  <div className={styles.preview}>
                    {item.fileType === "image" ? (
                      <img
                        src={item.thumbnailUrl || item.secureUrl}
                        alt={item.altText || item.originalFilename}
                      />
                    ) : (
                      <div className={styles.iconPreview}>
                        {getFileIcon(item.fileType)}
                      </div>
                    )}
                  </div>

                  <div className={styles.info}>
                    <p
                      className={styles.filename}
                      title={item.originalFilename}
                    >
                      {item.title || item.originalFilename}
                    </p>
                    <p className={styles.meta}>
                      {item.fileType} • {formatSize(item.size)}
                      {item.width &&
                        item.height &&
                        ` • ${item.width}x${item.height}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <p className={styles.selectedCount}>
            {selected.length} file{selected.length !== 1 ? "s" : ""} selected
          </p>
          <div className={styles.actions}>
            <button onClick={onClose} className={styles.cancelButton}>
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={selected.length === 0}
              className={styles.confirmButton}
            >
              Confirm Selection
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
