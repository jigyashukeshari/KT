import React from "react";
import Link from "next/link";
import { Quote } from "lucide-react";
import { Container } from "@/components/ui/Container";
import styles from "./Testimonials.module.css";

const reviews = [
  {
    text: "Our trip to Mussoorie was amazing! The beautiful sights and landscapes were so captivating they can't be described in a few words. The services, from the beginning to the end, made my trip even more enjoyable.",
    name: "Sonali",
    role: "Mussoorie trip",
  },
  {
    text: "Our trip to Kathmandu and Pokhara was amazing! The historic sites and beautiful landscapes were so captivating. Your services, from the hotels to the transport, made the trip even more enjoyable. Looking forward to planning more trips with you!",
    name: "Rohan",
    role: "Kathmandu & Pokhara trip",
  },
  {
    text: "Exploring the historical sites in Jim Corbett National Park and nearby tourist spots was an incredible experience. The safari and suggestions they provided were spot-on. My entire family is excited to travel with you again!",
    name: "Ankit",
    role: "Jim Corbett trip",
  },
  {
    text: "My Rishikesh trip package with your team was very comfortable. The guidance and services you provided at every step made the journey more enjoyable. Thanks to your team, we were able to travel with ease and comfort.",
    name: "Ravi",
    role: "Rishikesh trip",
  },
];

export function Testimonials() {
  return (
    <>
      <section className="section">
        <Container>
          <div className="section-head">
            <div className="section-head__text">
              <span className="eyebrow">Reviews</span>
              <h2 className="section-title">What travellers say</h2>
            </div>
          </div>

          <div className={styles.grid}>
            {reviews.map((review) => (
              <figure key={review.name} className={styles.card}>
                <Quote size={22} className={styles.quoteMark} aria-hidden="true" />
                <blockquote className={styles.text}>{review.text}</blockquote>
                <figcaption className={styles.author}>
                  <span className={styles.avatar} aria-hidden="true">
                    {review.name.slice(0, 1)}
                  </span>
                  <span className={styles.info}>
                    <span className={styles.name}>{review.name}</span>
                    <span className={styles.role}>{review.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      <section className={styles.ctaSection}>
        <Container>
          <div className={styles.cta}>
            <div className={styles.ctaText}>
              <h2 className={styles.ctaTitle}>Not sure where to go yet?</h2>
              <p className={styles.ctaSub}>
                Tell us your dates, budget and who&apos;s travelling. We&apos;ll suggest a trip that fits.
              </p>
            </div>
            <div className={styles.ctaButtons}>
              <a
                href={`https://wa.me/918083721771?text=${encodeURIComponent("Hi Keshari Travels, can you suggest a trip for me?")}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.ctaPrimary}
                data-track="whatsapp_footer_cta"
              >
                Plan on WhatsApp
              </a>
              <Link href="/packages" className={styles.ctaSecondary}>
                Browse packages
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
