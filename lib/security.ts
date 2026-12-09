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
  if (!token || token.length > 2048) return false;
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
  const local =
    ["localhost", "127.0.0.1"].includes(new URL(siteUrl).hostname) &&
    process.env.VERCEL !== "1";
  const dummy =
    local &&
    process.env.TURNSTILE_MODE === "test" &&
    [
      "1x0000000000000000000000000000000AA",
      "2x0000000000000000000000000000000AA",
      "3x0000000000000000000000000000000AA",
    ].includes(process.env.TURNSTILE_SECRET_KEY || "") &&
    [
      "1x00000000000000000000AA",
      "1x00000000000000000000BB",
      "2x00000000000000000000AB",
      "2x00000000000000000000BB",
      "3x00000000000000000000FF",
    ].includes(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "");
  if (dummy)
    return (
      token === "XXXX.DUMMY.TOKEN.XXXX" &&
      response.ok &&
      data.success === true &&
      data.hostname === "example.com"
    );
  const age = Date.now() - Date.parse(data.challenge_ts || "");
  return (
    response.ok &&
    data.success === true &&
    Number.isFinite(age) &&
    age >= -30000 &&
    age <= 300000 &&
    data.action === "newsletter" &&
    data.hostname === new URL(siteUrl).hostname
  );
}
