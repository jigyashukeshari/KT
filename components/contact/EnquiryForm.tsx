"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import styles from "./EnquiryForm.module.css";
import { track } from "@/lib/analytics";

export function EnquiryForm({
  onSuccess,
  className,
  showTitle = true,
  layout = "vertical",
}: {
  onSuccess?: () => void;
  className?: string;
  showTitle?: boolean;
  layout?: "vertical" | "grid";
}) {
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const serviceOptions = [
    "Booking Trip",
    "Booking Hotel",
    "Booking Train Ticket",
    "Vehicle Rental",
    "Flight Booking",
    "General Enquiry",
  ];

  const toggleService = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service)
        ? prev.filter((s) => s !== service)
        : [...prev, service],
    );
  };

  async function clientAction(formData: FormData) {
    setStatus("submitting");

    const payload = {
      name: (formData.get("name") as string) || "",
      email: (formData.get("email") as string) || "",
      phone: (formData.get("phone") as string) || "",
      destination: (formData.get("destination") as string) || "",
      message: (formData.get("message") as string) || "",
      services: selectedServices,
    };

    const response = await fetch("/api/enquiries", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (response.ok && result.success) {
      track("generate_lead", { form: "enquiry", destination: payload.destination || undefined });
      setStatus("success");
      setSelectedServices([]); // Reset selection
    } else {
      setStatus("error");
      setErrorMessage(result.error || result.message || "Something went wrong");
      setTimeout(() => setStatus("idle"), 3000);
    }
  }

  if (status === "success") {
    if (onSuccess) {
      // Reset status after a delay so modal can close or show success briefly
      setTimeout(() => {
        setStatus("idle");
        onSuccess();
      }, 2000);
    }

    return (
      <div className={`${styles.formContainer} ${className || ""}`}>
        <div className={styles.success}>
          <h3 className="text-xl font-bold mb-2">Thank You!</h3>
          <p>Your enquiry has been sent. Our team will contact you shortly.</p>
          {!onSuccess && (
            <Button
              variant="outline"
              onClick={() => setStatus("idle")}
              className="mt-4"
            >
              Send Another
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      className={`${styles.formContainer} ${className || ""}`}
      action={clientAction}
    >
      {showTitle && <h3 className={styles.title}>Enquiry Now</h3>}

      <div
        className={
          layout === "grid"
            ? "grid grid-cols-1 md:grid-cols-2 gap-4"
            : "space-y-4"
        }
      >
        <div className={styles.inputGroup}>
          <label className={styles.label} htmlFor="name">
            Full Name
          </label>
          <input
            className={styles.input}
            type="text"
            id="name"
            name="name"
            required
            placeholder="Your full name"
          />
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label} htmlFor="email">
            Email Address
          </label>
          <input
            className={styles.input}
            type="email"
            id="email"
            name="email"
            required
            placeholder="you@example.com"
          />
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label} htmlFor="phone">
            Phone Number
          </label>
          <input
            className={styles.input}
            type="tel"
            id="phone"
            name="phone"
            required
            placeholder="+91 987 654 3210"
          />
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label} htmlFor="destination">
            Preferred Destination
          </label>
          <input
            className={styles.input}
            type="text"
            id="destination"
            name="destination"
            placeholder="e.g. Kedarnath, Rishikesh, Manali"
          />
        </div>
      </div>

      <div className={styles.inputGroup}>
        <label className={styles.label}>Service Type</label>
        <div className="relative" onMouseLeave={() => setIsDropdownOpen(false)}>
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={`${styles.input} text-left flex justify-between items-center bg-white`}
          >
            <span className="truncate">
              {selectedServices.length > 0
                ? selectedServices.join(", ")
                : "Select Services..."}
            </span>
            <span className="text-gray-400">▼</span>
          </button>

          {isDropdownOpen && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
              {serviceOptions.map((option) => (
                <div
                  key={option}
                  onClick={() => toggleService(option)}
                  className="px-4 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-2"
                >
                  <input
                    type="checkbox"
                    checked={selectedServices.includes(option)}
                    readOnly
                    className="pointer-events-none"
                  />
                  <span>{option}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={styles.inputGroup}>
        <label className={styles.label} htmlFor="message">
          Message / Requirements
        </label>
        <textarea
          className={styles.textarea}
          id="message"
          name="message"
          placeholder="Tell us about your travel plans..."
        />
      </div>

      {status === "error" && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md mb-4 text-sm">
          {errorMessage}
        </div>
      )}

      <Button
        type="submit"
        variant="primary"
        className="w-full"
        disabled={status === "submitting"}
      >
        {status === "submitting" ? "Sending..." : "Send Enquiry"}
      </Button>
    </form>
  );
}
