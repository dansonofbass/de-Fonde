import "server-only";
import { createHmac } from "node:crypto";
import { db } from "./db";
import { hashToken } from "./security";
import { siteUrl } from "./config";
import { MailError, sendMail } from "./mail";

export async function recordDelivery(
  key: string,
  outcome: { id: string } | unknown,
) {
  const accepted =
    typeof outcome === "object" && outcome !== null && "id" in outcome;
  const { error } = await db().rpc("record_newsletter_delivery", {
    delivery_key: key,
    delivery_status: accepted
      ? "accepted"
      : outcome instanceof MailError && outcome.uncertain
        ? "uncertain"
        : "failed",
    message_id: accepted ? String(outcome.id) : null,
    safe_error: accepted
      ? null
      : outcome instanceof MailError
        ? outcome.code
        : "delivery_unavailable",
  });
  if (error) throw new Error("Delivery audit unavailable");
}
export async function deliverWelcome(token: string) {
  return deliverWelcomeHash(hashToken(token));
}
export async function deliverWelcomeHash(verifyHash: string) {
  const secret = process.env.RATE_LIMIT_SECRET;
  if (!secret) throw new Error("Welcome delivery unavailable");
  // Stable secret-derived tokens keep retries byte-identical; only the hash is persisted.
  const unsubscribe = createHmac("sha256", secret)
    .update(`welcome-unsubscribe:${verifyHash}`)
    .digest("hex");
  const { data, error } = await db().rpc("claim_newsletter_welcome", {
    verify_hash: verifyHash,
    unsubscribe_hash: hashToken(unsubscribe),
  });
  if (error) throw new Error("Welcome queue unavailable");
  if (!data?.length) return;
  const delivery = data[0] as { email: string; key: string };
  try {
    const result = await sendMail(delivery.email, "welcome", delivery.key, {
      unsubscribeUrl: `${siteUrl}/newsletter/unsubscribe#token=${unsubscribe}`,
    });
    await recordDelivery(delivery.key, result);
  } catch (error) {
    await recordDelivery(delivery.key, error);
    console.error("newsletter_welcome", {
      code: error instanceof MailError ? error.code : "delivery_unavailable",
    });
  }
}
