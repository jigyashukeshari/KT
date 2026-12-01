import { Enquiry } from "@/types/enquiry";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function buildEnquiryAcknowledgementTemplate(enquiry: Enquiry): {
  subject: string;
  html: string;
  text: string;
} {
  const servicesList =
    enquiry.services && enquiry.services.length > 0
      ? enquiry.services.join(", ")
      : "General Enquiry";

  const safeName = escapeHtml(enquiry.name || "Traveler");
  const safeDestination = escapeHtml(enquiry.destination || "Not specified");
  const safeServices = escapeHtml(servicesList);

  const subject = "We received your enquiry | Keshari Travels";

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 620px; margin: 0 auto; color: #1f2937;">
      <div style="padding: 20px 0; border-bottom: 1px solid #e5e7eb; margin-bottom: 20px;">
        <h2 style="margin: 0; color: #ea580c;">Keshari Travels</h2>
      </div>
      <p style="margin: 0 0 12px;">Hi ${safeName},</p>
      <p style="margin: 0 0 12px; line-height: 1.6;">
        Thank you for reaching out. We have received your travel enquiry and our team will connect with you shortly.
      </p>
      <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; padding: 14px; margin: 16px 0;">
        <p style="margin: 0 0 8px;"><strong>Destination:</strong> ${safeDestination}</p>
        <p style="margin: 0;"><strong>Interested Services:</strong> ${safeServices}</p>
      </div>
      <p style="margin: 0 0 12px; line-height: 1.6;">
        If this email does not match your request, please ignore it.
      </p>
      <p style="margin: 0;">Regards,<br/><strong>Keshari Travels Team</strong></p>
    </div>
  `;

  const text = [
    `Hi ${enquiry.name || "Traveler"},`,
    "",
    "Thank you for reaching out to Keshari Travels.",
    "We have received your enquiry and our team will contact you shortly.",
    "",
    `Destination: ${enquiry.destination || "Not specified"}`,
    `Interested Services: ${servicesList}`,
    "",
    "Regards,",
    "Keshari Travels Team",
  ].join("\n");

  return { subject, html, text };
}
