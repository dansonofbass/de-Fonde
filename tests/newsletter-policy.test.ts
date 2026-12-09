import { afterEach, describe, it, expect, vi } from "vitest";
import { newsletterAllowed } from "../lib/newsletter-policy";
afterEach(() => vi.unstubAllEnvs());
describe("testing release recipient restrictions", () => {
  it("is disabled by default", () => {
    vi.stubEnv("NEWSLETTER_MODE", "");
    expect(newsletterAllowed()).toBe(false);
  });
  it("requires an explicit valid test allowlist", () => {
    vi.stubEnv("NEWSLETTER_MODE", "test");
    vi.stubEnv("NEWSLETTER_TEST_RECIPIENTS", "");
    expect(newsletterAllowed()).toBe(false);
  });
  it("permits only normalized listed addresses without enabling commercial approval", () => {
    vi.stubEnv("NEWSLETTER_MODE", "test");
    vi.stubEnv("NEWSLETTER_TEST_RECIPIENTS", "OWNER@example.com");
    vi.stubEnv("LEGAL_REVIEW_APPROVED", "false");
    expect(newsletterAllowed("owner@example.com")).toBe(true);
    expect(newsletterAllowed("stranger@example.com")).toBe(false);
  });
  it("blocks live mail from the unverified Resend onboarding domain", () => {
    vi.stubEnv("NEWSLETTER_MODE", "live");
    vi.stubEnv("LEGAL_REVIEW_APPROVED", "true");
    vi.stubEnv("NEWSLETTER_SENDER_VERIFIED", "true");
    vi.stubEnv("NEWSLETTER_FROM_EMAIL", "Brand <onboarding@resend.dev>");
    expect(newsletterAllowed("owner@example.com")).toBe(false);
  });
  it("supports a verified sender by configuration only", () => {
    vi.stubEnv("NEWSLETTER_MODE", "live");
    vi.stubEnv("LEGAL_REVIEW_APPROVED", "true");
    vi.stubEnv("NEWSLETTER_SENDER_VERIFIED", "true");
    vi.stubEnv("NEWSLETTER_FROM_EMAIL", "Brand <newsletter@approved.example>");
    expect(newsletterAllowed("owner@example.com")).toBe(true);
  });
});
