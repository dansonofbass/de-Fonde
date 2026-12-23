import { z } from "zod";
export const emailSchema = z.string().trim().toLowerCase().email().max(254);
export const subscriptionSchema = z.object({
  email: emailSchema,
  consent: z.literal(true),
  resubscribe: z.boolean().optional(),
  token: z.string().min(1).max(2048),
});
export type Approval = {
  entity: string;
  approvalReference: string;
  published: boolean;
  approved: boolean;
  legalApproved: boolean;
  countries: string[];
  starts: string;
  expires: string;
  warning: string;
  lossSentence?: string;
  terms?: string;
  kind?: string;
};
export function permitted(
  a: Approval | undefined,
  country: string,
  now = new Date(),
  includeUpcoming = false,
) {
  return Boolean(
    a &&
    a.published &&
    a.approved &&
    a.legalApproved &&
    a.entity.trim() &&
    a.approvalReference.trim() &&
    a.countries.includes(country) &&
    a.warning.trim() &&
    Number.isFinite(Date.parse(a.starts)) &&
    Date.parse(a.starts) < Date.parse(a.expires) &&
    (includeUpcoming || Date.parse(a.starts) <= now.getTime()) &&
    Date.parse(a.expires) > now.getTime() &&
    (!["cashback", "competition"].includes(a.kind || "") ||
      (a.terms &&
        ![
          "GB",
          "UK",
          "EU",
          "AT",
          "BE",
          "BG",
          "HR",
          "CY",
          "CZ",
          "DK",
          "EE",
          "FI",
          "FR",
          "DE",
          "GR",
          "HU",
          "IE",
          "IT",
          "LV",
          "LT",
          "LU",
          "MT",
          "NL",
          "PL",
          "PT",
          "RO",
          "SK",
          "SI",
          "ES",
          "SE",
        ].includes(country))),
  );
}
const euCountries = [
  "AT",
  "BE",
  "BG",
  "HR",
  "CY",
  "CZ",
  "DK",
  "EE",
  "FI",
  "FR",
  "DE",
  "GR",
  "HU",
  "IE",
  "IT",
  "LV",
  "LT",
  "LU",
  "MT",
  "NL",
  "PL",
  "PT",
  "RO",
  "SK",
  "SI",
  "ES",
  "SE",
];
export function warningApplies(
  w: { entity: string; countries: string[]; region: string },
  country: string,
  entity: string,
) {
  if (w.entity !== entity || !w.countries.includes(country)) return false;
  if (country === "GB") return w.region === "UK";
  if (euCountries.includes(country)) return w.region === "EU";
  return w.region === "SCB" || w.region === "OTHER";
}
