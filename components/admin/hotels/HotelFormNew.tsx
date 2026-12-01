"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Upload,
  X,
  Trash2,
  Plus,
  Save,
  ArrowLeft,
  Building,
  MapPin,
  Phone,
  IndianRupee,
  Star,
  Globe,
  Eye,
  EyeOff,
} from "lucide-react";
import styles from "./hotel-form.module.css";
import { Hotel } from "@/types/hotel";
import dynamic from "next/dynamic";
import MediaSelector from "@/components/admin/ui/MediaSelector";

const RichTextEditor = dynamic(
  () => import("@/components/admin/ui/RichTextEditor"),
  { ssr: false },
);

interface HotelFormProps {
  initialData?: Hotel;
  isEditing?: boolean;
}

interface HotelFormData extends Partial<Hotel> {
  image?: string;
  gallery?: string[];
}

interface MediaItem {
  _id?: string;
  id?: string;
}

const DEFAULT_HOTEL: HotelFormData = {
  name: "",
  location: "",
  price: 0,
  crossPrice: 0,
  description: "",
  image: "",
  gallery: [],
  contactNumber: "",
  rating: 0,
  amenities: [],
  roomTypes: [],
  coordinates: { lat: 0, lng: 0, latDirection: "N", lngDirection: "E" },
  bookingUrl: "",
  directionUrl: "",
  status: "active",
  isFeatured: false,
  metaTitle: "",
  metaDescription: "",
  metaKeywords: [],
  customScripts: "",
};

type Tab = "basic" | "media" | "details" | "location" | "settings";

export default function HotelForm({
  initialData,
  isEditing = false,
}: HotelFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<Tab>("basic");
  const normalizeCoordinates = (coords?: Hotel["coordinates"]) => {
    if (!coords) return DEFAULT_HOTEL.coordinates;

    const rawLat = Number(coords.lat || 0);
    const rawLng = Number(coords.lng || 0);

    return {
      lat: Math.abs(rawLat),
      lng: Math.abs(rawLng),
      latDirection: coords.latDirection || (rawLat < 0 ? "S" : "N"),
      lngDirection: coords.lngDirection || (rawLng < 0 ? "W" : "E"),
    };
  };

  const [formData, setFormData] = useState<HotelFormData>({
    ...DEFAULT_HOTEL,
    ...initialData,
    coordinates: normalizeCoordinates(initialData?.coordinates),
  });
  const [error, setError] = useState<string | null>(null);
  const [showMediaSelector, setShowMediaSelector] = useState(false);
  const [mediaSelectionType, setMediaSelectionType] = useState<
    "main" | "gallery"
  >("main");

  const isMediaId = (value?: string | null) =>
    !!value && /^[a-f\d]{24}$/i.test(value);

  // Helper to resolve media src
  const resolveMediaSrc = (val?: string | null) => {
    if (!val) return "/images/placeholder.jpg";
    if (val.includes("/")) return val;
    return `/api/media/${val}/url`;
  };

  // Basic handlers
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "number"
          ? parseFloat(value) || 0
          : type === "checkbox"
            ? (e.target as HTMLInputElement).checked
            : value,
    }));
  };

  // Nested object handler for coordinates
  const handleCoordinateChange = (field: "lat" | "lng", value: string) => {
    setFormData((prev) => ({
      ...prev,
      coordinates: {
        lat: Math.abs(prev.coordinates?.lat || 0),
        lng: Math.abs(prev.coordinates?.lng || 0),
        latDirection: prev.coordinates?.latDirection || "N",
        lngDirection: prev.coordinates?.lngDirection || "E",
        [field]: Math.abs(parseFloat(value) || 0),
      },
    }));
  };

  const handleCoordinateDirectionChange = (
    field: "latDirection" | "lngDirection",
    value: "N" | "S" | "E" | "W",
  ) => {
    setFormData((prev) => ({
      ...prev,
      coordinates: {
        lat: Math.abs(prev.coordinates?.lat || 0),
        lng: Math.abs(prev.coordinates?.lng || 0),
        latDirection: prev.coordinates?.latDirection || "N",
        lngDirection: prev.coordinates?.lngDirection || "E",
        [field]: value,
      },
    }));
  };

  // Array handlers
  const handleArrayItemChange = (
    field: "amenities" | "roomTypes",
    index: number,
    value: string,
  ) => {
    const newArray = [...(formData[field] || [])];
    newArray[index] = value;
    setFormData((prev) => ({ ...prev, [field]: newArray }));
  };

  const addArrayItem = (field: "amenities" | "roomTypes") => {
    setFormData((prev) => ({ ...prev, [field]: [...(prev[field] || []), ""] }));
  };

  const removeArrayItem = (field: "amenities" | "roomTypes", index: number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: (prev[field] || []).filter((_, i) => i !== index),
    }));
  };

  const openMediaSelector = (type: "main" | "gallery") => {
    setMediaSelectionType(type);
    setShowMediaSelector(true);
  };

  const handleMediaSelect = (media: unknown) => {
    if (mediaSelectionType === "main") {
      const selected = Array.isArray(media) ? media[0] : (media as MediaItem);
      const mediaId = selected?._id || selected?.id;
      if (!mediaId) return;
      setFormData((prev) => ({ ...prev, image: mediaId }));
      return;
    }

    const selectedMedia = Array.isArray(media)
      ? (media as MediaItem[])
      : ([media] as MediaItem[]);
    const mediaIds = selectedMedia
      .map((item) => item?._id || item?.id)
      .filter((id): id is string => Boolean(id));

    if (!mediaIds.length) return;

    setFormData((prev) => ({
      ...prev,
      gallery: Array.from(new Set([...(prev.gallery || []), ...mediaIds])),
    }));
  };

  const removeGalleryImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      gallery: prev.gallery?.filter((_, i) => i !== index),
    }));
  };

  // Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!formData.name || !formData.location || !formData.price) {
      setError("Please fill in all required fields (Name, Location, Price)");
      return;
    }

    if (!formData.image || !isMediaId(formData.image)) {
      setError("Please select a valid main image from Media Manager");
      return;
    }

    // Validate coordinates if provided (non-zero means user intentionally set them)
    const coords = formData.coordinates;
    if (coords && (coords.lat !== 0 || coords.lng !== 0)) {
      if (coords.lat < 0 || coords.lat > 90) {
        setError("Latitude must be between 0 and 90");
        return;
      }
      if (coords.lng < 0 || coords.lng > 180) {
        setError("Longitude must be between 0 and 180");
        return;
      }
    }

    startTransition(async () => {
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("accessToken") ||
            localStorage.getItem("token") ||
            undefined
            : undefined;

        if (!token) {
          setError("Authentication required. Please login again.");
          return;
        }

        const cleanedGallery = (formData.gallery || []).filter((item) =>
          isMediaId(item),
        );

        const normalizedCoordinates =
          coords && (coords.lat !== 0 || coords.lng !== 0)
            ? {
                lat:
                  (coords.latDirection || "N") === "S"
                    ? -Math.abs(coords.lat)
                    : Math.abs(coords.lat),
                lng:
                  (coords.lngDirection || "E") === "W"
                    ? -Math.abs(coords.lng)
                    : Math.abs(coords.lng),
                latDirection: coords.latDirection || "N",
                lngDirection: coords.lngDirection || "E",
              }
            : undefined;

        // Prepare payload
        const payload: Partial<Hotel> = {
          name: formData.name,
          location: formData.location,
          price: formData.price,
          crossPrice: formData.crossPrice,
          description: formData.description,
          image: isMediaId(formData.image) ? formData.image : undefined,
          gallery:
            isEditing && cleanedGallery.length === 0 && (formData.gallery?.length || 0) > 0
              ? undefined
              : cleanedGallery,
          contactNumber: formData.contactNumber,
          rating: formData.rating,
          amenities: formData.amenities?.filter(Boolean) || [],
          roomTypes: formData.roomTypes?.filter(Boolean) || [],
          coordinates: normalizedCoordinates,
          bookingUrl: formData.bookingUrl,
          directionUrl: formData.directionUrl,
          status: formData.status,
          isFeatured: formData.isFeatured,
          metaTitle: formData.metaTitle,
          metaDescription: formData.metaDescription,
          metaKeywords: formData.metaKeywords || [],
          customScripts: formData.customScripts,
        };

        let res;
        if (isEditing && initialData?.id) {
          // Update
          res = await fetch(`/api/hotels/${initialData.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          });
        } else {
          // Create
          res = await fetch("/api/hotels", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          });
        }

        const json = await res.json();

        if (res.ok && json.success) {
          router.push("/admin/hotels");
          router.refresh();
        } else {
          setError(json.error || json.message || "Failed to save hotel");
        }
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : String(err));
      }
    });
  };

  const TABS: Tab[] = ["basic", "media", "details", "location", "settings"];
  const goToNextTab = () => {
    const idx = TABS.indexOf(activeTab);
    if (idx < TABS.length - 1) {
      setActiveTab(TABS[idx + 1]);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Tab rendering
  const renderTabContent = () => {
    switch (activeTab) {
      case "basic":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={styles.formGroup}>
                <label>
                  Hotel Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Building
                    size={18}
                    className="absolute left-3 top-3 text-gray-400"
                  />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`${styles.input} ${styles.withIcon}`}
                    placeholder="e.g. Hotel Grand Palace"
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>
                  Location <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin
                    size={18}
                    className="absolute left-3 top-3 text-gray-400"
                  />
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    className={`${styles.input} ${styles.withIcon}`}
                    placeholder="e.g. Paharganj, New Delhi"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={styles.formGroup}>
                <label>
                  Price (₹) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <IndianRupee
                    size={18}
                    className="absolute left-3 top-3 text-gray-400"
                  />
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className={`${styles.input} ${styles.withIcon}`}
                    placeholder="e.g. 4500"
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Cross Price (Optional)</label>
                <div className="relative">
                  <IndianRupee
                    size={18}
                    className="absolute left-3 top-3 text-gray-400"
                  />
                  <input
                    type="number"
                    name="crossPrice"
                    value={formData.crossPrice}
                    onChange={handleChange}
                    className={`${styles.input} ${styles.withIcon}`}
                    placeholder="e.g. 6200"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={styles.formGroup}>
                <label>Contact Number</label>
                <div className="relative">
                  <Phone
                    size={18}
                    className="absolute left-3 top-3 text-gray-400"
                  />
                  <input
                    type="text"
                    name="contactNumber"
                    value={formData.contactNumber}
                    onChange={handleChange}
                    className={`${styles.input} ${styles.withIcon}`}
                    placeholder="e.g. +91 98765 43210"
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Rating (0-5)</label>
                <div className="relative">
                  <Star
                    size={18}
                    className="absolute left-3 top-3 text-gray-400"
                  />
                  <input
                    type="number"
                    name="rating"
                    value={formData.rating || ""}
                    onChange={handleChange}
                    className={`${styles.input} ${styles.withIcon}`}
                    placeholder="e.g. 4.3"
                    min="0"
                    max="5"
                    step="0.1"
                  />
                </div>
              </div>
            </div>
            <div className={styles.nextButtonRow}>
              <button type="button" onClick={goToNextTab} className={styles.nextButton}>
                Next: Media →
              </button>
            </div>
          </div>
        );

      case "media":
        return (
          <div className="space-y-6">
            <div className={styles.formGroup}>
              <label>Main Image</label>
              <div className="flex items-center gap-4">
                {formData.image && (
                  <div className="relative w-32 h-20">
                    <Image
                      src={resolveMediaSrc(formData.image)}
                      alt="Main"
                      fill
                      className="object-cover rounded border"
                      unoptimized
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, image: "" }))
                      }
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-sm hover:bg-red-600 z-10"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
                <label className={styles.uploadButton}>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2"
                    onClick={() => openMediaSelector("main")}
                  >
                    <Upload size={18} />
                    {formData.image ? "Change from Media" : "Select from Media"}
                  </button>
                </label>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Gallery (Rooms/Property)</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                {formData.gallery?.map((img, idx) => (
                  <div key={idx} className="relative group h-24">
                    <Image
                      src={resolveMediaSrc(img)}
                      alt={`Gallery ${idx}`}
                      fill
                      className="object-cover rounded border"
                      unoptimized
                    />
                    <button
                      type="button"
                      onClick={() => removeGalleryImage(idx)}
                      className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition z-10"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
              <label className={styles.uploadButton}>
                <button
                  type="button"
                  className="inline-flex items-center gap-2"
                  onClick={() => openMediaSelector("gallery")}
                >
                  <Plus size={18} /> Add from Media
                </button>
              </label>
            </div>
            <div className={styles.nextButtonRow}>
              <button type="button" onClick={goToNextTab} className={styles.nextButton}>
                Next: Details →
              </button>
            </div>
          </div>
        );

      case "details":
        return (
          <div className="space-y-6">
            <div className={styles.formGroup}>
              <label>Description</label>
              <RichTextEditor
                value={formData.description || ""}
                onChange={(val) =>
                  setFormData((prev) => ({ ...prev, description: val }))
                }
              />
            </div>

            <div className={styles.formGroup}>
              <label>Amenities</label>
              <div className="space-y-2">
                {(formData.amenities || []).map((amenity, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={amenity}
                      onChange={(e) =>
                        handleArrayItemChange(
                          "amenities",
                          idx,
                          e.target.value,
                        )
                      }
                      className={styles.input}
                      placeholder="e.g. Free WiFi, Breakfast, Parking"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem("amenities", idx)}
                      className="px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem("amenities")}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
                >
                  <Plus size={16} /> Add Amenity
                </button>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Room Types</label>
              <div className="space-y-2">
                {(formData.roomTypes || []).map((room, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={room}
                      onChange={(e) =>
                        handleArrayItemChange("roomTypes", idx, e.target.value)
                      }
                      className={styles.input}
                      placeholder="e.g. Deluxe Room, Family Room, Suite"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem("roomTypes", idx)}
                      className="px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem("roomTypes")}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
                >
                  <Plus size={16} /> Add Room Type
                </button>
              </div>
            </div>
            <div className={styles.nextButtonRow}>
              <button type="button" onClick={goToNextTab} className={styles.nextButton}>
                Next: Location →
              </button>
            </div>
          </div>
        );

      case "location":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={styles.formGroup}>
                <label>Latitude</label>
                <div className="grid grid-cols-[1fr_92px] gap-2">
                  <input
                    type="number"
                    value={formData.coordinates?.lat || ""}
                    onChange={(e) =>
                      handleCoordinateChange("lat", e.target.value)
                    }
                    className={styles.input}
                    placeholder="e.g. 28.6139"
                    step="any"
                    min="0"
                    max="90"
                  />
                  <select
                    value={formData.coordinates?.latDirection || "N"}
                    onChange={(e) =>
                      handleCoordinateDirectionChange(
                        "latDirection",
                        e.target.value as "N" | "S",
                      )
                    }
                    className={styles.input}
                  >
                    <option value="N">N</option>
                    <option value="S">S</option>
                  </select>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Longitude</label>
                <div className="grid grid-cols-[1fr_92px] gap-2">
                  <input
                    type="number"
                    value={formData.coordinates?.lng || ""}
                    onChange={(e) =>
                      handleCoordinateChange("lng", e.target.value)
                    }
                    className={styles.input}
                    placeholder="e.g. 77.2090"
                    step="any"
                    min="0"
                    max="180"
                  />
                  <select
                    value={formData.coordinates?.lngDirection || "E"}
                    onChange={(e) =>
                      handleCoordinateDirectionChange(
                        "lngDirection",
                        e.target.value as "E" | "W",
                      )
                    }
                    className={styles.input}
                  >
                    <option value="E">E</option>
                    <option value="W">W</option>
                  </select>
                </div>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Booking URL</label>
              <div className="relative">
                <Globe
                  size={18}
                  className="absolute left-3 top-3 text-gray-400"
                />
                <input
                  type="url"
                  name="bookingUrl"
                  value={formData.bookingUrl}
                  onChange={handleChange}
                  className={`${styles.input} ${styles.withIcon}`}
                  placeholder="e.g. https://kesharitravels.com/hotels/book/hotel-name"
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Direction URL (Google Maps)</label>
              <div className="relative">
                <MapPin
                  size={18}
                  className="absolute left-3 top-3 text-gray-400"
                />
                <input
                  type="url"
                  name="directionUrl"
                  value={formData.directionUrl || ""}
                  onChange={handleChange}
                  className={`${styles.input} ${styles.withIcon}`}
                  placeholder="e.g. https://maps.google.com/?q=28.6139,77.2090"
                />
              </div>
            </div>
            <div className={styles.nextButtonRow}>
              <button type="button" onClick={goToNextTab} className={styles.nextButton}>
                Next: Settings →
              </button>
            </div>
          </div>
        );

      case "settings":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={styles.formGroup}>
                <label>Status</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, status: "active" }))}
                    className={`${styles.pill} ${formData.status === "active" ? styles.pillActive : ""}`}
                  >
                    Active
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, status: "inactive" }))}
                    className={`${styles.pill} ${formData.status === "inactive" ? styles.pillActive : ""}`}
                  >
                    Inactive
                  </button>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Featured</label>
                <div className="flex items-center gap-3">
                  <div
                    role="switch"
                    aria-checked={!!formData.isFeatured}
                    tabIndex={0}
                    onClick={() => setFormData((p) => ({ ...p, isFeatured: !p.isFeatured }))}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setFormData((p) => ({ ...p, isFeatured: !p.isFeatured })); }}
                    className={`${styles.toggleSwitch} ${formData.isFeatured ? styles.toggleOn : ""}`}
                  >
                    <span className={styles.toggleKnob} />
                  </div>
                  <div>
                    <div className="font-medium">Featured Hotel</div>
                    <div className="text-sm text-gray-500">Highlight this hotel on the homepage and featured lists</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t pt-4">
              <h3 className="font-semibold text-lg">SEO & Analytics</h3>
              <div className="grid grid-cols-1 gap-6">
                <div className={styles.formGroup}>
                  <label>Meta Title</label>
                  <input
                    name="metaTitle"
                    value={formData.metaTitle || ""}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="e.g. Luxury Hotel in Varanasi - Best Deals & Reviews"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Meta Description</label>
                  <textarea
                    name="metaDescription"
                    value={formData.metaDescription || ""}
                    onChange={handleChange}
                    className={styles.textarea}
                    placeholder="e.g. Luxury hotel in Varanasi with free WiFi and excellent location near the ghats."
                    rows={3}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Meta Keywords</label>
                  <input
                    name="metaKeywords"
                    value={(formData.metaKeywords || []).join(", ")}
                    onChange={(e) => setFormData((prev) => ({ ...prev, metaKeywords: e.target.value.split(",").map(k => k.trim()).filter(Boolean) }))}
                    className={styles.input}
                    placeholder="e.g. Varanasi hotel, hotel near ghats, best hotel deals"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Custom Scripts (Pixel/Analytics)</label>
                  <textarea
                    name="customScripts"
                    value={formData.customScripts || ""}
                    onChange={handleChange}
                    className={styles.textarea}
                    placeholder="e.g. Meta Pixel or GA script"
                    rows={3}
                  />
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className={styles.formContainer}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <button
              type="button"
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-bold">
                {isEditing ? "Edit Hotel" : "Create New Hotel"}
              </h1>
            </div>
          </div>
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.statusButton}
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  status: prev.status === "active" ? "inactive" : "active",
                }))
              }
            >
              {formData.status === "active" ? (
                <>
                  <Eye size={16} /> Active
                </>
              ) : (
                <>
                  <EyeOff size={16} /> Inactive
                </>
              )}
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
                  <Save size={18} /> Save Hotel
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="mx-6 mt-4 bg-red-50 text-red-600 p-4 rounded">
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className={styles.tabs}>
          {(
            [
              { key: "basic", label: "Basic Info" },
              { key: "media", label: "Media" },
              { key: "details", label: "Details" },
              { key: "location", label: "Location" },
              { key: "settings", label: "Settings" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`${styles.tab} ${activeTab === tab.key ? styles.activeTab : ""}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className={styles.contentArea}>{renderTabContent()}</div>
      </form>

      <MediaSelector
        isOpen={showMediaSelector}
        onClose={() => setShowMediaSelector(false)}
        onSelect={handleMediaSelect}
        multiple={mediaSelectionType === "gallery"}
        selectedIds={
          mediaSelectionType === "gallery"
            ? formData.gallery || []
            : formData.image
              ? [formData.image]
              : []
        }
      />
    </>
  );
}
