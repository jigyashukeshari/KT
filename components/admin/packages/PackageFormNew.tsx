"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Plus, Save, ArrowLeft,Image as ImageIcon, MapPin, Calendar, IndianRupee, Download,  Upload } from "lucide-react";
import styles from "@/components/admin/packages/PackageFormNew.module.css";
import dynamic from "next/dynamic";
import MediaSelector from "@/components/admin/ui/MediaSelector";
import Image from "next/image";

const RichTextEditor = dynamic(
  () => import("@/components/admin/ui/RichTextEditor"),
  { ssr: false },
);

interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  activities?: string[];
  meals?: string[];
  accommodation?: string;
  image?: string; // Media ID reference
}

const PREDEFINED_CATEGORIES = [
  "International",
  "Domestic",
  "Weekend",
  "Honeymoon",
  "Religious",
  "Adventure",
];

interface PackageFormData {
  title: string;
  slug?: string;
  destination: string;
  price: number;
  originalPrice?: number;
  currency: string;
  duration: string;
  days: number;
  nights: number;
  coverImage: string;
  gallery?: string[];
  video?: string;
  overview: string;
  highlights?: string[];
  inclusions?: string[];
  exclusions?: string[];
  itinerary?: ItineraryDay[];
  categories?: string[];
  tags?: string[];
  isFeatured?: boolean;
  isPopular?: boolean;
  isBestSeller?: boolean;
  status: "draft" | "published" | "archived";
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[] | string;
  pdfBrochure?: string;
}

interface MediaItem {
  _id: string;
  secureUrl: string;
  type: string;
}

interface PackageFormProps {
  initialData?: Partial<PackageFormData>;
  isEdit?: boolean;
}

type Tab = "basic" | "media" | "content" | "itinerary" | "settings";

export default function PackageFormNew({
  initialData,
  isEdit,
}: PackageFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("basic");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMediaSelector, setShowMediaSelector] = useState(false);
  const [mediaSelectionType, setMediaSelectionType] = useState<
    "cover" | "gallery" | "pdf" | "itineraryDay"
  >("cover");
  const [itineraryMediaIndex, setItineraryMediaIndex] = useState<number | null>(null);
  // Custom category
  const [customCategoryChecked, setCustomCategoryChecked] = useState<boolean>(
    () => (initialData?.categories || []).some((c) => !PREDEFINED_CATEGORIES.includes(c))
  );
  const [customCategoryValue, setCustomCategoryValue] = useState<string>(
    () => (initialData?.categories || []).find((c) => !PREDEFINED_CATEGORIES.includes(c)) || ""
  );

  // Helper to extract media ID from media object or string
  const extractMediaId = (media: unknown): string => {
    if (!media) return "";
    if (typeof media === "string") return media;
    if (typeof media === "object" && media !== null) {
      const mediaObj = media as { _id?: string; id?: string };
      return mediaObj._id || mediaObj.id || "";
    }
    return "";
  };

  // Helper to extract array of media IDs
  const extractMediaIds = (mediaArray: unknown): string[] => {
    if (!Array.isArray(mediaArray)) return [];
    return mediaArray.map(extractMediaId).filter(Boolean);
  };

  const [formData, setFormData] = useState<PackageFormData>({
    title: initialData?.title || "",
    slug: initialData?.slug || "",
    destination: initialData?.destination || "",
    price: initialData?.price || 0,
    originalPrice: initialData?.originalPrice || 0,
    currency: initialData?.currency || "INR",
    duration: initialData?.duration || "",
    days: initialData?.days || 0,
    nights: initialData?.nights || 0,
    coverImage: extractMediaId(initialData?.coverImage),
    gallery: extractMediaIds(initialData?.gallery),
    video: initialData?.video || "",
    overview: initialData?.overview || "",
    highlights: initialData?.highlights || [""],
    inclusions: initialData?.inclusions || [""],
    exclusions: initialData?.exclusions || [""],
    itinerary: (initialData?.itinerary || []).map((day) => ({
      ...day,
      image: extractMediaId((day as { image?: unknown }).image),
    })),
    categories: initialData?.categories || [],
    tags: initialData?.tags || [],
    isFeatured: initialData?.isFeatured || false,
    isPopular: initialData?.isPopular || false,
    isBestSeller: initialData?.isBestSeller || false,
    status: initialData?.status || "draft",
    metaTitle: initialData?.metaTitle || "",
    metaDescription: initialData?.metaDescription || "",
    metaKeywords: initialData?.metaKeywords || [],
    pdfBrochure: extractMediaId(initialData?.pdfBrochure),
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, type } = e.target;
    const inputElement = e.target as HTMLInputElement;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "number"
          ? parseFloat(value) || 0
          : type === "checkbox"
            ? inputElement.checked
            : value,
    }));
  };

  const handleArrayItemChange = (
    field: keyof PackageFormData,
    index: number,
    value: string,
  ) => {
    const newArray = [...((formData[field] as string[]) || [])];
    newArray[index] = value;
    setFormData((prev) => ({ ...prev, [field]: newArray }));
  };

  const addArrayItem = (field: keyof PackageFormData) => {
    setFormData((prev) => ({
      ...prev,
      [field]: [...((prev[field] as string[]) || []), ""],
    }));
  };

  const removeArrayItem = (field: keyof PackageFormData, index: number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: ((prev[field] as string[]) || []).filter((_, i) => i !== index),
    }));
  };

  const addItineraryDay = () => {
    const newDay: ItineraryDay = {
      day: (formData.itinerary?.length || 0) + 1,
      title: "",
      description: "",
      activities: [],
      meals: [],
      accommodation: "",
    };
    setFormData((prev) => ({
      ...prev,
      itinerary: [...(prev.itinerary || []), newDay],
    }));
  };

  const updateItineraryDay = <K extends keyof ItineraryDay>(
    index: number,
    field: K,
    value: ItineraryDay[K],
  ) => {
    const newItinerary = [...(formData.itinerary || [])];
    newItinerary[index] = { ...newItinerary[index], [field]: value };
    setFormData((prev) => ({ ...prev, itinerary: newItinerary }));
  };

  const removeItineraryDay = (index: number) => {
    const newItinerary = (formData.itinerary || [])
      .filter((_, i) => i !== index)
      .map((day, i) => ({ ...day, day: i + 1 }));
    setFormData((prev) => ({ ...prev, itinerary: newItinerary }));
  };

  // Helper to resolve media src for preview
  const resolveMediaPreview = (mediaIdOrUrl: string): string => {
    if (!mediaIdOrUrl) return "";
    // If it's already a full URL, return it
    if (mediaIdOrUrl.startsWith("http://") || mediaIdOrUrl.startsWith("https://")) {
      return mediaIdOrUrl;
    }
    // If it starts with /api, it's already formatted
    if (mediaIdOrUrl.startsWith("/api")) {
      return mediaIdOrUrl;
    }
    // Otherwise treat as media ID
    return `/api/media/${mediaIdOrUrl}/url`;
  };

  const handleMediaSelect = (media: unknown) => {
    if (mediaSelectionType === "cover") {
      setFormData((prev) => ({
        ...prev,
        coverImage: (media as MediaItem)._id,
      }));
    } else if (mediaSelectionType === "gallery") {
      if (Array.isArray(media)) {
        setFormData((prev) => ({
          ...prev,
          gallery: [
            ...(prev.gallery || []),
            ...media.map((m: MediaItem) => m._id),
          ],
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          gallery: [...(prev.gallery || []), (media as MediaItem)._id],
        }));
      }
    } else if (mediaSelectionType === "pdf") {
      setFormData((prev) => ({
        ...prev,
        pdfBrochure: (media as MediaItem)._id,
      }));
    } else if (mediaSelectionType === "itineraryDay" && itineraryMediaIndex !== null) {
      updateItineraryDay(itineraryMediaIndex, "image", (media as MediaItem)._id);
    }
  };

  const openMediaSelector = (type: "cover" | "gallery" | "pdf") => {
    setMediaSelectionType(type);
    setShowMediaSelector(true);
  };

  const openItineraryMediaSelector = (index: number) => {
    setItineraryMediaIndex(index);
    setMediaSelectionType("itineraryDay");
    setShowMediaSelector(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      // Get token from localStorage
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("accessToken")
          : null;

      if (!token) {
        throw new Error("Authentication required. Please login again.");
      }

      // Validation
      if (
        !formData.title ||
        !formData.destination ||
        !formData.price ||
        !formData.duration ||
        !formData.days ||
        !formData.nights ||
        !formData.coverImage ||
        !formData.overview
      ) {
        throw new Error("Please fill in all required fields");
      }

      // Clean up data - remove empty strings from arrays
      const cleanedData = {
        ...formData,
        highlights: formData.highlights?.filter((h) => h.trim()) || [],
        inclusions: formData.inclusions?.filter((i) => i.trim()) || [],
        exclusions: formData.exclusions?.filter((e) => e.trim()) || [],
        tags: formData.tags?.filter((t) => t.trim()) || [],
        metaKeywords:
          typeof formData.metaKeywords === "string"
            ? (formData.metaKeywords as string)
                .split(",")
                .map((k) => k.trim())
                .filter(Boolean)
            : formData.metaKeywords || [],
      };

      // Direct API call (same pattern as hotel/blog forms - avoids server action HTTP round-trip issues on Vercel)
      const url =
        isEdit && initialData?.slug
          ? `/api/packages/${initialData.slug}`
          : "/api/packages";
      const method = isEdit ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(cleanedData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || data.message || "Failed to save package");
      }

      router.push("/admin/packages");
      router.refresh();
    } catch (err: Error | unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const TABS: Tab[] = ["basic", "media", "content", "itinerary", "settings"];
  const currentTabIndex = TABS.indexOf(activeTab);
  const goToNextTab = () => {
    if (currentTabIndex < TABS.length - 1) {
      setActiveTab(TABS[currentTabIndex + 1]);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className={styles.formContainer}>
        <div className={styles.header}>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => router.back()}
              className={styles.backButton}
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className={styles.pageTitle}>
              {isEdit ? "Edit Package" : "Create New Package"}
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className={styles.primaryButton}
            >
              {isSubmitting ? (
                "Saving..."
              ) : (
                <>
                  <Save size={18} />
                  {isEdit ? "Update Package" : "Save Package"}
                </>
              )}
            </button>
          </div>
        </div>

        {error && <div className={styles.errorAlert}>{error}</div>}

        <div className={styles.tabs}>
          {(
            ["basic", "media", "content", "itinerary", "settings"] as Tab[]
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              className={`${styles.tab} ${activeTab === tab ? styles.activeTab : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className={styles.contentArea}>
          {activeTab === "basic" && (
            <div className={styles.tabContent}>
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Package Title <span className={styles.required}>*</span>
                </label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      title,
                      slug: isEdit
                        ? prev.slug
                        : title
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/(^-|-$)/g, ""),
                    }));
                  }}
                  required
                  className={styles.input}
                  placeholder="e.g. Chardham Yatra Special"
                />
              </div>

              <div className={styles.grid2}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Destination <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.inputIcon}>
                    <MapPin size={18} />
                    <input
                      name="destination"
                      value={formData.destination}
                      onChange={handleChange}
                      required
                      className={styles.input}
                      placeholder="e.g. Rishikesh, Uttarakhand"
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Duration <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.inputIcon}>
                    <Calendar size={18} />
                    <input
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      required
                      className={styles.input}
                      placeholder="e.g. 6 Days / 5 Nights"
                    />
                  </div>
                </div>
              </div>

              <div className={styles.grid3}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Days <span className={styles.required}>*</span>
                  </label>
                  <input
                    type="number"
                    name="days"
                    value={formData.days}
                    onChange={handleChange}
                    required
                    min="1"
                    className={styles.input}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Nights <span className={styles.required}>*</span>
                  </label>
                  <input
                    type="number"
                    name="nights"
                    value={formData.nights}
                    onChange={handleChange}
                    required
                    min="0"
                    className={styles.input}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Currency</label>
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className={styles.input}
                  >
                    <option value="INR">INR</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
              </div>

              <div className={styles.grid2}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Price <span className={styles.required}>*</span>
                  </label>
                  <div className={styles.inputIcon}>
                    <IndianRupee size={18} />
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      required
                      min="0"
                      className={styles.input}
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Original Price (for discount display)
                  </label>
                  <div className={styles.inputIcon}>
                    <IndianRupee size={18} />
                    <input
                      type="number"
                      name="originalPrice"
                      value={formData.originalPrice}
                      onChange={handleChange}
                      min="0"
                      className={styles.input}
                    />
                  </div>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Slug (URL-friendly)</label>
                <input
                  name="slug"
                  value={formData.slug}
                  onChange={(e) => {
                    const slug = e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/(^-|-$)/g, "");
                    setFormData((prev) => ({ ...prev, slug }));
                  }}
                  className={styles.input}
                  placeholder="e.g. chardham-yatra-special"
                />
                <p className={styles.hint}>
                  Leave empty to auto-generate from title
                </p>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Video URL (YouTube/Vimeo)
                </label>
                <input
                  name="video"
                  value={formData.video}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="e.g. https://www.youtube.com/watch?v=abc123"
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
            <div className={styles.tabContent}>
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Cover Image <span className={styles.required}>*</span>
                </label>
                {formData.coverImage ? (
                  <div className={styles.mediaPreview}>
                    <div className={styles.mediaCard}>
                      <div className={styles.mediaThumb}>
                        <Image
                          src={resolveMediaPreview(formData.coverImage)}
                          alt="Cover Image"
                          fill
                          className="object-cover"
                          sizes="300px"
                          unoptimized
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, coverImage: "" }))
                        }
                        className={styles.removeButton}
                        title="Remove cover image"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openMediaSelector("cover")}
                    className={styles.selectMediaButton}
                  >
                    <ImageIcon size={24} />
                    <span>Select Cover Image</span>
                  </button>
                )}
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Gallery Images</label>
                <div className={styles.gallery}>
                  {formData.gallery?.map((mediaId, idx) => (
                    <div key={idx} className={styles.mediaCard}>
                      <div className={styles.mediaThumb}>
                        <Image
                          src={resolveMediaPreview(mediaId)}
                          alt={`Gallery ${idx + 1}`}
                          fill
                          className="object-cover"
                          sizes="150px"
                          unoptimized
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
                        className={styles.removeButton}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => openMediaSelector("gallery")}
                    className={styles.addMediaButton}
                  >
                    <Plus size={24} />
                    <span>Add Images</span>
                  </button>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>PDF Brochure</label>
                {formData.pdfBrochure ? (
                  <div className={styles.pdfPreview}>
                    <Download size={24} />
                    <span>PDF Brochure Attached</span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, pdfBrochure: "" }))
                      }
                      className={styles.removeButton}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openMediaSelector("pdf")}
                    className={styles.selectMediaButton}
                  >
                    <Upload size={24} />
                    <span>Select PDF Brochure</span>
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
            <div className={styles.tabContent}>
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Overview <span className={styles.required}>*</span>
                </label>
                <RichTextEditor
                  value={formData.overview}
                  onChange={(val) =>
                    setFormData((prev) => ({ ...prev, overview: val }))
                  }
                />
              </div>

              <div className={styles.grid2}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Highlights</label>
                  {formData.highlights?.map((item, idx) => (
                    <div key={idx} className={styles.arrayItem}>
                      <input
                        value={item}
                        onChange={(e) =>
                          handleArrayItemChange(
                            "highlights",
                            idx,
                            e.target.value,
                          )
                        }
                        className={styles.input}
                        placeholder="e.g. Visit to Rishikesh, Yoga session by the Ganges"
                      />
                      <button
                        type="button"
                        onClick={() => removeArrayItem("highlights", idx)}
                        className={styles.deleteArrayButton}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem("highlights")}
                    className={styles.addButton}
                  >
                    <Plus size={16} />
                    Add Highlight
                  </button>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Inclusions</label>
                  {formData.inclusions?.map((item, idx) => (
                    <div key={idx} className={styles.arrayItem}>
                      <input
                        value={item}
                        onChange={(e) =>
                          handleArrayItemChange(
                            "inclusions",
                            idx,
                            e.target.value,
                          )
                        }
                        className={styles.input}
                        placeholder="e.g. Hotel Accommodation"
                      />
                      <button
                        type="button"
                        onClick={() => removeArrayItem("inclusions", idx)}
                        className={styles.deleteArrayButton}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem("inclusions")}
                    className={styles.addButton}
                  >
                    <Plus size={16} />
                    Add Inclusion
                  </button>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Exclusions</label>
                {formData.exclusions?.map((item, idx) => (
                  <div key={idx} className={styles.arrayItem}>
                    <input
                      value={item}
                      onChange={(e) =>
                        handleArrayItemChange("exclusions", idx, e.target.value)
                      }
                      className={styles.input}
                      placeholder="e.g. Flight Ticket / Personal Expenses"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem("exclusions", idx)}
                      className={styles.deleteArrayButton}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem("exclusions")}
                  className={styles.addButton}
                >
                  <Plus size={16} />
                  Add Exclusion
                </button>
              </div>
              <div className={styles.nextButtonRow}>
                <button type="button" onClick={goToNextTab} className={styles.nextButton}>
                  Next: Itinerary →
                </button>
              </div>
            </div>
          )}

          {activeTab === "itinerary" && (
            <div className={styles.tabContent}>
              <div className={styles.itineraryList}>
                {formData.itinerary?.map((day, idx) => (
                  <div key={idx} className={styles.itineraryCard}>
                    <div className={styles.itineraryHeader}>
                      <h3>Day {day.day}</h3>
                      <button
                        type="button"
                        onClick={() => removeItineraryDay(idx)}
                        className={styles.deleteButton}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label}>Title</label>
                      <input
                        value={day.title}
                        onChange={(e) =>
                          updateItineraryDay(idx, "title", e.target.value)
                        }
                        className={styles.input}
                        placeholder="e.g. Arrival in Haridwar and Hotel Check-in"
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label}>Description</label>
                      <RichTextEditor
                        value={day.description}
                        onChange={(val) =>
                          updateItineraryDay(idx, "description", val)
                        }
                      />
                    </div>

                    {/* ── Day image (from Media library) ── */}
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Day Image (optional)</label>
                      {day.image ? (
                        <div className={styles.mediaPreview}>
                          <div className={styles.smallMediaCard}>
                            <div className={styles.mediaThumb}>
                              <Image
                                src={resolveMediaPreview(day.image)}
                                alt={`Day ${day.day} image`}
                                fill
                                className="object-cover"
                                sizes="180px"
                                unoptimized
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => updateItineraryDay(idx, "image", "")}
                              className={styles.removeButton}
                              title="Remove image"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openItineraryMediaSelector(idx)}
                          className={styles.selectMediaButton}
                          style={{ padding: "1rem", minHeight: "auto" }}
                        >
                          <ImageIcon size={20} />
                          <span>Select Day Image</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addItineraryDay}
                className={styles.addDayButton}
              >
                <Plus size={20} />
                Add Day
              </button>
              <div className={styles.nextButtonRow}>
                <button type="button" onClick={goToNextTab} className={styles.nextButton}>
                  Next: Settings →
                </button>
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <div className={styles.tabContent}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Categories</label>
                <div className={styles.chipContainer}>
                  {[
                    "International",
                    "Domestic",
                    "Weekend",
                    "Honeymoon",
                    "Religious",
                    "Adventure",
                  ].map((cat) => {
                    const isSelected = formData.categories?.includes(cat);
                    return (
                      <label
                        key={cat}
                        className={`${styles.chip} ${isSelected ? styles.chipSelected : ""}`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected || false}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData((prev) => ({
                                ...prev,
                                categories: [...(prev.categories || []), cat],
                              }));
                            } else {
                              setFormData((prev) => ({
                                ...prev,
                                categories: prev.categories?.filter(
                                  (c) => c !== cat,
                                ),
                              }));
                            }
                          }}
                          className={styles.hiddenCheckbox}
                        />
                        {cat}
                      </label>
                    );
                  })}
                  {/* Custom category chip */}
                  <label
                    className={`${styles.chip} ${customCategoryChecked ? styles.chipSelected : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={customCategoryChecked}
                      onChange={(e) => {
                        setCustomCategoryChecked(e.target.checked);
                        if (!e.target.checked) {
                          setCustomCategoryValue("");
                          setFormData((prev) => ({
                            ...prev,
                            categories: prev.categories?.filter((c) =>
                              PREDEFINED_CATEGORIES.includes(c)
                            ),
                          }));
                        }
                      }}
                      className={styles.hiddenCheckbox}
                    />
                    Custom
                  </label>
                </div>

                {customCategoryChecked && (
                  <div className={styles.customCategoryWrapper}>
                    <input
                      type="text"
                      value={customCategoryValue}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomCategoryValue(val);
                        setFormData((prev) => ({
                          ...prev,
                          categories: [
                            ...(prev.categories?.filter((c) =>
                              PREDEFINED_CATEGORIES.includes(c)
                            ) || []),
                            ...(val.trim() ? [val.trim()] : []),
                          ],
                        }));
                      }}
                      className={styles.input}
                      placeholder="e.g. Pilgrimage, Family Trip, Hill Station"
                    />
                    <p className={styles.hint}>
                      This custom category will be saved with the package.
                    </p>
                  </div>
                )}
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Tags (comma-separated)</label>
                <input
                  name="tags"
                  value={formData.tags?.join(", ") || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      tags: e.target.value
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean),
                    }))
                  }
                  className={styles.input}
                  placeholder="e.g. Chardham, Spiritual Journey, Uttarakhand"
                />
              </div>

              <div className={styles.grid3}>
                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        isFeatured: e.target.checked,
                      }))
                    }
                  />
                  <span>Featured Package</span>
                </label>

                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={formData.isPopular}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        isPopular: e.target.checked,
                      }))
                    }
                  />
                  <span>Popular Package</span>
                </label>

                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={formData.isBestSeller}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        isBestSeller: e.target.checked,
                      }))
                    }
                  />
                  <span>Best Seller</span>
                </label>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Status</label>
                <div className={styles.statusButtons}>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, status: "draft" }))
                    }
                    className={`${styles.statusButton} ${formData.status === "draft" ? styles.statusActive : ""}`}
                  >
                    Draft
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, status: "published" }))
                    }
                    className={`${styles.statusButton} ${formData.status === "published" ? styles.statusActive : ""}`}
                  >
                    Published
                  </button>
                </div>
              </div>

              <div className={styles.divider} />

              <div className={styles.formGroup}>
                <label className={styles.label}>Meta Title (SEO)</label>
                <input
                  name="metaTitle"
                  value={formData.metaTitle}
                  onChange={handleChange}
                  className={styles.input}
                  placeholder="e.g. Chardham Yatra Package 2026 | Best Price"
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Meta Description (SEO)</label>
                <textarea
                  name="metaDescription"
                  value={formData.metaDescription}
                  onChange={handleChange}
                  className={styles.textarea}
                  rows={3}
                  placeholder="e.g. 6 Days 5 Nights Chardham Package with Hotel, Food and Local Sightseeing."
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Meta Keywords (comma-separated)
                </label>
                <input
                  name="metaKeywords"
                  value={
                    Array.isArray(formData.metaKeywords)
                      ? formData.metaKeywords.join(", ")
                      : formData.metaKeywords
                  }
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      metaKeywords: e.target.value
                        .split(",")
                        .map((k) => k.trim())
                        .filter(Boolean),
                    }))
                  }
                  className={styles.input}
                  placeholder="e.g. chardham package, kedarnath yatra, badrinath tour"
                />
              </div>
            </div>
          )}
        </div>
      </form>

      <MediaSelector
        isOpen={showMediaSelector}
        onClose={() => setShowMediaSelector(false)}
        onSelect={handleMediaSelect}
        fileType={mediaSelectionType === "pdf" ? "document" : undefined}
        multiple={mediaSelectionType === "gallery"}
      />
    </>
  );
}
