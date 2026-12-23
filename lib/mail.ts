import "server-only";
import { z } from "zod";
import { siteUrl, communicationEmail } from "./config";
import { newsletterAllowed } from "./newsletter-policy";
import { renderEmail, type EmailKind } from "./emails/templates";

export const senderSchema = z
  .string()
  .trim()
  .max(320)
  .refine((value) => {
    if (/[\r\n]/.test(value)) return false;
    const match = value.match(/^(?:[^<>]+\s+)?<([^<>]+)>$/);
    return z.email().safeParse(match ? match[1] : value).success;
  }, "Use an email address or Name <email@example.com>.");
export class MailError extends Error {
  constructor(
    public readonly code: string,
    public readonly uncertain = false,
  ) {
    super("Email delivery unavailable");
  }
}
export async function sendMail(
  email: string,
  kind: EmailKind,
  id: string,
  links: { confirmationUrl?: string; unsubscribeUrl?: string },
) {
  if (!newsletterAllowed(email)) throw new Error("Recipient is not permitted");
  const from = senderSchema.parse(process.env.NEWSLETTER_FROM_EMAIL);
  const replyTo = z
    .email()
    .parse(process.env.NEWSLETTER_REPLY_TO_EMAIL || communicationEmail);
  const message = await renderEmail(kind, links);
  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "Idempotency-Key": id,
      },
      body: JSON.stringify({
        from,
        to: [email],
        reply_to: replyTo,
        ...message,
      }),
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new MailError("network_or_timeout", true);
  }
  if (!response.ok)
    throw new MailError(
      `resend_http_${response.status}`,
      response.status >= 500,
    );
  const result = await response.json().catch(() => null);
  if (typeof result?.id !== "string" || !result.id)
    throw new MailError("missing_provider_id", true);
  return { id: result.id };
}
export async function sendVerification(
  email: string,
  token: string,
  unsubscribe: string,
  id: string,
) {
  return sendMail(email, "confirmation", `verify-${id}`, {
    confirmationUrl: `${siteUrl}/newsletter/verify#token=${token}`,
    unsubscribeUrl: `${siteUrl}/newsletter/unsubscribe#token=${unsubscribe}`,
  });
}
