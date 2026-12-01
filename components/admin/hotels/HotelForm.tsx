"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
} from "lucide-react";
import styles from "./hotel-form.module.css";
import { Hotel } from "@/types/hotel";
import {
  saveHotelAction,
  uploadHotelMediaAction,
} from "@/app/actions/hotel-actions";
import dynamic from "next/dynamic";

const RichTextEditor = dynamic(
  () => import("@/components/admin/ui/RichTextEditor"),
  { ssr: false },
);

interface HotelFormProps {
  initialData?: Hotel;
  isEditing?: boolean;
}

const DEFAULT_HOTEL: Partial<Hotel> = {
  name: "",
  location: "",
  price: 0,
  crossPrice: 0,
  description: "",
  image: "",
  gallery: [],
  contactNumber: "",
};

export default function HotelForm({
  initialData,
  isEditing = false,
}: HotelFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formData, setFormData] = useState<Partial<Hotel>>(
    initialData || DEFAULT_HOTEL,
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "price" || name === "crossPrice" || name === "rating"
          ? parseFloat(value) || 0
          : value,
    }));
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "image" | "gallery",
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const uploadData = new FormData();
    uploadData.append("file", files[0]);

    try {
      const res = await uploadHotelMediaAction(uploadData);
      if (res.success && res.url) {
        if (field === "image") {
          setFormData((prev) => ({ ...prev, image: res.url as string }));
        } else {
          setFormData((prev) => ({
            ...prev,
            gallery: [...(prev.gallery || []), res.url as string],
          }));
        }
      } else {
        alert("Upload failed: " + res.message);
      }
    } catch (error) {
      console.error(error);
      alert("Upload error");
    }
  };

  const removeGalleryImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      gallery: prev.gallery?.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveHotelAction(
        null,
        (() => {
          const fd = new FormData();
          fd.append("hotelData", JSON.stringify(formData));
          return fd;
        })(),
      );

      if (res.success) {
        router.push("/admin/hotels");
        router.refresh();
      } else {
        alert("Failed to save hotel: " + res.message);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className={styles.formContainer}>
      <div className={styles.header}>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-full"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold">
            {isEditing ? "Edit Hotel" : "New Hotel"}
          </h1>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className={styles.secondaryButton}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending}
            className={styles.primaryButton}
          >
            <Save size={18} />
            {isPending ? "Saving..." : "Save Hotel"}
          </button>
        </div>
      </div>

      <div className={styles.contentArea}>
        <div className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={styles.formGroup}>
              <label>Hotel Name</label>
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
                  className={`${styles.input} pl-10`}
                  placeholder="e.g. Grand Palace Resort"
                  required
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Location</label>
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
                  className={`${styles.input} pl-10`}
                  placeholder="e.g. Paris, France"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={styles.formGroup}>
              <label>Price (₹)</label>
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
                  className={`${styles.input} pl-10`}
                  placeholder="0.00"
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
                  className={`${styles.input} pl-10`}
                  placeholder="0.00"
                />
              </div>
            </div>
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
                  className={`${styles.input} pl-10`}
                  placeholder="+1 234 567 890"
                  required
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
                  className={`${styles.input} pl-10`}
                  placeholder="4.5"
                  min="0"
                  max="5"
                  step="0.1"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 border-t pt-4">
            <h3 className="font-semibold text-lg">SEO & Analytics</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={styles.formGroup}>
                <label>Meta Title (SEO)</label>
                <input
                  name="metaTitle"
                  value={formData.metaTitle || ""}
                  onChange={handleChange}
                  className={`${styles.input} pl-10`}
                  placeholder="Title for search engines"
                />
              </div>
              <div className={styles.formGroup}>
                <label>Meta Description (SEO)</label>
                <input
                  name="metaDescription"
                  value={formData.metaDescription || ""}
                  onChange={handleChange}
                  className={`${styles.input} pl-10`}
                  placeholder="Description for search engines"
                />
              </div>
              <div className={styles.formGroup}>
                <label>Meta Keywords (SEO)</label>
                <input
                  name="metaKeywords"
                  value={formData.metaKeywords || ""}
                  onChange={handleChange}
                  className={`${styles.input} pl-10`}
                  placeholder="Comma separated keywords"
                />
              </div>
              <div className={styles.formGroup}>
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

          <div className={styles.formGroup}>
            <label>Description</label>
            <RichTextEditor
              value={formData.description || ""}
              onChange={(val) =>
                setFormData((prev) => ({ ...prev, description: val }))
              }
            />
          </div>

          {/* Media */}
          <div className={styles.formGroup}>
            <label>Main Image</label>
            <div className="flex items-center gap-4">
              {formData.image && (
                <div className="relative">
                  <img
                    src={formData.image}
                    alt="Main"
                    className="w-32 h-20 object-cover rounded border"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, image: "" }))
                    }
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-sm hover:bg-red-600"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              )}
              <label className={styles.uploadButton}>
                <Upload size={18} /> Upload Image
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, "image")}
                />
              </label>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>Gallery (Rooms/Property)</label>
            <div className="grid grid-cols-4 gap-4 mb-4">
              {formData.gallery?.map((img, idx) => (
                <div key={idx} className="relative group">
                  <img
                    src={img}
                    alt={`Gallery ${idx}`}
                    className="w-full h-24 object-cover rounded border"
                  />
                  <button
                    type="button"
                    onClick={() => removeGalleryImage(idx)}
                    className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
            <label className={styles.uploadButton}>
              <Plus size={18} /> Add Photos
              <input
                type="file"
                hidden
                accept="image/*"
                onChange={(e) => handleImageUpload(e, "gallery")}
              />
            </label>
          </div>
        </div>
      </div>
    </form>
  );
}
