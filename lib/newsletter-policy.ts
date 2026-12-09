import { emailSchema } from "./policy";
export function newsletterMode() {
  return process.env.NEWSLETTER_MODE || "disabled";
}
export function testRecipients() {
  return (process.env.NEWSLETTER_TEST_RECIPIENTS || "")
    .split(",")
    .map((v) => emailSchema.safeParse(v))
    .filter((r) => r.success)
    .map((r) => r.data!);
}
export function newsletterAllowed(email?: string) {
  const mode = newsletterMode();
  if (mode === "test")
    return (
      testRecipients().length > 0 &&
      (!email || testRecipients().includes(email.toLowerCase().trim()))
    );
  return (
    mode === "live" &&
    process.env.LEGAL_REVIEW_APPROVED === "true" &&
    process.env.NEWSLETTER_SENDER_VERIFIED === "true" &&
    !/resend\.dev[>\s]*$/i.test(process.env.NEWSLETTER_FROM_EMAIL || "")
  );
}
