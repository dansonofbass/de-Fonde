import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { sameOrigin, rateLimit, rateKey } from "@/lib/security";
import { approvedReferral, requestCountry } from "@/lib/referrals";
import { db } from "@/lib/db";
export async function POST(req: Request) {
  if (
    !sameOrigin(req) ||
    (await cookies()).get("referral-consent")?.value !== "yes"
  )
    return new NextResponse(null, { status: 403 });
  try {
    const { slug } = z
      .object({ slug: z.string().regex(/^[a-z0-9-]{1,100}$/) })
      .parse(await req.json());
    const country = await requestCountry();
    if (
      !(await approvedReferral(slug, country)) ||
      !(await rateLimit(rateKey(req, "referral"), 20))
    )
      return new NextResponse(null, { status: 403 });
    const { error } = await db()
      .from("affiliate_events")
      .insert({ partner_slug: slug, country });
    if (error) throw error;
    return new NextResponse(null, { status: 204 });
  } catch {
    return new NextResponse(null, { status: 503 });
  }
}
