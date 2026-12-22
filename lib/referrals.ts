import "server-only";
import { headers } from "next/headers";
import {
  publishedCurrent,
  approvalSchema,
  warningSchema,
  type ContentRecord,
} from "./content";
import { permitted, warningApplies } from "./policy";
import { safeHttps } from "./config";
export async function approvedReferral(slug: string, country: string) {
  if (
    process.env.LEGAL_REVIEW_APPROVED !== "true" ||
    process.env.LAUNCH_APPROVED !== "true"
  )
    return null;
  if (!country) return null;
  const [partners, warnings] = await Promise.all([
    publishedCurrent("partners"),
    publishedCurrent("jurisdiction_warnings"),
  ]);
  const partner = partners.find((p) => p.slug === slug);
  if (!partner) return null;
  const a = approvalSchema.safeParse(partner.data.approval);
  if (!a.success || !permitted(a.data, country)) return null;
  const warning = warnings.find((w) => w.slug === partner.data.warningSlug);
  const w = warningSchema.safeParse(warning?.data);
  if (
    !w.success ||
    !w.data.approved ||
    !warningApplies(w.data, country, a.data.entity) ||
    Date.parse(w.data.effective) > Date.now() ||
    Date.parse(w.data.review) <= Date.now() ||
    Date.parse(w.data.review) - Date.parse(w.data.effective) > 95 * 86400000
  )
    return null;
  const hosts = (process.env.PARTNER_APPROVED_HOSTS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  let refs: Record<string, string> = {};
  try {
    refs = JSON.parse(process.env.PARTNER_REFERRALS_JSON || "{}");
  } catch {
    return null;
  }
  const raw = slug === "fxpro" ? process.env.FXPRO_REFERRAL_URL : refs[slug];
  const url = safeHttps(raw, hosts);
  if (!url) return null;
  return {
    url,
    partner,
    warning: w.data,
    lossSentence:
      w.data.region === "OTHER"
        ? null
        : `${w.data.percentage}% of retail investor accounts lose money when trading CFDs with this provider.`,
  };
}
export async function requestCountry() {
  if (process.env.VERCEL !== "1") return "";
  const h = await headers();
  const country = h.get("x-vercel-ip-country") || "";
  return /^[A-Z]{2}$/.test(country) ? country : "";
}
export async function approvedCampaigns() {
  const country = await requestCountry();
  if (
    !country ||
    process.env.LEGAL_REVIEW_APPROVED !== "true" ||
    process.env.LAUNCH_APPROVED !== "true"
  )
    return [];
  const [rows, warnings] = await Promise.all([
    publishedCurrent("competitions"),
    publishedCurrent("jurisdiction_warnings"),
  ]);
  const result: ContentRecord[] = [];
  for (const row of rows) {
    if (["draft", "completed", "cancelled"].includes(String(row.data.eventStatus))) continue;
    const a = approvalSchema.safeParse(row.data.approval);
    const warning = warnings.find((w) => w.slug === row.data.warningSlug);
    const w = warningSchema.safeParse(warning?.data);
    if (
      a.success &&
      a.data.kind === "competition" &&
      a.data.terms &&
      typeof row.data.rules === "string" &&
      row.data.rules.length >= 30 &&
      typeof row.data.eligibility === "string" &&
      row.data.eligibility.length >= 10 &&
      permitted(a.data, country, new Date(), true) &&
      w.success &&
      w.data.approved &&
      warningApplies(w.data, country, a.data.entity) &&
      Date.parse(w.data.effective) <= Date.now() &&
      Date.parse(w.data.review) > Date.now() &&
      Date.parse(w.data.review) - Date.parse(w.data.effective) <= 95 * 86400000
    )
      result.push({
        ...row,
        data: {
          ...row.data,
          publicWarning: w.data.text,
          publicLossSentence:
            w.data.region === "OTHER"
              ? null
              : `${w.data.percentage}% of retail investor accounts lose money when trading CFDs with this provider.`,
        },
      });
  }
  return result;
}
