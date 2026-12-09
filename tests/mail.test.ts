import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import { sendVerification } from "../lib/mail";
beforeEach(() => {
  vi.stubEnv("NEWSLETTER_MODE", "test");
  vi.stubEnv("NEWSLETTER_TEST_RECIPIENTS", "reader@example.com");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
describe("transactional mail", () => {
  it("keeps tokens out of request URLs and uses per-token idempotency", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetch);
    await sendVerification(
      "reader@example.com",
      "a".repeat(64),
      "b".repeat(64),
      "hash-001",
    );
    const request = fetch.mock.calls[0][1];
    const body = JSON.parse(request.body);
    expect(body.text).toContain("/newsletter/verify#token=");
    expect(body.text).toContain("/newsletter/unsubscribe#token=");
    expect(body.text).not.toContain("?token=");
    expect(request.headers["Idempotency-Key"]).toBe("verify-hash-001");
    expect(body.text).not.toContain("bonus");
  });
  it("fails on provider rejection without exposing provider details", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response("private provider detail", { status: 503 }),
        ),
    );
    await expect(
      sendVerification("reader@example.com", "a", "b", "hash-002"),
    ).rejects.toThrow("Email delivery unavailable");
  });
});
