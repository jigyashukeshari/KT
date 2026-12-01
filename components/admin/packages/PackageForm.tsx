/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Package, ItineraryDay } from "@/types/package";
import {
  createPackageAction,
  updatePackageAction,
} from "@/app/actions/package-actions";
import {
  Trash2,
  Plus,
  Upload,
  Save,
  ArrowLeft,
  Image as ImageIcon,
  MapPin,
  Calendar,
  IndianRupee,
  Download,
} from "lucide-react";
import styles from "./package-form.module.css";
import dynamic from "next/dynamic";

const RichTextEditor = dynamic(
  () => import("@/components/admin/ui/RichTextEditor"),
  { ssr: false },
);

interface PackageFormProps {
  initialData?: Partial<Package>;
}

interface AdminPackageFormData {
  title?: string;
  slug?: string;
  destination?: string;
  duration?: string;
  price?: number;
  originalPrice?: number;
  days?: number;
  nights?: number;
  image?: string; // alias for coverImage
  coverImage?: string;
  gallery?: string[];
  video?: string;
  overview?: string;
  highlights?: string[];
  inclusions?: string[];
  exclusions?: string[];
  itinerary?: ItineraryDay[];
  categories?: string[];
  tags?: string[];
  isFeatured?: boolean;
  isPopular?: boolean;
  isBestSeller?: boolean;
  status?: "draft" | "published" | "archived";
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[] | string;
  customScripts?: string;
  pdfUpload?: string; // local alias
  pdfBrochure?: string;
}

const DEFAULT_PACKAGE: Partial<AdminPackageFormData> = {
  title: "",
  duration: "",
  price: 0,
  categories: [],
  highlights: [],
  inclusions: [],
  exclusions: [],
  itinerary: [],
  status: "draft",
  image: "",
  gallery: [],
  pdfUpload: "",
};

// Simple Tab Interface
type Tab = "basic" | "media" | "content" | "itinerary" | "settings";

export default function PackageForm({ initialData }: PackageFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<Tab>("basic");

  // We initialize state with initialData merged with defaults
  const [formData, setFormData] = useState<AdminPackageFormData>({
    ...(DEFAULT_PACKAGE as AdminPackageFormData),
    ...initialData,
  });

  const [error, setError] = useState<string | null>(null);

  const resolveMediaSrc = (val?: string | null) => {
    if (!val) return "/images/placeholder.jpg";
    // If value looks like a URL, return as-is, otherwise treat as media id
    if (val.includes("/")) return val;
    return `/api/media/${val}/url`;
  };

  // Handlers
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const current = formData.categories || [];
    if (e.target.checked) {
      setFormData((prev) => ({ ...prev, categories: [...current, val] }));
    } else {
      setFormData((prev) => ({
        ...prev,
        categories: current.filter((c) => c !== val),
      }));
    }
  };

  // Array Item Handlers (Highlights, etc)
  const handleArrayItemChange = (
    field: "highlights" | "inclusions" | "exclusions",
    index: number,
    value: string,
  ) => {
    const newArray = [...(formData[field] || [])];
    newArray[index] = value;
    setFormData((prev) => ({ ...prev, [field]: newArray }));
  };

  const addArrayItem = (field: "highlights" | "inclusions" | "exclusions") => {
    setFormData((prev) => ({ ...prev, [field]: [...(prev[field] || []), ""] }));
  };

  const removeArrayItem = (
    field: "highlights" | "inclusions" | "exclusions",
    index: number,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: (prev[field] || []).filter((_, i) => i !== index),
    }));
  };

  // Itinerary Handlers
  const addItineraryDay = () => {
    const newDay: ItineraryDay = {
      day: (formData.itinerary?.length || 0) + 1,
      title: "",
      description: "",
    };
    setFormData((prev) => ({
      ...prev,
      itinerary: [...(prev.itinerary || []), newDay],
    }));
  };

  const updateItineraryDay = (
    index: number,
    field: keyof ItineraryDay,
    value: ItineraryDay[keyof ItineraryDay],
  ) => {
    const newItinerary = [...(formData.itinerary || [])];
    newItinerary[index] = { ...newItinerary[index], [field]: value };
    setFormData((prev) => ({ ...prev, itinerary: newItinerary }));
  };

  const removeItineraryDay = (index: number) => {
    const newItinerary = (formData.itinerary || [])
      .filter((_, i) => i !== index)
      .map((day, i) => ({ ...day, day: i + 1 })); // Recalculate Day Numbers
    setFormData((prev) => ({ ...prev, itinerary: newItinerary }));
  };

  // File Upload (Generic) - upload to /api/media/upload and store returned media ID
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "image" | "gallery",
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fd = new FormData();
    fd.append("file", files[0]);

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("token") || undefined
          : undefined;
      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: fd,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      const json = await res.json();
      if (!res.ok || !json?.success) {
        alert("Upload failed: " + (json?.message || json?.error || "Unknown"));
        return;
      }

      // media record returned in json.data - prefer _id
      const mediaId =
        json.data?._id || json.data?.id || json.data?._id?.toString();
      if (!mediaId) {
        alert("Upload succeeded but did not return media id");
        return;
      }

      if (field === "image") {
        setFormData((prev) => ({ ...prev, image: mediaId }));
      } else {
        setFormData((prev) => ({
          ...prev,
          gallery: [...(prev.gallery || []), mediaId],
        }));
      }
    } catch (err) {
      console.error(err);
      alert("Upload error");
    }
  };

  // Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Simple Validation
    if (!formData.title || !formData.price || !formData.duration) {
      setError("Please fill in all required fields (Title, Price, Duration)");
      return;
    }

    startTransition(async () => {
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("token") || undefined
            : undefined;

        // Normalize payload to backend model
        const payload: Partial<Package> = {
          // copy known package fields if present
          title: formData.title,
          slug: formData.slug,
          destination: formData.destination,
          duration: formData.duration,
          price: formData.price,
          originalPrice: formData.originalPrice,
          days: formData.days,
          nights: formData.nights,
          overview: formData.overview,
          highlights: formData.highlights,
          inclusions: formData.inclusions,
          exclusions: formData.exclusions,
          itinerary: formData.itinerary,
          categories: formData.categories || [],
          tags: formData.tags,
          isFeatured: formData.isFeatured,
          isPopular: formData.isPopular,
          isBestSeller: formData.isBestSeller,
          status: (formData.status as Package["status"]) || "draft",
          // backend expects coverImage (media id)
          coverImage: formData.image || formData.coverImage || "",
          // pdfBrochure expected on backend
          pdfBrochure: formData.pdfUpload || formData.pdfBrochure || undefined,
          // metaKeywords: ensure array
          metaKeywords:
            typeof formData.metaKeywords === "string"
              ? (formData.metaKeywords as string)
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
              : formData.metaKeywords || [],
        } as Partial<Package>;

        let res;
        if (initialData && initialData.slug) {
          res = await updatePackageAction(initialData.slug, payload, token);
        } else {
          res = await createPackageAction(payload, token);
        }

        if (res && (res as any).success) {
          router.push("/admin/packages");
        } else {
          const msg =
            res && typeof (res as any).message === "string"
              ? (res as any).message
              : "Failed to save package";
          setError(msg);
        }
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : String(err));
      }
    });
  };

  // Itinerary Image Upload
  const handleItineraryImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fd = new FormData();
    fd.append("file", files[0]);

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("token") || undefined
          : undefined;
      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: fd,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      const json = await res.json();
      if (!res.ok || !json?.success) {
        alert("Upload failed: " + (json?.message || json?.error || "Unknown"));
        return;
      }

      const mediaId =
        json.data?._id || json.data?.id || json.data?._id?.toString();
      if (!mediaId) {
        alert("Upload succeeded but did not return media id");
        return;
      }

      updateItineraryDay(index, "image", mediaId);
    } catch (err) {
      console.error(err);
      alert("Upload error");
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.formContainer}>
      {/* Header */}
      <div className={styles.header}>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold">
            {initialData ? "Edit Package" : "Create New Package"}
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() =>
              setFormData((prev) => ({
                ...prev,
                status: prev.status === "draft" ? "published" : "draft",
              }))
            }
          >
            {formData.status === "published" ? "Unpublish" : "Publish"}
          </button>
          <button
            type="submit"
            disabled={isPending}
            className={styles.primaryButton}
          >
            {isPending ? (
              "Saving..."
            ) : (
              <>
                <Save size={18} /> Save Package
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded mb-4">{error}</div>
      )}

      {/* Tabs */}
      <div className={styles.tabs}>
        {(["basic", "media", "content", "itinerary", "settings"] as Tab[]).map(
          (tab) => (
            <button
              key={tab}
              type="button"
              className={`${styles.tab} ${activeTab === tab ? styles.activeTab : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ),
        )}
      </div>

      {/* Content Area */}
      <div className={styles.contentArea}>
        {/* BASIC INFO */}
        {activeTab === "basic" && (
          <div className={styles.basicLayout}>
            <div className={`${styles.formGroup} ${styles.fieldCard}`}>
              <label>Package Title *</label>
              <input
                name="title"
                value={formData.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    title,
                    // Auto-generate slug if it's empty or matching the old title slug
                    slug:
                      !prev.slug ||
                      prev.slug ===
                        prev.title
                          ?.toLowerCase()
                          .replace(/ /g, "-")
                          .replace(/[^\w-]+/g, "")
                        ? title
                            .toLowerCase()
                            .replace(/ /g, "-")
                            .replace(/[^\w-]+/g, "")
                        : prev.slug,
                  }));
                }}
                required
                className={`${styles.input} ${styles.inputCompact}`}
                placeholder="e.g. Magical Bali Retreat"
              />
            </div>

            <div className={styles.basicGridTwo}>
              <div className={`${styles.formGroup} ${styles.fieldCard}`}>
                <label>Destination</label>
                <div className={styles.iconInputWrap}>
                  <MapPin size={18} className={styles.inputIcon} />
                  <input
                    name="destination"
                    value={formData.destination || ""}
                    onChange={handleChange}
                    className={`${styles.input} ${styles.inputWithIcon} ${styles.inputCompact}`}
                    placeholder="Bali, Indonesia"
                  />
                </div>
              </div>

              <div className={`${styles.formGroup} ${styles.fieldCard}`}>
                <label>Duration *</label>
                <div className={styles.iconInputWrap}>
                  <Calendar size={18} className={styles.inputIcon} />
                  <input
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    required
                    className={`${styles.input} ${styles.inputWithIcon} ${styles.inputCompact}`}
                    placeholder="5 Days / 4 Nights"
                  />
                </div>
              </div>
            </div>

            <div className={`${styles.formGroup} ${styles.fieldCard}`}>
              <label>Starting Price (₹) *</label>
              <div className={styles.iconInputWrap}>
                <IndianRupee size={18} className={styles.inputIcon} />
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  className={`${styles.input} ${styles.inputWithIcon} ${styles.inputCompact}`}
                />
              </div>
            </div>

            <div className={`${styles.formGroup} ${styles.fieldCard}`}>
              <label>Slug (URL Friendly)</label>
              <input
                name="slug"
                value={formData.slug || ""}
                onChange={(e) => {
                  // Enforce URL friendly format
                  const val = e.target.value
                    .toLowerCase()
                    .replace(/ /g, "-")
                    .replace(/[^\w-]+/g, "");
                  setFormData((prev) => ({ ...prev, slug: val }));
                }}
                className={`${styles.input} ${styles.inputCompact}`}
                placeholder="Auto-generated if empty"
              />
              <p className={styles.helperText}>Use lowercase words with hyphens, e.g. bali-honeymoon-trip</p>
            </div>

            <div className={styles.basicGridTwo}>
              <div className={`${styles.formGroup} ${styles.fieldCard}`}>
                <label>Meta Title (SEO)</label>
                <input
                  name="metaTitle"
                  value={formData.metaTitle || ""}
                  onChange={handleChange}
                  className={`${styles.input} ${styles.inputCompact}`}
                  placeholder="Title for search engines"
                />
              </div>

              <div className={`${styles.formGroup} ${styles.fieldCard}`}>
                <label>Meta Description (SEO)</label>
                <input
                  name="metaDescription"
                  value={formData.metaDescription || ""}
                  onChange={handleChange}
                  className={`${styles.input} ${styles.inputCompact}`}
                  placeholder="Description for search engines"
                />
              </div>
            </div>

            <div className={styles.basicGridTwo}>
              <div className={`${styles.formGroup} ${styles.fieldCard}`}>
                <label>Meta Keywords (SEO)</label>
                <input
                  name="metaKeywords"
                  value={formData.metaKeywords || ""}
                  onChange={handleChange}
                  className={`${styles.input} ${styles.inputCompact}`}
                  placeholder="Comma separated keywords"
                />
              </div>

              <div className={`${styles.formGroup} ${styles.fieldCard}`}>
                <label>Custom Scripts (Pixel/Analytics)</label>
                <textarea
                  name="customScripts"
                  value={formData.customScripts || ""}
                  onChange={handleChange}
                  className={styles.textarea}
                  placeholder="<script>...</script>"
                  rows={3}
                />
              </div>
            </div>
          </div>
        )}

        {/* MEDIA */}
        {activeTab === "media" && (
          <div className="space-y-6">
            <div className={styles.formGroup}>
              <label>Main Banner Image</label>
              <div className="flex items-center gap-4">
                {formData.image && (
                  <div className="w-32 h-20 relative rounded overflow-hidden border">
                    <Image
                      src={resolveMediaSrc(formData.image)}
                      alt="Banner"
                      fill
                      sizes="128px"
                      className="object-cover"
                    />
                  </div>
                )}
                <label className={styles.uploadButton}>
                  <Upload size={18} /> Upload Image
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, "image")}
                  />
                </label>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Gallery Images</label>
              <div className="grid grid-cols-4 gap-4 mb-4">
                {formData.gallery?.map((img, idx) => (
                  <div key={idx} className="relative group">
                    <div className="w-full h-24 relative rounded overflow-hidden border">
                      <Image
                        src={resolveMediaSrc(img)}
                        alt={`Gallery ${idx + 1}`}
                        fill
                        className="object-cover"
                        sizes="200px"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          gallery: prev.gallery?.filter((_, i) => i !== idx),
                        }))
                      }
                      className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
              <label className={styles.uploadButton}>
                <ImageIcon size={18} /> Add Photos
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "gallery")}
                />
              </label>
            </div>
          </div>
        )}

        {/* CONTENT */}
        {activeTab === "content" && (
          <div className="space-y-6">
            <div className={styles.formGroup}>
              <label>Overview</label>
              <RichTextEditor
                value={formData.overview || ""}
                onChange={(val) =>
                  setFormData((prev) => ({ ...prev, overview: val }))
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div>
                <label className="font-semibold mb-2 block">Highlights</label>
                {formData.highlights?.map((item, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input
                      value={item}
                      onChange={(e) =>
                        handleArrayItemChange("highlights", idx, e.target.value)
                      }
                      className={styles.input}
                      placeholder="e.g. Visit Taj Mahal"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem("highlights", idx)}
                      className="text-red-400 hover:text-red-600"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem("highlights")}
                  className="text-blue-600 text-sm flex items-center gap-1"
                >
                  <Plus size={16} /> Add Highlight
                </button>
              </div>

              <div>
                <label className="font-semibold mb-2 block">Inclusions</label>
                {formData.inclusions?.map((item, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input
                      value={item}
                      onChange={(e) =>
                        handleArrayItemChange("inclusions", idx, e.target.value)
                      }
                      className={styles.input}
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem("inclusions", idx)}
                      className="text-red-400 hover:text-red-600"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem("inclusions")}
                  className="text-blue-600 text-sm flex items-center gap-1"
                >
                  <Plus size={16} /> Add Inclusion
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ITINERARY */}
        {activeTab === "itinerary" && (
          <div className="space-y-6">
            {formData.itinerary?.map((day, idx) => (
              <div
                key={idx}
                className="border rounded-lg p-4 bg-gray-50 relative"
              >
                <div className="absolute top-4 right-4 flex gap-2">
                  <label className="text-blue-500 hover:text-blue-700 cursor-pointer p-1">
                    <ImageIcon size={18} />
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={(e) => handleItineraryImageUpload(e, idx)}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => removeItineraryDay(idx)}
                    className="text-red-400 hover:text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <h3 className="font-bold text-gray-700 mb-3">Day {day.day}</h3>
                {day.image && (
                  <div className="w-full h-32 relative rounded mb-3 overflow-hidden">
                    <Image
                      src={resolveMediaSrc(day.image)}
                      alt={`Day ${day.day}`}
                      fill
                      className="object-cover"
                      sizes="800px"
                    />
                  </div>
                )}
                <div className={styles.formGroup}>
                  <input
                    value={day.title}
                    onChange={(e) =>
                      updateItineraryDay(idx, "title", e.target.value)
                    }
                    className={styles.input}
                    placeholder="Day Title (e.g. Arrival in Tokyo)"
                  />
                </div>
                <div className={styles.formGroup}>
                  <textarea
                    value={day.description}
                    onChange={(e) =>
                      updateItineraryDay(idx, "description", e.target.value)
                    }
                    className={styles.textarea}
                    placeholder="Detailed description for the day..."
                    rows={3}
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addItineraryDay}
              className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-blue-500 hover:text-blue-500 transition flex items-center justify-center gap-2"
            >
              <Plus size={20} /> Add Day
            </button>
          </div>
        )}

        {/* SETTINGS */}
        {activeTab === "settings" && (
          <div className={styles.settingsContainer}>
            {/* Categories Section */}
            <div className={styles.section}>
              <div className={styles.sectionTitle}>
                <div className={`${styles.marker} ${styles.markerBlue}`}></div>
                Categories & Visibility
              </div>

              <div className={styles.chipContainer}>
                {Array.from(
                  new Set([
                    "International",
                    "Weekend",
                    "Special",
                    "Honeymoon",
                    "Religious",
                    "Adventure",
                    ...(formData.categories || []),
                  ]),
                ).map((cat) => {
                  const isSelected = formData.categories?.includes(cat);
                  return (
                    <label
                      key={cat}
                      className={`${styles.chip} ${isSelected ? styles.chipSelected : ""}`}
                    >
                      <input
                        type="checkbox"
                        value={cat}
                        checked={isSelected}
                        onChange={handleCategoryChange}
                        hidden
                      />
                      {cat}
                    </label>
                  );
                })}
              </div>

              {/* Custom Category Input */}
              <div className={styles.addCategoryInput}>
                <input
                  type="text"
                  placeholder="Add new category..."
                  className={styles.addInput}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const val = e.currentTarget.value.trim();
                      if (val && !formData.categories?.includes(val)) {
                        setFormData((prev) => ({
                          ...prev,
                          categories: [...(prev.categories || []), val],
                        }));
                        e.currentTarget.value = "";
                      }
                    }
                  }}
                />
                <button
                  type="button"
                  className={styles.addButton}
                  onClick={(e) => {
                    const input = e.currentTarget
                      .previousElementSibling as HTMLInputElement;
                    const val = input.value.trim();
                    if (val && !formData.categories?.includes(val)) {
                      setFormData((prev) => ({
                        ...prev,
                        categories: [...(prev.categories || []), val],
                      }));
                      input.value = "";
                    }
                  }}
                >
                  Add
                </button>
              </div>
            </div>

            {/* Brochure PDF Section */}
            <div className={styles.section}>
              <div className={styles.sectionTitle}>
                <div
                  className={`${styles.marker} ${styles.markerPurple}`}
                ></div>
                Brochure PDF
              </div>

              {formData.pdfUpload ? (
                <div className={styles.filePreview}>
                  <div className={styles.fileInfo}>
                    <div className={styles.fileIcon}>
                      <Download size={24} />
                    </div>
                    <div>
                      <p
                        style={{
                          fontWeight: 500,
                          color: "#111827",
                          marginBottom: "0.25rem",
                        }}
                      >
                        {formData.pdfUpload.split("/").pop()}
                      </p>
                      <p style={{ fontSize: "0.75rem", color: "#a855f7" }}>
                        Ready for download
                      </p>
                    </div>
                  </div>
                  <div className={styles.actions}>
                    <a
                      href={formData.pdfUpload}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.actionBtn}
                      title="View"
                    >
                      <Upload
                        size={18}
                        style={{ transform: "rotate(180deg)" }}
                      />
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, pdfUpload: "" }))
                      }
                      className={`${styles.actionBtn} ${styles.deleteBtn}`}
                      title="Remove"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ) : (
                <label className={styles.brochureUpload}>
                  <div className={styles.brochureIconWrapper}>
                    <Upload size={24} />
                  </div>
                  <span
                    style={{
                      fontWeight: 500,
                      color: "#374151",
                      marginBottom: "0.25rem",
                    }}
                  >
                    Click to upload brochure
                  </span>
                  <span style={{ fontSize: "0.75rem", color: "#9ca3af" }}>
                    PDF format only (Max 5MB)
                  </span>
                  <input
                    type="file"
                    hidden
                    accept="application/pdf"
                    onChange={async (e) => {
                      const files = e.target.files;
                      if (!files || files.length === 0) return;

                      // Validate file type
                      if (files[0].type !== "application/pdf") {
                        alert("Please upload a valid PDF file.");
                        return;
                      }

                      // Validate file size (e.g. 5MB)
                      if (files[0].size > 5 * 1024 * 1024) {
                        alert("File size exceeds 5MB limit.");
                        return;
                      }

                      const fd = new FormData();
                      fd.append("file", files[0]);
                      try {
                        const token =
                          typeof window !== "undefined"
                            ? localStorage.getItem("token") || undefined
                            : undefined;
                        const res = await fetch("/api/media/upload", {
                          method: "POST",
                          body: fd,
                          headers: token
                            ? { Authorization: `Bearer ${token}` }
                            : undefined,
                        });
                        const json = await res.json();
                        if (!res.ok || !json?.success) {
                          alert(
                            "Upload failed: " +
                              (json?.message || json?.error || "Unknown"),
                          );
                          return;
                        }
                        const mediaId =
                          json.data?._id ||
                          json.data?.id ||
                          json.data?._id?.toString();
                        if (!mediaId) {
                          alert("Upload succeeded but did not return media id");
                          return;
                        }
                        setFormData((prev) => ({
                          ...prev,
                          pdfUpload: mediaId,
                        }));
                      } catch (err) {
                        console.error(err);
                        alert("Upload error");
                      }
                    }}
                  />
                </label>
              )}
            </div>

            {/* Status Section */}
            <div className={styles.section}>
              <div className={styles.sectionTitle}>
                <div className={`${styles.marker} ${styles.markerGreen}`}></div>
                Publication Status
              </div>

              <div className={styles.statusToggleContainer}>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, status: "draft" }))
                  }
                  className={`${styles.statusOption} ${formData.status === "draft" ? styles.statusActive : ""}`}
                >
                  Draft (Hidden)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, status: "published" }))
                  }
                  className={`${styles.statusOption} ${formData.status === "published" ? `${styles.statusActive} ${styles.statusPublished}` : ""}`}
                >
                  Published (Visible)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
