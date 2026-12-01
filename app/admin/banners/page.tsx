"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import styles from "./banners.module.css";
import {
  Monitor,
  Smartphone,
  Tablet,
  ArrowDown,
  ArrowUp,
  Loader2,
  Trash2,
  Edit,
  Plus,
  Image as ImageIcon,
  ExternalLink,
  RefreshCw,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import MediaSelector from "@/components/admin/ui/MediaSelector";
import { AuthService } from "@/lib/utils/auth-client";

type DeviceType = "desktop" | "tablet" | "mobile";
type BannerStatus = "active" | "inactive";

interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  deviceType: DeviceType;
  image: string;
  imageUrl?: string;
  link?: string;
  linkText?: string;
  order: number;
  status: BannerStatus;
  startDate?: string;
  endDate?: string;
  clickCount: number;
  impressionCount: number;
}

interface BannerFormData {
  title: string;
  subtitle: string;
  image: string;
  status: BannerStatus;
  link: string;
  linkText: string;
  startDate: string;
  endDate: string;
}

interface MediaLike {
  _id?: string;
  id?: string;
}

const DEFAULT_FORM: BannerFormData = {
  title: "",
  subtitle: "",
  image: "",
  status: "active",
  link: "",
  linkText: "",
  startDate: "",
  endDate: "",
};

const isMediaId = (value?: string | null) => !!value && /^[a-f\d]{24}$/i.test(value);

const resolveBannerImage = (value?: string) => {
  if (!value) return "/images/placeholder.jpg";
  if (/^https?:\/\//i.test(value)) return value;
  return isMediaId(value) ? `/api/media/${value}/url` : value;
};

const toDateInputValue = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};

const formatDateLabel = (value?: string) => {
  if (!value) return "Always";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Always";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function BannersPage() {
  const [activeTab, setActiveTab] = useState<DeviceType>("desktop");
  const [banners, setBanners] = useState<Banner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [actionBannerId, setActionBannerId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentBanner, setCurrentBanner] = useState<Banner | null>(null);
  const [showMediaSelector, setShowMediaSelector] = useState(false);
  const [formData, setFormData] = useState<BannerFormData>(DEFAULT_FORM);

  const fetchBanners = async (deviceType: DeviceType) => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        deviceType,
        sortBy: "order",
        sortOrder: "asc",
        limit: "100",
      });

      const response = await fetch(`/api/banners?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok || !data?.success) {
        throw new Error(data?.error || data?.message || "Failed to fetch banners");
      }

      setBanners(Array.isArray(data.data) ? data.data : []);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch banners";
      setError(message);
      setBanners([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners(activeTab);
  }, [activeTab]);

  const handleOpenModal = (banner?: Banner) => {
    if (banner) {
      setCurrentBanner(banner);
      setFormData({
        title: banner.title,
        subtitle: banner.subtitle || "",
        status: banner.status,
        image: banner.image,
        link: banner.link || "",
        linkText: banner.linkText || "",
        startDate: toDateInputValue(banner.startDate),
        endDate: toDateInputValue(banner.endDate),
      });
    } else {
      setCurrentBanner(null);
      setFormData(DEFAULT_FORM);
    }
    setError(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentBanner(null);
    setFormData(DEFAULT_FORM);
    setShowMediaSelector(false);
  };

  const handleMediaSelect = (selected: unknown) => {
    const media = Array.isArray(selected)
      ? (selected[0] as MediaLike | undefined)
      : (selected as MediaLike | undefined);
    const mediaId = media?._id || media?.id;
    if (!mediaId) return;
    setFormData((prev) => ({ ...prev, image: mediaId }));
    setShowMediaSelector(false);
  };

  const handleSave = async () => {
    setError(null);

    if (!formData.title.trim()) {
      setError("Banner title is required");
      return;
    }

    if (!isMediaId(formData.image)) {
      setError("Please select a valid image from Media Manager");
      return;
    }

    if (formData.startDate && formData.endDate && formData.endDate < formData.startDate) {
      setError("End date cannot be before start date");
      return;
    }

    setIsSaving(true);

    const payload = {
      title: formData.title.trim(),
      subtitle: formData.subtitle.trim() || undefined,
      deviceType: activeTab,
      image: formData.image,
      status: formData.status,
      link: formData.link.trim() || undefined,
      linkText: formData.linkText.trim() || undefined,
      startDate: formData.startDate || undefined,
      endDate: formData.endDate || undefined,
    };

    try {
      if (currentBanner) {
        const response = await AuthService.fetchWithAuth(
          `/api/banners/${currentBanner.id}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          },
        );
        const data = await response.json();
        if (!response.ok || !data?.success) {
          throw new Error(data?.error || data?.message || "Failed to update banner");
        }
      } else {
        const response = await AuthService.fetchWithAuth("/api/banners", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        const data = await response.json();
        if (!response.ok || !data?.success) {
          throw new Error(data?.error || data?.message || "Failed to create banner");
        }
      }

      await fetchBanners(activeTab);
      handleCloseModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save banner");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this banner?")) {
      setActionBannerId(id);
      setError(null);
      try {
        const response = await AuthService.fetchWithAuth(`/api/banners/${id}`, {
          method: "DELETE",
        });
        const data = await response.json();
        if (!response.ok || !data?.success) {
          throw new Error(data?.error || data?.message || "Failed to delete banner");
        }
        await fetchBanners(activeTab);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to delete banner");
      } finally {
        setActionBannerId(null);
      }
    }
  };

  const handleStatusToggle = async (banner: Banner) => {
    setActionBannerId(banner.id);
    setError(null);
    try {
      const nextStatus: BannerStatus = banner.status === "active" ? "inactive" : "active";
      const response = await AuthService.fetchWithAuth(
        `/api/banners/${banner.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: nextStatus }),
        },
      );
      const data = await response.json();

      if (!response.ok || !data?.success) {
        throw new Error(data?.error || data?.message || "Failed to update status");
      }

      setBanners((prev) =>
        prev.map((item) =>
          item.id === banner.id ? { ...item, status: nextStatus } : item,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setActionBannerId(null);
    }
  };

  const handleReorder = async (sourceIndex: number, targetIndex: number) => {
    if (targetIndex < 0 || targetIndex >= banners.length || sourceIndex === targetIndex) {
      return;
    }

    const reordered = [...banners];
    const [moved] = reordered.splice(sourceIndex, 1);
    reordered.splice(targetIndex, 0, moved);

    const normalized = reordered.map((item, index) => ({ ...item, order: index }));
    setBanners(normalized);
    setActionBannerId(moved.id);
    setError(null);

    try {
      const response = await AuthService.fetchWithAuth("/api/banners/reorder", {
        method: "POST",
        body: JSON.stringify({
          items: normalized.map((item) => ({ id: item.id, order: item.order })),
        }),
      });
      const data = await response.json();

      if (!response.ok || !data?.success) {
        throw new Error(data?.error || data?.message || "Failed to reorder banners");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reorder banners");
      await fetchBanners(activeTab);
    } finally {
      setActionBannerId(null);
    }
  };

  const tabBanners = [...banners].sort((a, b) => a.order - b.order);
  const activeCount = tabBanners.filter((item) => item.status === "active").length;
  const inactiveCount = tabBanners.length - activeCount;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Banner Management</h1>
          <p className={styles.subtitle}>
            Manage responsive hero banners for {activeTab} devices
          </p>
        </div>

        <div className={styles.headerActions}>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => fetchBanners(activeTab)}
            disabled={isLoading}
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </Button>

          <Button
            variant="primary"
            className="gap-2"
            onClick={() => handleOpenModal()}
          >
            <Plus size={20} /> Add New Banner
          </Button>
        </div>
      </div>

      {error && <div className={styles.errorAlert}>{error}</div>}

      <div className={styles.tabs}>
        <button
          className={cn(
            styles.tab,
            activeTab === "desktop" && styles.activeTab,
          )}
          onClick={() => setActiveTab("desktop")}
        >
          <Monitor size={18} /> Desktop
        </button>
        <button
          className={cn(styles.tab, activeTab === "tablet" && styles.activeTab)}
          onClick={() => setActiveTab("tablet")}
        >
          <Tablet size={18} /> Tablet
        </button>
        <button
          className={cn(styles.tab, activeTab === "mobile" && styles.activeTab)}
          onClick={() => setActiveTab("mobile")}
        >
          <Smartphone size={18} /> Mobile
        </button>
      </div>

      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Total</span>
          <strong className={styles.statValue}>{tabBanners.length}</strong>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Active</span>
          <strong className={styles.statValue}>{activeCount}</strong>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Inactive</span>
          <strong className={styles.statValue}>{inactiveCount}</strong>
        </div>
      </div>

      <div className={styles.grid}>
        <div className={styles.uploadCard} onClick={() => handleOpenModal()}>
          <div className="p-4 bg-gray-100 rounded-full mb-2">
            <Plus size={32} className="text-gray-400" />
          </div>
          <span className={styles.uploadText}>Add {activeTab} Banner</span>
          <span className="text-xs text-gray-400 mt-2">
            {activeTab === "desktop"
              ? "1920x1080"
              : activeTab === "tablet"
                ? "1024x768"
                : "375x812"}{" "}
            px recommended
          </span>
        </div>

        {isLoading ? (
          <div className={styles.loadingCard}>
            <Loader2 size={28} className="animate-spin" />
            <span>Loading banners...</span>
          </div>
        ) : tabBanners.length === 0 ? (
          <div className={styles.emptyCard}>
            <ImageIcon size={28} />
            <p>No banners found for {activeTab}.</p>
            <Button variant="outline" onClick={() => handleOpenModal()}>
              Add First Banner
            </Button>
          </div>
        ) : (
          tabBanners.map((banner, index) => (
            <div
              key={banner.id}
              className={cn(styles.imageCard, styles[`${activeTab}Aspect`])}
            >
              <div
                className={cn(
                  styles.statusBadge,
                  banner.status === "active" ? styles.active : styles.inactive,
                )}
              >
                {banner.status === "active" ? "Active" : "Inactive"}
              </div>

              <Image
                src={resolveBannerImage(banner.imageUrl || banner.image)}
                alt={banner.title}
                width={400}
                height={300}
                className={styles.imagePreview}
                unoptimized
              />

              <div className={styles.cardContent}>
                <h3 className={styles.cardTitle}>{banner.title}</h3>

                <div className={styles.cardMeta}>
                  <span>Order: {banner.order}</span>
                  <span>
                    CTR: {banner.impressionCount > 0 ? `${Math.round((banner.clickCount / banner.impressionCount) * 100)}%` : "0%"}
                  </span>
                </div>

                <div className={styles.cardMetaSecondary}>
                  <span>Start: {formatDateLabel(banner.startDate)}</span>
                  <span>End: {formatDateLabel(banner.endDate)}</span>
                </div>

                {banner.link && (
                  <a
                    className={styles.linkPreview}
                    href={banner.link}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink size={14} />
                    <span>{banner.linkText || "Open link"}</span>
                  </a>
                )}

                <div className={styles.actions}>
                  <Button
                    variant="outline"
                    size="sm"
                    className={cn("gap-2", styles.primaryAction)}
                    onClick={() => handleOpenModal(banner)}
                    disabled={actionBannerId === banner.id}
                  >
                    <Edit size={16} /> Edit
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleStatusToggle(banner)}
                    disabled={actionBannerId === banner.id}
                    className={cn(styles.statusAction, styles.secondaryAction)}
                  >
                    {actionBannerId === banner.id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : banner.status === "active" ? (
                      "Deactivate"
                    ) : (
                      "Activate"
                    )}
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    className={styles.iconAction}
                    onClick={() => handleReorder(index, index - 1)}
                    disabled={index === 0 || actionBannerId === banner.id}
                    aria-label="Move up"
                  >
                    <ArrowUp size={16} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={styles.iconAction}
                    onClick={() => handleReorder(index, index + 1)}
                    disabled={index === tabBanners.length - 1 || actionBannerId === banner.id}
                    aria-label="Move down"
                  >
                    <ArrowDown size={16} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn("text-red-500 hover:text-red-700 hover:bg-red-50", styles.iconAction)}
                    onClick={() => handleDelete(banner.id)}
                    disabled={actionBannerId === banner.id}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>
                {currentBanner ? "Edit Banner" : "Add New Banner"}
              </h2>
              <button
                type="button"
                className={styles.modalCloseButton}
                onClick={handleCloseModal}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Title</label>
                <input
                  className={styles.input}
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="e.g. Summer Promotion"
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Status</label>
                <select
                  className={styles.select}
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as BannerStatus,
                    })
                  }
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Subtitle</label>
              <input
                className={styles.input}
                value={formData.subtitle}
                onChange={(e) =>
                  setFormData({ ...formData, subtitle: e.target.value })
                }
                placeholder="e.g. Explore curated tours, premium stays, and unforgettable experiences."
              />
            </div>

            {/* <div className={styles.formGroup}>
              <label className={styles.label}>Link (Optional)</label>
              <input
                type="url"
                className={styles.input}
                value={formData.link}
                onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                placeholder="https://example.com/package"
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Link Text (Optional)</label>
              <input
                className={styles.input}
                value={formData.linkText}
                onChange={(e) =>
                  setFormData({ ...formData, linkText: e.target.value })
                }
                placeholder="Discover More"
              />
            </div> */}

            <div className={styles.dateGrid}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Start Date</label>
                <input
                  type="date"
                  className={styles.input}
                  value={formData.startDate}
                  onChange={(e) =>
                    setFormData({ ...formData, startDate: e.target.value })
                  }
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>End Date</label>
                <input
                  type="date"
                  className={styles.input}
                  value={formData.endDate}
                  onChange={(e) =>
                    setFormData({ ...formData, endDate: e.target.value })
                  }
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Banner Image</label>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowMediaSelector(true)}
                className="w-full"
              >
                {isMediaId(formData.image) ? "Change Image" : "Select Image from Media"}
              </Button>

              {formData.image && (
                <div className={styles.previewWrapper}>
                  <Image
                    src={resolveBannerImage(formData.image)}
                    alt="Preview"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              )}
            </div>

            <div className={styles.modalActions}>
              <Button variant="outline" onClick={handleCloseModal} disabled={isSaving}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSave} disabled={isSaving}>
                {isSaving ? "Saving..." : currentBanner ? "Update Banner" : "Create Banner"}
              </Button>
            </div>
          </div>
        </div>
      )}

      <MediaSelector
        isOpen={showMediaSelector}
        onClose={() => setShowMediaSelector(false)}
        onSelect={handleMediaSelect}
        selectedIds={isMediaId(formData.image) ? [formData.image] : []}
      />
    </div>
  );
}
