import React from "react";
import { Container } from "@/components/ui/Container";
import styles from "./policy.module.css";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Terms & Conditions",
  description:
    "Booking, payment, travel document, insurance and liability terms that apply to tours and hotel bookings made with Keshari Travels.",
  path: "/terms",
});


export default function TermsPage() {
  return (
    <div className={styles.page}>
      <Container>
        <div className={styles.content}>
          <h1 className={styles.title}>Terms & Conditions</h1>
          <p className={styles.intro}>
            Before you book a trip with Keshari Travels, kindly go through the
            terms and conditions that apply to your booking.
          </p>

          <section className={styles.section}>
            <h2>1. Booking and Payment</h2>
            <ul>
              <li>
                All bookings are subject to availability and confirmation.
              </li>
              <li>
                Full payment for the trip/trek must be made before the departure
                date. Pending payments may result in cancellation.
              </li>
              <li>
                Prices are subject to change without prior notice due to
                currency fluctuations, taxes, or other factors.
              </li>
              <li>Payments must be made through approved methods.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2>2. Cancellation and Refund Policy</h2>
            <ul>
              <li>
                The advance payment is non-refundable and non-transferable.
              </li>
              <li>Cancellations must be made in writing.</li>
              <li>
                Refunds, if applicable, will be subject to policies and
                cancellation fees.
              </li>
              <li>
                No-shows or last-minute cancellations may not be eligible for
                refunds.
              </li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2>3. Travel Documents and Requirements</h2>
            <ul>
              <li>
                Travelers are responsible for ensuring they have valid
                passports, visas, and other necessary travel documents.
              </li>
              <li>
                We are not liable for any travel restrictions, denied entries,
                or additional costs due to improper documentation.
              </li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2>4. Travel Insurance</h2>
            <ul>
              <li>
                We strongly recommend purchasing travel insurance to cover
                unexpected cancellations, medical emergencies, or travel
                disruptions.
              </li>
              <li>
                We are not responsible for any losses incurred due to the lack
                of insurance.
              </li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2>5. Liability and Responsibility</h2>
            <ul>
              <li>
                We act as an intermediary between travelers and service
                providers (airlines, hotels, transport, etc.).
              </li>
              <li>
                We are not liable for any losses, damages, or delays caused by
                third-party service providers.
              </li>
              <li>
                We organize adventure trips and treks to the mountains, which
                may involve risks such as accidents, bodily injuries, loss of
                life, financial loss, etc. Neither the company nor its agents or
                affiliated entities shall be responsible or liable for any
                accident, bodily injury, illness, death, loss or damage to
                baggage or property, or for any damages or claims whatsoever
                arising from loss (including loss of possessions and loss of
                enjoyment), negligence, or delay from the act, error, omission,
                default, or negligence of any person not its direct employee or
                under its exclusive control.
              </li>
              <li>
                Travellers must take care of their valuables and belongings at
                all times during the trip. Management will not be responsible in
                case of loss or theft.
              </li>
              <li>
                The time of departure is fixed for our trips and will be
                coordinated with travelers well in advance. Please report to the
                departure location 30 minutes before the given time. In case of
                delays, please update your status with your Trip
                Leader/Coordinator at your earliest. Failure to do so may result
                in the cancellation of the trip.
              </li>
              <li>
                Smoking and drinking are strictly prohibited in any vehicle
                (bus, tempo traveler, car, etc.) during the trip due to health
                and safety concerns of fellow travelers.
              </li>
              <li>
                No act of misbehaving or creating a nuisance will be tolerated
                towards our team members, fellow travelers, or vendors. We are a
                cordial and responsible travel community, and we are committed
                to bringing you a memorable experience.
              </li>
              <li>
                We neither provide any insurance policies for medical
                emergencies (sickness, injuries, loss of life, etc.) nor for
                theft or loss of personal valuables and belongings.
              </li>
              <li>
                Various factors like weather and road conditions, accidents, or
                the physical ability of participants may bring changes to the
                itinerary. The company reserves the right to make necessary
                changes to the itinerary during the trip, keeping in mind the
                safety, comfort, and general well-being of travelers.
              </li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2>Consent</h2>
            <p>
              By using our website, you hereby consent to our disclaimer and
              agree to its terms.
            </p>
          </section>
        </div>
      </Container>
    </div>
  );
}
