import { Resend } from "resend";
import config from "@/lib/config";

export interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

function getResendClient() {
  return new Resend(config.email.resendApiKey);
}

export function isEmailConfigured(): boolean {
  return Boolean(config.email.resendApiKey);
}

export async function sendEmail(params: SendEmailParams): Promise<void> {
  if (!isEmailConfigured()) {
    throw new Error("Resend configuration missing. Set RESEND_API_KEY.");
  }

  const resend = getResendClient();

  const { error } = await resend.emails.send({
    from: `${config.email.from.name} <${config.email.from.email}>`,
    to: params.to,
    subject: params.subject,
    html: params.html,
    text: params.text,
    replyTo: params.replyTo,
  });

  if (error) {
    throw new Error(`Resend email failed: ${error.message}`);
  }
}
