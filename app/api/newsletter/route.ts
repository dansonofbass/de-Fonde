import { NextResponse } from "next/server";
import { subscriptionSchema } from "@/lib/policy";
import { configured } from "@/lib/config";
import { db } from "@/lib/db";
import {
  sameOrigin,
  rateKey,
  rateLimit,
  verifyBot,
  newToken,
  hashToken,
} from "@/lib/security";
import { MailError, sendVerification } from "@/lib/mail";
import { newsletterAllowed } from "@/lib/newsletter-policy";
import { recordDelivery } from "@/lib/newsletter-delivery";
const generic =
  "If this address is eligible, you will receive an email to confirm your subscription. Please check your inbox.";
export async function POST(req: Request) {
  if (!sameOrigin(req))
    return NextResponse.json(
      { message: "Request not allowed." },
      { status: 403 },
    );
  if (
    !configured ||
    !newsletterAllowed() ||
    !process.env.RESEND_API_KEY ||
    !process.env.NEWSLETTER_FROM_EMAIL ||
    !process.env.TURNSTILE_SECRET_KEY ||
    !process.env.RATE_LIMIT_SECRET
  )
    return NextResponse.json(
      { message: "Subscriptions are not open yet." },
      { status: 503 },
    );
  if (Number(req.headers.get("content-length") || 0) > 6000)
    return NextResponse.json(
      { message: "Request too large." },
      { status: 413 },
    );
  try {
    if (!(await rateLimit(rateKey(req, "newsletter"))))
      return NextResponse.json(
        { message: "Please wait before trying again." },
        { status: 429 },
      );
    const input = subscriptionSchema.safeParse(await req.json());
    if (!input.success)
      return NextResponse.json(
        {
          message:
            "Enter a valid email and explicitly agree to the newsletter.",
        },
        { status: 400 },
      );
    if (!(await verifyBot(input.data.token)))
      return NextResponse.json(
        { message: "Please complete the security check again." },
        { status: 400 },
      );
    if (!newsletterAllowed(input.data.email))
      return NextResponse.json({ message: generic });
    const token = newToken(),
      unsubscribe = newToken();
    const client = db();
    const { data, error } = await client.rpc(
      input.data.resubscribe
        ? "request_resubscription"
        : "request_subscription",
      {
        address: input.data.email,
        verify_hash: hashToken(token),
        unsubscribe_hash: hashToken(unsubscribe),
        policy: "2026-12-09-draft",
      },
    );
    if (error) throw error;
    if (data) {
      const key = `verify-${hashToken(token)}`;
      const started = await client.rpc("start_newsletter_delivery", {
        verify_hash: hashToken(token),
      });
      if (started.error) throw new Error("Delivery audit unavailable");
      let result: { id: string };
      try {
        result = await sendVerification(
          input.data.email,
          token,
          unsubscribe,
          hashToken(token),
        );
      } catch (error) {
        await recordDelivery(key, error);
        if (!(error instanceof MailError && error.uncertain))
          await client.rpc("fail_delivery", { token_hash: hashToken(token) });
        return NextResponse.json({ message: generic });
      }
      await recordDelivery(key, result);
      const marked = await client
        .from("newsletter_tokens")
        .update({ delivered: true })
        .eq("hash", hashToken(token));
      if (marked.error) throw new Error("Delivery audit unavailable");
    }
    return NextResponse.json({ message: generic });
  } catch {
    return NextResponse.json(
      {
        message:
          "Subscriptions are temporarily unavailable. Please try again later.",
      },
      { status: 503 },
    );
  }
}
