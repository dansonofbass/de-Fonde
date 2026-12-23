import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  rpc: vi.fn(),
  send: vi.fn(),
  rate: vi.fn(),
  bot: vi.fn(),
  update: vi.fn(),
}));
afterEach(() => vi.unstubAllEnvs());
vi.mock("@/lib/config", () => ({
  configured: true,
  siteUrl: "http://localhost:3000",
}));
vi.mock("@/lib/db", () => ({
  db: () => ({
    rpc: mocks.rpc,
    from: () => ({ update: () => ({ eq: mocks.update }) }),
  }),
}));
vi.mock("@/lib/mail", async (original) => ({
  ...(await original<typeof import("../lib/mail")>()),
  sendVerification: mocks.send,
}));
vi.mock("@/lib/newsletter-delivery", () => ({ recordDelivery: vi.fn() }));
vi.mock("@/lib/security", async (original) => {
  const actual = await original<typeof import("../lib/security")>();
  return { ...actual, rateLimit: mocks.rate, verifyBot: mocks.bot };
});
import { POST } from "../app/api/newsletter/route";
const request = (data: unknown, origin = "http://localhost:3000") =>
  new Request("http://localhost:3000/api/newsletter", {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
const valid = { email: "HELLO@example.com", consent: true, token: "challenge" };
beforeEach(() => {
  vi.stubEnv("NEWSLETTER_MODE", "test");
  vi.stubEnv("NEWSLETTER_TEST_RECIPIENTS", "hello@example.com");
  vi.clearAllMocks();
  for (const name of [
    "RESEND_API_KEY",
    "NEWSLETTER_FROM_EMAIL",
    "TURNSTILE_SECRET_KEY",
    "RATE_LIMIT_SECRET",
  ])
    vi.stubEnv(name, "test-only-value");
  mocks.rate.mockResolvedValue(true);
  mocks.bot.mockResolvedValue(true);
  mocks.rpc.mockResolvedValue({ data: "subscriber-id", error: null });
  mocks.send.mockResolvedValue({ id: "provider-test-id" });
  mocks.update.mockResolvedValue({ error: null });
});
describe("subscription HTTP boundary", () => {
  it("checks origin before database operations", async () => {
    expect((await POST(request(valid, "http://evil.test"))).status).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("requires unchecked consent to be explicitly granted", async () => {
    expect((await POST(request({ ...valid, consent: false }))).status).toBe(
      400,
    );
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("fails closed on rate limiter or Turnstile rejection", async () => {
    mocks.rate.mockResolvedValueOnce(false);
    expect((await POST(request(valid))).status).toBe(429);
    mocks.bot.mockResolvedValueOnce(false);
    expect((await POST(request(valid))).status).toBe(400);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("stores hashes and normalizes email before sending", async () => {
    const response = await POST(request(valid));
    expect(response.status).toBe(200);
    const args = mocks.rpc.mock.calls[0][1];
    expect(args.address).toBe("hello@example.com");
    expect(args.verify_hash).toMatch(/^[a-f0-9]{64}$/);
    const sentToken = mocks.send.mock.calls[0][1];
    expect(args.verify_hash).not.toBe(sentToken);
    expect(mocks.send).toHaveBeenCalledOnce();
  });
  it("returns the same response for duplicates and eligible new addresses", async () => {
    const fresh = await (await POST(request(valid))).json();
    mocks.rpc.mockResolvedValueOnce({ data: null, error: null });
    const duplicate = await (await POST(request(valid))).json();
    expect(duplicate).toEqual(fresh);
    expect(mocks.send).toHaveBeenCalledOnce();
  });
  it("allows safe retry after provider failure without revealing subscription status", async () => {
    mocks.send.mockRejectedValueOnce(new Error("provider unavailable"));
    const result = await POST(request(valid));
    expect(result.status).toBe(200);
    expect(mocks.rpc.mock.calls[2][0]).toBe("fail_delivery");
    expect((await result.json()).message).toContain(
      "If this address is eligible",
    );
  });
  it("never accepts requests when required configuration is missing", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    expect((await POST(request(valid))).status).toBe(503);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("blocks production subscriptions before legal review", async () => {
    vi.stubEnv("NEWSLETTER_MODE", "live");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("LEGAL_REVIEW_APPROVED", "false");
    expect((await POST(request(valid))).status).toBe(503);
    expect(mocks.send).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("never stores or emails an address outside the test allowlist", async () => {
    const r = await POST(request({ ...valid, email: "outside@example.com" }));
    expect(r.status).toBe(200);
    expect(mocks.rpc).not.toHaveBeenCalled();
    expect(mocks.send).not.toHaveBeenCalled();
  });
});
