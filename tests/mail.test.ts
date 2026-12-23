import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import { sendVerification } from "../lib/mail";
beforeEach(() => {
  vi.stubEnv("NEWSLETTER_MODE", "test");
  vi.stubEnv("NEWSLETTER_TEST_RECIPIENTS", "reader@example.com");
  vi.stubEnv("NEWSLETTER_FROM_EMAIL", "de Føndes <news@defondes.com>");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
describe("transactional mail", () => {
  it("uses canonical HTTPS action links with production configuration", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.defondes.com");
    vi.resetModules();
    const fetch = vi
      .fn()
      .mockResolvedValue(new Response('{"id":"production-config-test"}'));
    vi.stubGlobal("fetch", fetch);
    const { sendVerification: send } = await import("../lib/mail");
    await send(
      "reader@example.com",
      "a".repeat(64),
      "b".repeat(64),
      "production-test",
    );
    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect(body.text).toContain(
      "https://www.defondes.com/newsletter/verify#token=",
    );
    expect(body.text).toContain(
      "https://www.defondes.com/newsletter/unsubscribe#token=",
    );
    expect(body.html).not.toContain("localhost");
    expect(body.reply_to).toBe("support@defondes.com");
    expect(body.from).toBe("de Føndes <news@defondes.com>");
  });
  it("keeps tokens out of request URLs and uses per-token idempotency", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValue(
        new Response('{"id":"test-message-id"}', { status: 200 }),
      );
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
