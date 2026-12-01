import React from "react";
import { Container } from "@/components/ui/Container";
import styles from "../terms/policy.module.css";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Cancellation Policy",
  description:
    "Keshari Travels cancellation charges and refund rules for tour packages, by number of days before departure.",
  path: "/cancellation",
});


export default function CancellationPage() {
  return (
    <div className={styles.page}>
      <Container>
        <div className={styles.content}>
          <h1 className={styles.title}>Cancellation Policy</h1>
          <p className={styles.intro}>
            No refund will be made towards the advance/initial amount paid for
            booking your trip under any circumstances. However, the following
            conditions apply:
          </p>

          <section className={styles.section}>
            <h2>Cancellation Charges</h2>
            <ul>
              <li>
                If cancellations are made <strong>45 days before</strong> the
                departure date of the trip, the full amount is refundable.
              </li>
              <li>
                If cancellations are made <strong>44 to 30 days before</strong>{" "}
                the departure date of the trip, 25% of the total trip cost will
                be charged as cancellation fees.
              </li>
              <li>
                If cancellations are made <strong>29 to 15 days before</strong>{" "}
                the departure date of the trip, 50% of the trip cost will be
                charged as cancellation fees.
              </li>
              <li>
                If cancellations are made <strong>14 to 10 days before</strong>{" "}
                the departure date of the trip, 75% of the trip cost will be
                charged as cancellation fees.
              </li>
              <li>
                If cancellations are made <strong>09 to 0 days before</strong>{" "}
                the departure date of the trip, 100% of the trip cost will be
                charged as cancellation fees.
              </li>
              <li>
                <strong>NO SHOW</strong> on the departure date will result in{" "}
                <strong>NO REFUND</strong>.
              </li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2>Please Note:</h2>
            <ul>
              <li>
                No cancellations will be accepted over calls or messages. Kindly
                reply to the email with the payment receipt you received when
                booking.
              </li>
              <li>
                In the case of unforeseen weather conditions, landslides,
                government restrictions, protests, strikes/bandhs, certain
                activities or the whole trip may be cancelled or altered. In
                such scenarios, the company will try to provide an alternate
                feasible activity. However, no refund will be provided for the
                same.
              </li>
              <li>
                Any extra cost arising from unforeseen circumstances such as
                natural calamities, protests, strikes/bandhs will be borne by
                the customer. The company will not be liable.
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
