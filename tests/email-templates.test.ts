import { describe, it, expect, vi, afterEach } from "vitest";
import { renderEmail, emailKinds } from "../lib/emails/templates";
import { senderSchema, sendVerification } from "../lib/mail";
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
describe("branded email contracts", () => {
  it.each(emailKinds)(
    "renders %s with the original artwork, text fallback and privacy",
    async (kind) => {
      const email = await renderEmail(kind, {
        confirmationUrl:
          "https://www.defondes.com/newsletter/verify#token=test",
        unsubscribeUrl:
          "https://www.defondes.com/newsletter/unsubscribe#token=test",
      });
      expect(email.html).toContain(
        "https://www.defondes.com/images/brand/glasslogo.png",
      );
      expect(email.html).not.toMatch(/headerlogo|footerlogo|<script|<video/);
      expect(email.html).toContain("#0B1D3A");
      expect(email.text).toContain("Privacy Policy");
      expect(email.text).toContain("support@defondes.com");
      if (kind !== "unsubscribe")
        expect(email.text).toContain("/newsletter/unsubscribe#token=test");
    },
  );
  it("accepts the official display sender and rejects header injection", () => {
    expect(
      senderSchema.safeParse("de Føndes <news@defondes.com>").success,
    ).toBe(true);
    expect(
      senderSchema.safeParse("news@defondes.com\r\nBcc:other@example.com")
        .success,
    ).toBe(false);
  });
  it("requires actual actionable links outside previews", async () => {
    await expect(renderEmail("confirmation")).rejects.toThrow(
      "Confirmation URL required",
    );
    await expect(renderEmail("welcome")).rejects.toThrow(
      "Unsubscribe URL required",
    );
  });
  it("does not treat a malformed provider response as acceptance", async () => {
    vi.stubEnv("NEWSLETTER_MODE", "test");
    vi.stubEnv("NEWSLETTER_TEST_RECIPIENTS", "reader@example.com");
    vi.stubEnv("NEWSLETTER_FROM_EMAIL", "de Føndes <news@defondes.com>");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}")));
    await expect(
      sendVerification("reader@example.com", "a", "b", "id"),
    ).rejects.toMatchObject({ code: "missing_provider_id", uncertain: true });
  });
});
