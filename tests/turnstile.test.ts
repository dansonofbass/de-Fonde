import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
vi.mock("@/lib/config", () => ({ siteUrl: "https://defonde.vercel.app" }));
import { verifyBot } from "../lib/security";
beforeEach(() => {
  vi.stubEnv("TURNSTILE_MODE", "production");
  vi.stubEnv("TURNSTILE_SECRET_KEY", "test-placeholder-not-a-key");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
const success = {
  success: true,
  hostname: "defonde.vercel.app",
  action: "newsletter",
  challenge_ts: new Date().toISOString(),
};
function response(data: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response(JSON.stringify(data))),
  );
}
describe("mandatory server-side challenge validation", () => {
  it("rejects absent tokens without calling the provider", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(await verifyBot("")).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("accepts a fresh provider-validated matching hostname and action", async () => {
    response(success);
    expect(await verifyBot("token")).toBe(true);
  });
  it.each([
    { ...success, hostname: "evil.example" },
    { ...success, action: "other" },
    { ...success, challenge_ts: "2020-01-01T00:00:00Z" },
    { success: false, "error-codes": ["timeout-or-duplicate"] },
    { success: false, "error-codes": ["invalid-input-response"] },
  ])(
    "rejects invalid, expired, replayed or mismatched challenges",
    async (data) => {
      response(data);
      expect(await verifyBot("token")).toBe(false);
    },
  );
  it("never accepts official testing credentials on the hosted site", async () => {
    vi.stubEnv("TURNSTILE_MODE", "test");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "1x0000000000000000000000000000000AA");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "1x00000000000000000000AA");
    response({ success: true, hostname: "example.com" });
    expect(await verifyBot("XXXX.DUMMY.TOKEN.XXXX")).toBe(false);
  });
});
