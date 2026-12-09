import { describe, it, expect } from "vitest";
import {
  permitted,
  emailSchema,
  subscriptionSchema,
  type Approval,
} from "../lib/policy";
import { safeHttps } from "../lib/config";
const approval: Approval = {
  entity: "test-entity",
  approvalReference: "written-test-approval",
  published: true,
  approved: true,
  legalApproved: true,
  countries: ["AM", "GB", "FR"],
  starts: "2026-01-01T00:00:00Z",
  expires: "2027-01-01T00:00:00Z",
  warning: "Capital is at risk.",
};
const now = new Date("2026-12-09T00:00:00Z");
describe("compliance gates", () => {
  it("fails closed without approval and country", () => {
    expect(permitted(undefined, "AM", now)).toBe(false);
    expect(permitted(approval, "US", now)).toBe(false);
  });
  it.each(["published", "approved", "legalApproved"] as const)(
    "requires %s",
    (key) => {
      expect(permitted({ ...approval, [key]: false }, "AM", now)).toBe(false);
    },
  );
  it("requires current effective dates and warning", () => {
    expect(permitted({ ...approval, expires: "2026-12-08" }, "AM", now)).toBe(
      false,
    );
    expect(permitted({ ...approval, starts: "2027-01-01" }, "AM", now)).toBe(
      false,
    );
    expect(permitted({ ...approval, warning: "" }, "AM", now)).toBe(false);
  });
  it("forbids UK/EU promotions even when approved", () => {
    for (const kind of ["cashback", "competition"])
      for (const country of ["GB", "FR"])
        expect(
          permitted(
            { ...approval, kind, terms: "Approved campaign terms" },
            country,
            now,
          ),
        ).toBe(false);
  });
  it("requires terms for activity benefits", () => {
    expect(permitted({ ...approval, kind: "cashback" }, "AM", now)).toBe(false);
    expect(
      permitted(
        { ...approval, kind: "cashback", terms: "Approved terms" },
        "AM",
        now,
      ),
    ).toBe(true);
  });
  it("preserves exact referral parameters", () => {
    const url = "https://partner.example/join?ib=abc%2B123&campaign=de-fonde";
    expect(safeHttps(url, ["partner.example"])).toBe(url);
  });
  it.each([
    "http://partner.example",
    "https://partner.example.evil.test",
    "javascript:alert(1)",
    "https://user:pass@partner.example",
  ])("rejects unsafe destination %s", (url) =>
    expect(safeHttps(url, ["partner.example"])).toBeNull(),
  );
});
describe("subscription validation", () => {
  it("normalizes addresses", () =>
    expect(emailSchema.parse("  Hello@EXAMPLE.com ")).toBe(
      "hello@example.com",
    ));
  it("requires explicit consent and bot token", () => {
    expect(
      subscriptionSchema.safeParse({
        email: "a@example.com",
        consent: false,
        token: "a",
      }).success,
    ).toBe(false);
    expect(
      subscriptionSchema.safeParse({
        email: "a@example.com",
        consent: true,
        token: "",
      }).success,
    ).toBe(false);
  });
  it("rejects invalid and overlong email", () => {
    expect(emailSchema.safeParse("not-an-email").success).toBe(false);
    expect(
      emailSchema.safeParse("a".repeat(255) + "@example.com").success,
    ).toBe(false);
  });
});
