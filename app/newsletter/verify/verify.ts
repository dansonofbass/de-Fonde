"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { validToken, hashToken } from "@/lib/security";
import { deliverWelcome } from "@/lib/newsletter-delivery";
export async function verifySubscription(form: FormData) {
  const token = form.get("token");
  let success = false;
  if (validToken(token)) {
    try {
      const { data, error } = await db().rpc("verify_subscription", {
        token_hash: hashToken(token),
      });
      success = !error && data === true;
      if (success) {
        try {
          await deliverWelcome(token);
        } catch {
          console.error("newsletter_welcome", { code: "queue_unavailable" });
        }
      }
    } catch {}
  }
  redirect(`/newsletter/verify?result=${success ? "success" : "invalid"}`);
}
