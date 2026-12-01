import React from "react";
import { Container } from "@/components/ui/Container";
import styles from "../terms/policy.module.css";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "How Keshari Travels collects, uses and protects the personal information you share when you enquire about or book a trip with us.",
  path: "/privacy",
});


export default function PrivacyPage() {
  return (
    <div className={styles.page}>
      <Container>
        <div className={styles.content}>
          <h1 className={styles.title}>Privacy Policy</h1>
          <p className={styles.intro}>
            Keshari Travels takes its data protection and privacy policy
            seriously. The terms "We" / "Us" / "Our"/"Company" /"Keshari
            Travels" individually and collectively refer to Keshari Travels, and
            the terms "You" /"Your" / "Yourself" / "Client" / "Traveller(s)"
            refer to the users.
          </p>

          <section className={styles.section}>
            <p>
              This Privacy Policy is an electronic record in the form of an
              electronic contract formed under the Information Technology Act,
              2000, and the rules made thereunder and the amended provisions
              pertaining to electronic documents/records in various statutes as
              amended by the Information Technology Act, 2000. This Privacy
              Policy does not require any physical, electronic, or digital
              signature.
            </p>
            <p>
              This Privacy Policy is a legally binding document between you and
              Keshari Travels. The terms of this Privacy Policy will be
              effective upon your acceptance of the same (directly or indirectly
              in electronic form, by clicking on the "I accept" tab or by use of
              the website or by other means) and will govern the relationship
              between you and Keshari Travels for your use of the website
              "www.kesharitravels.com".
            </p>
            <p>
              This document is published and shall be construed in accordance
              with the provisions of the Information Technology (reasonable
              security practices and procedures and sensitive personal data or
              information) rules, 2011 under the Information Technology Act,
              2000; which require publishing of the Privacy Policy for
              collection, use, storage, and transfer of sensitive personal data
              or information.
            </p>
            <p>
              Please read this Privacy Policy carefully. By using the Website,
              you indicate that you understand, agree, and consent to this
              Privacy Policy. If you do not agree with the terms of this Privacy
              Policy, please do not use this Website.
            </p>
            <p>
              By providing us your Information or by making use of the
              facilities provided by the Website, You hereby consent to the
              collection, storage, processing, and transfer of any or all of
              Your Personal Information and Non-Personal Information by us as
              specified under this Privacy Policy. You further agree that such
              collection, use, storage, and transfer of Your Information shall
              not cause any loss or wrongful gain to you or any other person.
            </p>
          </section>

          <section className={styles.section}>
            <h2>1. Introduction</h2>
            <p>
              Welcome to Keshari Travels. Your privacy is important to us, and
              we are committed to protecting the personal information you share
              with us. This Privacy Policy outlines how we collect, use, and
              protect your data when you use our website, services, and interact
              with us.
            </p>
          </section>

          <section className={styles.section}>
            <h2>2. Information We Collect</h2>
            <p>We collect the following types of information:</p>
            <ul>
              <li>
                <strong>Personal Information:</strong> Name, email address,
                phone number, mailing address, passport details, and payment
                information when you book a trip.
              </li>
              <li>
                <strong>Travel Preferences:</strong> Destinations, travel dates,
                accommodation choices, and special requests.
              </li>
              <li>
                <strong>Technical Data:</strong> IP address, browser type,
                device information, and cookies when you use our website.
              </li>
              <li>
                <strong>Communication Data:</strong> Emails, inquiries, and
                customer support interactions.
              </li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2>3. How We Use Your Information</h2>
            <p>We use your information for the following purposes:</p>
            <ul>
              <li>To process bookings, payments, and travel arrangements.</li>
              <li>
                To communicate with you about your trips, updates, and special
                offers.
              </li>
              <li>
                To improve our website, services, and customer experience.
              </li>
              <li>
                To comply with legal requirements and prevent fraudulent
                activities.
              </li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2>4. Sharing Your Information</h2>
            <p>We may share your information with:</p>
            <ul>
              <li>
                Travel partners, airlines, hotels, and service providers to
                fulfill your bookings.
              </li>
              <li>Payment processors to securely handle transactions.</li>
              <li>Legal authorities if required by law.</li>
            </ul>
            <p>
              We do not sell, rent, or trade your personal information with
              third parties for marketing purposes.
            </p>
          </section>

          <section className={styles.section}>
            <h2>5. Data Security</h2>
            <p>
              We implement security measures to protect your information from
              unauthorized access, loss, or misuse. However, no method of
              transmission over the internet is 100% secure, and we encourage
              you to take necessary precautions.
            </p>
          </section>

          <section className={styles.section}>
            <h2>6. Your Rights and Choices</h2>
            <p>You have the right to:</p>
            <ul>
              <li>Access, update, or delete your personal information.</li>
              <li>Opt out of marketing communications at any time.</li>
              <li>Request a copy of the data we hold about you.</li>
            </ul>
            <p>To exercise these rights, please contact us at:</p>
            <p>
              <strong>Email:</strong> info@kesharitravels.com
            </p>
            <p>
              <strong>Phone:</strong> +91 808 372 1771
            </p>
          </section>

          <section className={styles.section}>
            <h2>7. Cookies and Tracking Technologies</h2>
            <p>
              We use cookies to improve your browsing experience and analyze
              website traffic. You can manage cookie preferences through your
              browser settings.
            </p>
          </section>

          <section className={styles.section}>
            <h2>8. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. Changes will
              be posted on our website with the updated effective date.
            </p>
          </section>

          <section className={styles.section}>
            <h2>9. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please
              contact us at:
            </p>
            <p>
              <strong>Keshari Travels</strong>
              <br />
              Sheetla Mata Mandir Road, Rajeev Nagar, Sector 13, Gurugram,
              Haryana 122001
            </p>
            <p>
              <strong>Email:</strong> info@kesharitravels.com
              <br />
              <strong>Phone:</strong> +91 808 372 1771
            </p>
          </section>

          <section className={styles.section}>
            <h2>Consent</h2>
            <p>
              By using our services, you agree to the terms of this Privacy
              Policy.
            </p>
          </section>
        </div>
      </Container>
    </div>
  );
}
