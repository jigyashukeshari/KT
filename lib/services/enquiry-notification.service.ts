import { Enquiry } from "@/types/enquiry";
import { buildEnquiryAcknowledgementTemplate } from "@/lib/services/enquiry-email-template.service";
import { sendEmail } from "@/lib/services/email.service";

export async function sendEnquiryAcknowledgement(enquiry: Enquiry): Promise<void> {
  const template = buildEnquiryAcknowledgementTemplate(enquiry);

  await sendEmail({
    to: enquiry.email,
    subject: template.subject,
    html: template.html,
    text: template.text,
  });
}
