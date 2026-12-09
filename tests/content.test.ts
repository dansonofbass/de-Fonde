import { describe, it, expect, vi } from "vitest";
import { parseRecord, warningSchema } from "../lib/content";
const draft = {
  slug: "sample",
  title: "Sample",
  description: "Plain text",
  status: "draft",
  data: {},
};
describe("admin validation", () => {
  it("validates known content fields and rejects invalid URLs", () => {
    expect(() =>
      parseRecord("utilities", {
        ...draft,
        status: "published",
        data: {
          category: "Calendar",
          url: "javascript:alert(1)",
          linkLabel: "Access",
        },
      }),
    ).toThrow();
  });
  it("requires testimonial permission and approval", () => {
    expect(() =>
      parseRecord("testimonials", {
        ...draft,
        status: "published",
        data: { author: "Member", permissionReference: "", approved: false },
      }),
    ).toThrow();
    expect(
      parseRecord("testimonials", {
        ...draft,
        status: "published",
        data: {
          author: "Member",
          permissionReference: "signed-consent-001",
          approved: true,
        },
      }).status,
    ).toBe("published");
  });
  it("blocks regulated content publication without legal approval", () => {
    vi.stubEnv("LEGAL_REVIEW_APPROVED", "false");
    expect(() =>
      parseRecord("partners", { ...draft, status: "published", data: {} }),
    ).toThrow(/Legal approval/);
  });
  it("requires the retail-loss percentage for UK EU and SCB warnings", () => {
    for (const region of ["UK", "EU", "SCB"])
      expect(
        warningSchema.safeParse({
          region,
          entity: "test-entity",
          countries: ["AM"],
          text: "Required risk warning",
          effective: "2026-12-01T00:00:00Z",
          review: "2027-01-01T00:00:00Z",
          approved: true,
        }).success,
      ).toBe(false);
  });
  it("does not require a percentage for the approved other-region warning", () => {
    expect(
      warningSchema.safeParse({
        region: "OTHER",
        entity: "test-entity",
        countries: ["AM"],
        text: "Trade Responsibly: Capital is at risk.",
        effective: "2026-12-01T00:00:00Z",
        review: "2027-01-01T00:00:00Z",
        approved: true,
      }).success,
    ).toBe(true);
  });
});
