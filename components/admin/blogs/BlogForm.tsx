"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  Save,
  Image as ImageIcon,
  FileText,
  Settings,
  Megaphone,
  Trash2,
  Search,
  Plus,
} from "lucide-react";
import { Blog } from "@/types/blog";
import {
  createBlogAction,
  updateBlogAction,
} from "@/app/actions/blog-actions";
import MediaSelector from "@/components/admin/ui/MediaSelector";
import styles from "./blog-form.module.css";

const RichTextEditor = dynamic(
  () => import("@/components/admin/ui/RichTextEditor"),
  { ssr: false },
);

interface BlogFormProps {
  initialData?: Blog;
}

type Tab = "basic" | "media" | "content" | "seo" | "publish";

type BlogEditorData = {
  id?: string;
  _id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  category: string;
  tags: string[];
  segment: string;
  author: string;
  status: "draft" | "published";
  publishedAt: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  customScripts: string;
};

type MediaLike = {
  _id?: string;
  id?: string;
};

const DEFAULT_DATA: BlogEditorData = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  image: "",
  category: "",
  tags: [],
  segment: "",
  author: "Admin",
  status: "draft",
  publishedAt: "",
  metaTitle: "",
  metaDescription: "",
  metaKeywords: "",
  customScripts: "",
};

const tabItems: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
  { id: "basic", label: "Basic", icon: <FileText size={16} /> },
  { id: "media", label: "Media", icon: <ImageIcon size={16} /> },
  { id: "content", label: "Content", icon: <FileText size={16} /> },
  { id: "seo", label: "SEO", icon: <Search size={16} /> },
  { id: "publish", label: "Publish", icon: <Megaphone size={16} /> },
];

export default function BlogForm({ initialData }: BlogFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("basic");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMediaSelector, setShowMediaSelector] = useState(false);

  const [formData, setFormData] = useState<BlogEditorData>({
    ...DEFAULT_DATA,
    ...(initialData
      ? {
          ...initialData,
          id: initialData.id,
          _id: initialData._id,
          tags: initialData.tags || [],
          segment: initialData.segment || "",
          image: initialData.image || "",
          metaTitle: initialData.metaTitle || "",
          metaDescription: initialData.metaDescription || "",
          metaKeywords: Array.isArray(initialData.metaKeywords)
            ? initialData.metaKeywords.join(", ")
            : (initialData.metaKeywords || ""),
          customScripts: initialData.customScripts || "",
          publishedAt: initialData.publishedAt || "",
          author: initialData.author || "Admin",
        }
      : {}),
  });

  const isEdit = Boolean(initialData);

  const BLOG_TABS: Tab[] = ["basic", "media", "content", "seo", "publish"];
  const goToNextTab = () => {
    const idx = BLOG_TABS.indexOf(activeTab);
    if (idx < BLOG_TABS.length - 1) {
      setActiveTab(BLOG_TABS[idx + 1]);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const getAuthToken = () => {
    if (typeof window === "undefined") return undefined;
    return localStorage.getItem("accessToken") || localStorage.getItem("token") || undefined;
  };

  const resolveMediaPreview = (value?: string) => {
    if (!value) return "/images/placeholder.jpg";
    if (/^[a-f\d]{24}$/i.test(value)) return `/api/media/${value}/url`;
    return value;
  };

  const handleMediaSelect = (selected: unknown) => {
    const media = selected as MediaLike | undefined;
    const mediaId = media?._id || media?.id;
    if (!mediaId) return;
    setFormData((prev) => ({ ...prev, image: mediaId }));
    setShowMediaSelector(false);
  };

  const validateForm = () => {
    if (!formData.title.trim()) return "Title is required";
    if (!formData.excerpt.trim()) return "Excerpt is required";
    if (!formData.content.trim()) return "Content is required";
    if (!formData.category.trim()) return "Category is required";
    if (!formData.image.trim()) return "Cover image is required";
    if (!/^[a-f\d]{24}$/i.test(formData.image.trim())) {
      return "Please select cover image from media manager";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      const token = getAuthToken();
      const payload: Partial<Blog> = {
        title: formData.title.trim(),
        slug: formData.slug.trim() || undefined,
        excerpt: formData.excerpt.trim(),
        content: formData.content,
        image: formData.image.trim(),
        category: formData.category.trim(),
        tags: formData.tags,
        segment: formData.segment.trim() || undefined,
        author: formData.author.trim() || "Admin",
        status: formData.status,
        publishedAt: formData.publishedAt || undefined,
        metaTitle: formData.metaTitle.trim() || undefined,
        metaDescription: formData.metaDescription.trim() || undefined,
        metaKeywords: formData.metaKeywords
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
          .join(","),
        customScripts: formData.customScripts || undefined,
      };

      const blogId = formData._id || formData.id || "";
      const result = isEdit
        ? await updateBlogAction(blogId, payload, token)
        : await createBlogAction(payload, token);

      if (result.success) {
        router.push("/admin/blogs");
        router.refresh();
      } else {
        setError(result.message || "Failed to save article");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save article");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className={styles.formContainer}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <button
              type="button"
              onClick={() => router.back()}
              className={styles.backButton}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className={styles.pageTitle}>
                {isEdit ? "Edit Blog Article" : "Create New Blog Article"}
              </h1>
              <p className={styles.pageSubtitle}>
                Multi-step editor with media manager integration
              </p>
            </div>
          </div>

          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.statusButton}
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  status: prev.status === "draft" ? "published" : "draft",
                }))
              }
            >
              {formData.status === "published" ? "Published" : "Draft"}
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className={styles.primaryButton}
            >
              <Save size={16} />
              {isSubmitting ? "Saving..." : isEdit ? "Update" : "Save"}
            </button>
          </div>
        </div>

        {error && <div className={styles.errorAlert}>{error}</div>}

        <div className={styles.tabs}>
          {tabItems.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`${styles.tab} ${activeTab === tab.id ? styles.activeTab : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className={styles.contentArea}>
          {activeTab === "basic" && (
            <div className={styles.gridTwo}>
              <div className={styles.fieldCard}>
                <label className={styles.label}>Title *</label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      title,
                      slug:
                        !prev.slug ||
                        prev.slug ===
                          prev.title
                            ?.toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/(^-|-$)/g, "")
                          ? title
                              .toLowerCase()
                              .replace(/[^a-z0-9]+/g, "-")
                              .replace(/(^-|-$)/g, "")
                          : prev.slug,
                    }));
                  }}
                  className={styles.input}
                  placeholder="Write a strong article title"
                  required
                />
              </div>

              <div className={styles.fieldCard}>
                <label className={styles.label}>Slug</label>
                <input
                  name="slug"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      slug: e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/(^-|-$)/g, ""),
                    }))
                  }
                  className={styles.input}
                  placeholder="auto-generated-from-title"
                />
              </div>

              <div className={styles.fieldCard}>
                <label className={styles.label}>Category *</label>
                <input
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="Travel Guide"
                  required
                />
              </div>

              <div className={styles.fieldCard}>
                <label className={styles.label}>Author</label>
                <input
                  name="author"
                  value={formData.author}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="e.g. Rahul Sharma"
                />
              </div>

              <div className={`${styles.fieldCard} ${styles.fullWidth}`}>
                <label className={styles.label}>Excerpt *</label>
                <textarea
                  name="excerpt"
                  value={formData.excerpt}
                  onChange={handleChange}
                  className={styles.textarea}
                  rows={4}
                  placeholder="e.g. Kedarnath Yatra preparation, budget, weather and essential tips summary."
                  required
                />
              </div>

              <div className={`${styles.fieldCard} ${styles.fullWidth}`}>
                <label className={styles.label}>Tags (comma-separated)</label>
                <input
                  value={formData.tags.join(", ")}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      tags: e.target.value
                        .split(",")
                        .map((tag) => tag.trim())
                        .filter(Boolean),
                    }))
                  }
                  className={styles.input}
                  placeholder="e.g. Kedarnath, Char Dham, Travel Tips"
                />
              </div>
              <div className={styles.nextButtonRow}>
                <button type="button" onClick={goToNextTab} className={styles.nextButton}>
                  Next: Media →
                </button>
              </div>
            </div>
          )}

          {activeTab === "media" && (
            <div className={styles.mediaTab}>
              <div className={styles.fieldCard}>
                <label className={styles.label}>Cover Image (Media ID) *</label>
                {formData.image ? (
                  <div className={styles.mediaPreviewCard}>
                    <div className={styles.mediaPreviewImageWrap}>
                      <Image
                        src={resolveMediaPreview(formData.image)}
                        alt="Cover image"
                        fill
                        className={styles.mediaPreviewImage}
                        sizes="480px"
                        unoptimized
                      />
                    </div>
                    <div className={styles.mediaMeta}>
                      <p className={styles.mediaIdText}>{formData.image}</p>
                      <div className={styles.mediaActions}>
                        <button
                          type="button"
                          className={styles.secondaryButton}
                          onClick={() => setShowMediaSelector(true)}
                        >
                          <Plus size={14} /> Change Image
                        </button>
                        <button
                          type="button"
                          className={styles.dangerButton}
                          onClick={() => setFormData((prev) => ({ ...prev, image: "" }))}
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowMediaSelector(true)}
                    className={styles.selectMediaButton}
                  >
                    <ImageIcon size={22} />
                    Select Cover from Media Manager
                  </button>
                )}
              </div>
              <div className={styles.nextButtonRow}>
                <button type="button" onClick={goToNextTab} className={styles.nextButton}>
                  Next: Content →
                </button>
              </div>
            </div>
          )}

          {activeTab === "content" && (
            <div className={styles.fieldCard}>
              <label className={styles.label}>Article Content *</label>
              <RichTextEditor
                value={formData.content}
                onChange={(value) => setFormData((prev) => ({ ...prev, content: value }))}
              />
              <div className={styles.nextButtonRow}>
                <button type="button" onClick={goToNextTab} className={styles.nextButton}>
                  Next: SEO →
                </button>
              </div>
            </div>
          )}

          {activeTab === "seo" && (
            <div className={styles.gridTwo}>
              <div className={styles.fieldCard}>
                <label className={styles.label}>Meta Title</label>
                <input
                  name="metaTitle"
                  value={formData.metaTitle}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="e.g. Kedarnath Yatra Guide 2026 | Complete Information"
                />
              </div>

              <div className={styles.fieldCard}>
                <label className={styles.label}>Meta Keywords</label>
                <input
                  name="metaKeywords"
                  value={formData.metaKeywords}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="e.g. Kedarnath Yatra, Char Dham Guide, Travel Budget"
                />
              </div>

              <div className={`${styles.fieldCard} ${styles.fullWidth}`}>
                <label className={styles.label}>Meta Description</label>
                <textarea
                  name="metaDescription"
                  value={formData.metaDescription}
                  onChange={handleChange}
                  className={styles.textarea}
                  rows={3}
                  placeholder="e.g. The right time to visit Kedarnath, route, hotels and budget information."
                />
              </div>

              <div className={`${styles.fieldCard} ${styles.fullWidth}`}>
                <label className={styles.label}>Custom Scripts</label>
                <textarea
                  name="customScripts"
                  value={formData.customScripts}
                  onChange={handleChange}
                  className={styles.textarea}
                  rows={4}
                  placeholder="e.g. Meta Pixel or GA script"
                />
              </div>
              <div className={styles.nextButtonRow}>
                <button type="button" onClick={goToNextTab} className={styles.nextButton}>
                  Next: Publish →
                </button>
              </div>
            </div>
          )}

          {activeTab === "publish" && (
            <div className={styles.gridTwo}>
              <div className={styles.fieldCard}>
                <label className={styles.label}>Status</label>
                <div className={styles.statusPills}>
                  <button
                    type="button"
                    className={`${styles.pill} ${formData.status === "draft" ? styles.pillActive : ""}`}
                    onClick={() => setFormData((prev) => ({ ...prev, status: "draft" }))}
                  >
                    Draft
                  </button>
                  <button
                    type="button"
                    className={`${styles.pill} ${formData.status === "published" ? styles.pillActive : ""}`}
                    onClick={() => setFormData((prev) => ({ ...prev, status: "published" }))}
                  >
                    Published
                  </button>
                </div>
              </div>

              <div className={styles.fieldCard}>
                <label className={styles.label}>Published At</label>
                <input
                  type="datetime-local"
                  value={
                    formData.publishedAt
                      ? new Date(formData.publishedAt).toISOString().slice(0, 16)
                      : ""
                  }
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      publishedAt: e.target.value
                        ? new Date(e.target.value).toISOString()
                        : "",
                    }))
                  }
                  className={styles.input}
                />
              </div>

              <div className={`${styles.fieldCard} ${styles.fullWidth}`}>
                <div className={styles.publishHint}>
                  <Settings size={16} />
                  <p>
                    Final save validates media-id based cover image and required content rules.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </form>

      <MediaSelector
        isOpen={showMediaSelector}
        onClose={() => setShowMediaSelector(false)}
        onSelect={handleMediaSelect}
        multiple={false}
        selectedIds={formData.image ? [formData.image] : []}
      />
    </>
  );
}
