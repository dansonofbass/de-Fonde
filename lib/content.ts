import "server-only";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { db } from "./db";
import { configured } from "./config";
export const tables = [
  "partners",
  "services",
  "competitions",
  "testimonials",
  "utilities",
  "site_settings",
  "jurisdiction_warnings",
] as const;
export type ContentTable = (typeof tables)[number];
export const approvalSchema = z.object({
  entity: z.string().min(1).max(200),
  approvalReference: z.string().min(1).max(300),
  published: z.boolean(),
  approved: z.boolean(),
  legalApproved: z.boolean(),
  countries: z.array(z.string().regex(/^[A-Z]{2}$/)).min(1),
  starts: z.iso.datetime(),
  expires: z.iso.datetime(),
  warning: z.string().min(10).max(3000),
  lossSentence: z.string().max(500).optional(),
  terms: z.string().max(6000).optional(),
  kind: z.enum(["partner", "cashback", "competition"]).optional(),
});
export const warningSchema = z
  .object({
    entity: z.string().min(1).max(200),
    countries: z.array(z.string().regex(/^[A-Z]{2}$/)).min(1),
    region: z.enum(["UK", "EU", "SCB", "OTHER"]),
    text: z.string().min(10).max(3000),
    percentage: z.number().min(0).max(100).optional(),
    effective: z.iso.datetime(),
    review: z.iso.datetime(),
    approved: z.boolean(),
  })
  .superRefine((v, c) => {
    if (v.region !== "OTHER" && v.percentage === undefined)
      c.addIssue({
        code: "custom",
        message: "Retail-loss percentage required",
        path: ["percentage"],
      });
  });
const dataSchemas = {
  partners: z.object({
    platforms: z.array(z.string().max(200)).default([]),
    instruments: z.array(z.string().max(200)).default([]),
    benefits: z.array(z.string().max(400)).default([]),
    warningSlug: z.string().max(100).optional(),
    approval: approvalSchema.optional(),
  }),
  services: z.object({
    briefings: z
      .array(
        z.object({
          title: z.string().max(160),
          body: z.string().max(6000),
          publishedAt: z.iso.datetime(),
        }),
      )
      .max(30)
      .optional(),
    intro: z.string().max(600).optional(),
    items: z
      .array(z.tuple([z.string().max(100), z.string().max(1000)]))
      .max(12)
      .optional(),
  }),
  competitions: z.object({
    category: z.enum(["trading", "predictions", "community", "achievements"]).optional(),
    eventStatus: z.enum(["draft", "upcoming", "active", "completed", "cancelled"]).optional(),
    registrationStatus: z.enum(["closed", "upcoming", "open"]).optional(),
    registrationStarts: z.iso.datetime().optional(),
    registrationEnds: z.iso.datetime().optional(),
    schedule: z.string().max(6000).optional(),
    announcementUrl: z.url().refine(v => v.startsWith("https://")).optional(),
    prizes: z.array(z.string().max(500)).max(20).optional(),
    approval: approvalSchema,
    warningSlug: z.string().min(1),
    rules: z.string().min(30).max(6000),
    eligibility: z.string().min(10).max(2000),
  }),
  testimonials: z.object({
    author: z.string().min(1).max(100),
    permissionReference: z.string().min(1).max(200),
    approved: z.boolean(),
  }),
  utilities: z.object({
    category: z.string().max(100),
    platform: z.string().max(200).optional(),
    licensing: z.string().max(500).optional(),
    price: z.string().max(100).optional(),
    url: z.url().refine((v) => v.startsWith("https://")),
    linkLabel: z.string().max(50),
  }),
  site_settings: z.object({
    legalDetails: z.record(z.string(), z.string().max(3000)).optional(),
    cashbackProgramme: z.object({
      status: z.enum(["draft", "unavailable", "approved", "expired"]),
      percentage: z.number().min(0).max(100),
      monthlyNotionalVolume: z.number().nonnegative(),
      eligibleCosts: z.array(z.string()),
      eligibleInstruments: z.array(z.string()),
      depositConditions: z.string(),
      calculationMethod: z.string(),
      eligibilityVerification: z.string(),
      paymentTerms: z.string(),
      rules: z.string(),
      approval: approvalSchema.optional(),
    }).optional(),
    url: z
      .url()
      .refine((v) => v.startsWith("https://"))
      .optional(),
    value: z.string().max(3000).optional(),
  }),
  jurisdiction_warnings: warningSchema,
};
export const recordSchema = z.object({
  id: z.uuid().optional(),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(100),
  title: z.string().trim().min(1).max(160),
  description: z.string().max(6000),
  status: z.enum(["draft", "published"]),
  data: z.record(z.string(), z.unknown()),
});
export function parseRecord(table: ContentTable, input: unknown) {
  const r = recordSchema.parse(input);
  // Incomplete configurations are useful drafts; validate the full schema on publish.
  if (r.status === "draft") return r;
  const data = dataSchemas[table].parse(r.data);
  if (
    r.status === "published" &&
    table === "testimonials" &&
    !("approved" in data && data.approved)
  )
    throw new Error("Testimonial approval required");
  if (
    r.status === "published" &&
    ["partners", "competitions", "jurisdiction_warnings"].includes(table) &&
    process.env.LEGAL_REVIEW_APPROVED !== "true"
  )
    throw new Error("Legal approval is required before publication");
  return { ...r, data };
}
export type ContentRecord = {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: "draft" | "published";
  data: Record<string, unknown>;
};
export const published = unstable_cache(
  async (table: ContentTable): Promise<ContentRecord[]> =>
    publishedCurrent(table),
  ["published-content"],
  { revalidate: 300, tags: ["content"] },
);
export async function publishedCurrent(
  table: ContentTable,
): Promise<ContentRecord[]> {
  if (!configured) return [];
  const { data, error } = await db()
    .from(table)
    .select("id,slug,title,description,status,data")
    .eq("status", "published")
    .order("created_at")
    .limit(100);
  if (error) return [];
  return data || [];
}
