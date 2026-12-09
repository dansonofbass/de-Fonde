import { approvedReferral, requestCountry } from "@/lib/referrals";
import { ArrowRight } from "lucide-react";
import { ReferralLink } from "./referral-link";
import Image from "next/image";
import { publishedCurrent } from "@/lib/content";
export async function PartnerLogo({
  slug = "fxpro",
  width = 136,
}: {
  slug?: string;
  width?: number;
}) {
  const ref = await approvedReferral(slug, await requestCountry());
  const image = (
    <Image
      src="/images/partners/FxPro_Partner_logo-2.png"
      alt="FxPro Partner"
      width={width}
      height={width}
      loading="eager"
    />
  );
  return ref ? (
    <ReferralLink className="partner-logo-link" href={ref.url} slug={slug}>
      {image}
    </ReferralLink>
  ) : (
    image
  );
}
export async function FooterWarnings() {
  if (
    process.env.LAUNCH_APPROVED !== "true" ||
    process.env.LEGAL_REVIEW_APPROVED !== "true"
  )
    return null;
  const country = await requestCountry();
  if (!country) return null;
  const partners = await publishedCurrent("partners");
  const refs = await Promise.all(
    partners.map((p) => approvedReferral(p.slug, country)),
  );
  return (
    <>
      {refs.map((ref) =>
        ref ? (
          <p className="risk-note" key={ref.partner.slug}>
            {ref.partner.title}: {ref.warning.text}{" "}
            {ref.lossSentence && <strong>{ref.lossSentence}</strong>}
          </p>
        ) : null,
      )}
    </>
  );
}
export async function Promotion({ slug }: { slug: string }) {
  const ref = await approvedReferral(slug, await requestCountry());
  if (!ref) return null;
  return (
    <section className="promotion">
      <ReferralLink href={ref.url} slug={slug}>
        Open an {ref.partner.title} Account <ArrowRight size={17} />
      </ReferralLink>
      <p className="disclosure">
        We may earn a commission from this referral at no extra cost to you.
      </p>
      <p className="risk-note">
        {ref.warning.text}{" "}
        {ref.lossSentence && <strong>{ref.lossSentence}</strong>}
      </p>
    </section>
  );
}
export async function PartnerNotice({ slug }: { slug: string }) {
  const ref = await approvedReferral(slug, await requestCountry());
  if (!ref) return null;
  return (
    <aside>
      <p className="disclosure">
        Affiliate link: we may earn a commission from your referral at no extra
        cost to you.
      </p>
      <p className="risk-note">
        {ref.warning.text}{" "}
        {ref.lossSentence && <strong>{ref.lossSentence}</strong>}
      </p>
    </aside>
  );
}
