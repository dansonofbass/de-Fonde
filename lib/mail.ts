import "server-only";
import { siteUrl } from "./config";
import { newsletterAllowed } from "./newsletter-policy";
export async function sendVerification(
  email: string,
  token: string,
  unsubscribe: string,
  id: string,
) {
  if (!newsletterAllowed(email)) throw new Error("Recipient is not permitted");
  const verify = `${siteUrl}/newsletter/verify#token=${token}`;
  const leave = `${siteUrl}/newsletter/unsubscribe#token=${unsubscribe}`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `verify-${id}`,
    },
    body: JSON.stringify({
      from: process.env.NEWSLETTER_FROM_EMAIL,
      to: [email],
      subject: "Confirm your de Føndes newsletter subscription",
      text: `Beyond Trading.\n\nPlease confirm your editorial newsletter subscription:\n${verify}\n\nThis link expires in 24 hours. If you did not request this email, ignore it.\n\nUnsubscribe or cancel your request:\n${leave}\n\nde Føndes is an independent affiliate and community hub. Capital is at risk.`,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Email delivery unavailable");
  const result = await response.json();
  return { id: typeof result.id === "string" ? result.id : null };
}
