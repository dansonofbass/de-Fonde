import Link from "next/link";
import { Hero } from "@/components/site";
import { PartnerLogo, Promotion, PartnerNotice } from "@/components/promotion";
import { approvedReferral, requestCountry } from "@/lib/referrals";
export const metadata = {
  title: "FxPro partner",
  description: "Independent community. Transparent partner relationships.",
  alternates: { canonical: "/partners/fxpro" },
};
export default async function FxPro() {
  const approved = await approvedReferral("fxpro", await requestCountry());
  return (
    <>
      <Hero
        eyebrow="Partners"
        title="Our brokerage partner"
        description="Independent community. Transparent partner relationships."
      />
      <section className="page-content detail-grid">
        <article className="detail-panel">
          <p className="eyebrow">Our brokerage partner</p>
          <PartnerLogo width={180} />
          <hr />
          <h2>Discover FxPro</h2>
          <p>
            {approved?.partner.description ||
              "Broker services, platforms, instruments and account availability depend on the relevant FxPro entity and your country of residence."}
          </p>
          {approved &&
            ["platforms", "instruments", "benefits"].map((key) => {
              const values = approved.partner.data[key];
              return Array.isArray(values) && values.length > 0 ? (
                <section key={key}>
                  <h3>
                    {key === "benefits"
                      ? "Partner benefits"
                      : key[0].toUpperCase() + key.slice(1)}
                  </h3>
                  <ul>
                    {values.map((value, i) => (
                      <li key={i}>{String(value)}</li>
                    ))}
                  </ul>
                </section>
              ) : null;
            })}
          <Promotion slug="fxpro" />
          {!approved && (
            <>
              <button className="button primary" disabled>
                Visit FxPro — unavailable
              </button>
              <p className="muted">
                Partner registration is not available yet. Approved referral
                details and jurisdiction-specific terms are required.
              </p>
            </>
          )}
          <Link className="button outline" href="/cashbacks">
            Cashback eligibility →
          </Link>
        </article>
        <article className="detail-panel silver-panel">
          <p className="eyebrow">Partner information</p>
          <h3>How our relationship works</h3>
          <p>
            de Føndes is an independent affiliate and community, not a broker.
            We may receive compensation for qualifying referrals.
          </p>
          <hr />
          <h3>Availability &amp; risk</h3>
          <p>
            Broker services, trading instruments and account availability depend
            on your country of residence and the applicable FxPro entity.
          </p>
          <hr />
          <p>
            CFDs are complex instruments and come with a high risk of losing
            money rapidly due to leverage. Consider whether you understand how
            CFDs work and whether you can afford the risk of losing your money.
          </p>
          <PartnerNotice slug="fxpro" />
          <Link href="/risk-disclosure">Read the risk disclosure →</Link>
          <br />
          <Link href="/affiliate-disclosure">Affiliate disclosure →</Link>
        </article>
      </section>
    </>
  );
}
