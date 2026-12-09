import "server-only";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { db } from "./db";
import { siteUrl } from "./config";
export const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");
export const newToken = () => randomBytes(32).toString("hex");
export function sameOrigin(req: Request) {
  return req.headers.get("origin") === new URL(siteUrl).origin;
}
export async function rateLimit(key: string, limit = 5, seconds = 600) {
  const { data, error } = await db().rpc("consume_rate_limit", {
    bucket_key: key,
    max_hits: limit,
    window_seconds: seconds,
  });
  if (error) throw new Error("Rate limiting unavailable");
  return data === true;
}
export function rateKey(req: Request, scope: string) {
  const secret = process.env.RATE_LIMIT_SECRET;
  if (!secret) throw new Error("Rate limiting unavailable");
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  return createHmac("sha256", secret).update(`${scope}:${ip}`).digest("hex");
}
export function validToken(token: unknown): token is string {
  return typeof token === "string" && /^[a-f0-9]{64}$/.test(token);
}
export async function verifyBot(token: string) {
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      body: new URLSearchParams({
        secret: process.env.TURNSTILE_SECRET_KEY!,
        response: token,
      }),
      signal: AbortSignal.timeout(8000),
    },
  );
  const data = await response.json();
  return (
    response.ok &&
    data.success === true &&
    data.action === "newsletter" &&
    data.hostname === new URL(siteUrl).hostname
  );
}
