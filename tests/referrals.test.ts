import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
const mocks = vi.hoisted(() => ({ published: vi.fn(), headers: vi.fn() }));
vi.mock("next/headers", () => ({ headers: mocks.headers }));
vi.mock("@/lib/content", async (original) => ({
  ...(await original<typeof import("../lib/content")>()),
  publishedCurrent: mocks.published,
}));
import {
  approvedReferral,
  approvedCampaigns,
  requestCountry,
} from "../lib/referrals";
it("preserves the owner-supplied partner identifier while requiring hostname and launch approval", async () => {
  vi.stubEnv(
    "FXPRO_REFERRAL_URL",
    "https://direct-fxpro.com/en/partner/55008358",
  );
  expect(await approvedReferral("fxpro", "AM")).toBeNull();
  // Test-only approval: does not assert real-world ownership of the hostname.
  vi.stubEnv("PARTNER_APPROVED_HOSTS", "direct-fxpro.com");
  expect((await approvedReferral("fxpro", "AM"))?.url).toBe(
    "https://direct-fxpro.com/en/partner/55008358",
  );
  vi.stubEnv("LAUNCH_APPROVED", "false");
  expect(await approvedReferral("fxpro", "AM")).toBeNull();
});
const approval = {
  entity: "test-entity",
  approvalReference: "written-test-approval",
  published: true,
  approved: true,
  legalApproved: true,
  countries: ["AM", "FR", "GB"],
  starts: "2026-12-01T00:00:00Z",
  expires: "2027-02-01T00:00:00Z",
  warning: "Capital is at risk.",
  kind: "partner",
};
let partner: Record<string, unknown>;
let warning: Record<string, unknown>;
let campaigns: Record<string, unknown>[];
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-09T00:00:00Z"));
  vi.stubEnv("LEGAL_REVIEW_APPROVED", "true");
  vi.stubEnv("LAUNCH_APPROVED", "true");
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv(
    "FXPRO_REFERRAL_URL",
    "https://approved.example/join?ib=de%2Bfonde&campaign=one",
  );
  vi.stubEnv("PARTNER_APPROVED_HOSTS", "approved.example");
  partner = {
    slug: "fxpro",
    data: { approval: { ...approval }, warningSlug: "other" },
  };
  warning = {
    slug: "other",
    data: {
      entity: "test-entity",
      countries: ["AM"],
      region: "OTHER",
      text: "Trade Responsibly: Capital is at risk.",
      effective: "2026-12-01T00:00:00Z",
      review: "2027-02-01T00:00:00Z",
      approved: true,
    },
  };
  campaigns = [];
  mocks.headers.mockResolvedValue(new Headers({ "x-vercel-ip-country": "AM" }));
  mocks.published.mockImplementation(async (table) =>
    table === "partners"
      ? [partner]
      : table === "jurisdiction_warnings"
        ? [warning]
        : campaigns,
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});
describe("server referral gates", () => {
  it("returns the exact approved URL with tracking parameters", async () =>
    expect((await approvedReferral("fxpro", "AM"))?.url).toBe(
      "https://approved.example/join?ib=de%2Bfonde&campaign=one",
    ));
  it("ignores country headers outside trusted hosting", async () => {
    vi.stubEnv("VERCEL", "");
    expect(await requestCountry()).toBe("");
  });
  it("requires all configured approvals, country and destination host", async () => {
    expect(await approvedReferral("fxpro", "US")).toBeNull();
    vi.stubEnv("PARTNER_APPROVED_HOSTS", "different.example");
    expect(await approvedReferral("fxpro", "AM")).toBeNull();
    vi.stubEnv("PARTNER_APPROVED_HOSTS", "approved.example");
    vi.stubEnv("LEGAL_REVIEW_APPROVED", "false");
    expect(await approvedReferral("fxpro", "AM")).toBeNull();
  });
  it("suppresses expired warnings and percentages missing for EU", async () => {
    warning.data = {
      ...(warning.data as object),
      review: "2026-12-08T00:00:00Z",
    };
    expect(await approvedReferral("fxpro", "AM")).toBeNull();
    warning.data = {
      ...(warning.data as object),
      review: "2027-02-01T00:00:00Z",
      region: "EU",
    };
    expect(await approvedReferral("fxpro", "AM")).toBeNull();
  });
  it("blocks excessively long warning review periods", async () => {
    warning.data = {
      ...(warning.data as object),
      review: "2028-01-01T00:00:00Z",
    };
    expect(await approvedReferral("fxpro", "AM")).toBeNull();
  });
  it("reads revocations fresh without a stale editorial cache", async () => {
    expect(await approvedReferral("fxpro", "AM")).not.toBeNull();
    partner.data = {
      approval: { ...approval, approved: false },
      warningSlug: "other",
    };
    expect(await approvedReferral("fxpro", "AM")).toBeNull();
  });
  it("allows approved upcoming campaign information but blocks EU/UK promotions", async () => {
    campaigns = [
      {
        slug: "event",
        data: {
          rules: "Full approved test competition rules and conditions.",
          eligibility: "Explicit approved test eligibility.",
          approval: {
            ...approval,
            kind: "competition",
            starts: "2027-01-01T00:00:00Z",
            terms: "Approved campaign terms",
          },
          warningSlug: "other",
        },
      },
    ];
    expect(await approvedCampaigns()).toHaveLength(1);
    mocks.headers.mockResolvedValue(
      new Headers({ "x-vercel-ip-country": "FR" }),
    );
    expect(await approvedCampaigns()).toHaveLength(0);
    mocks.headers.mockResolvedValue(
      new Headers({ "x-vercel-ip-country": "GB" }),
    );
    expect(await approvedCampaigns()).toHaveLength(0);
  });
  it("requires the warning to match both country and broker entity", async () => {
    expect(await approvedReferral("fxpro", "GB")).toBeNull();
    warning.data = { ...(warning.data as object), entity: "different-entity" };
    expect(await approvedReferral("fxpro", "AM")).toBeNull();
  });
});
