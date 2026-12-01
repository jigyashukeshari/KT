"use client";

import React, { useState } from "react";
import { track } from "@/lib/analytics";
import styles from "./WhyUs.module.css";

const DESTINATIONS = ["Nepal", "Char Dham / Kedarnath", "Kashmir", "Manali / Himachal", "Uttarakhand hotels", "Somewhere else"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December", "Not sure yet"];

/** Short lead form for the home page: posts to the same endpoint as the full enquiry form. */
export function QuickEnquiry() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const destination = String(form.get("destination") || "");
    const month = String(form.get("month") || "");
    setStatus("sending");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          phone: form.get("phone"),
          email: form.get("email"),
          destination,
          message: `Travel month: ${month || "not given"} (home page quick enquiry)`,
          services: ["Booking Trip"],
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || data.message || "Please try again.");
      track("generate_lead", { form: "home_quick", destination });
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className={styles.formCard} role="status">
        <h3 className={styles.formTitle}>Thanks, we&apos;ve got it</h3>
        <p className={styles.formNote}>
          Our team will call or WhatsApp you with an itinerary and price.
        </p>
      </div>
    );
  }

  return (
    <form className={styles.formCard} onSubmit={onSubmit} id="quick-enquiry">
      <h3 className={styles.formTitle}>Get a free itinerary</h3>
      <p className={styles.formNote}>Tell us where and when. We&apos;ll send a day-by-day plan with the price.</p>

      <label className={styles.field}>
        <span>Your name</span>
        <input name="name" id="qe-name" required autoComplete="name" />
      </label>
      <div className={styles.row}>
        <label className={styles.field}>
          <span>Phone / WhatsApp</span>
          <input name="phone" id="qe-phone" type="tel" required autoComplete="tel" inputMode="tel" pattern="[0-9+\s\-]{8,}" />
        </label>
        <label className={styles.field}>
          <span>Email</span>
          <input name="email" id="qe-email" type="email" required autoComplete="email" />
        </label>
      </div>
      <div className={styles.row}>
        <label className={styles.field}>
          <span>Where to?</span>
          <select name="destination" id="qe-destination" defaultValue="Nepal">
            {DESTINATIONS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span>When?</span>
          <select name="month" id="qe-month" defaultValue="Not sure yet">
            {MONTHS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
      </div>

      {status === "error" && <p className={styles.error}>{error}</p>}
      <button type="submit" className={styles.submit} disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send me an itinerary"}
      </button>
      <p className={styles.small}>No payment needed to get an itinerary.</p>
    </form>
  );
}
