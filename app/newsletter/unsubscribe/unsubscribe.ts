"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { validToken, hashToken } from "@/lib/security";
export async function unsubscribe(form: FormData) {
  const token = form.get("token");
  let success = false;
  if (validToken(token)) {
    try {
      const { data, error } = await db().rpc("unsubscribe_subscription", {
        token_hash: hashToken(token),
      });
      success = !error && data === true;
    } catch {}
  }
  redirect(`/newsletter/unsubscribe?result=${success ? "success" : "invalid"}`);
}
