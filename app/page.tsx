import { PartnerLogo, PartnerNotice } from "@/components/promotion";
import Link from "next/link";
import {
  Hero,
  Newsletter,
  SectionHeading,
  ServiceCards,
} from "@/components/site";
import { Testimonials } from "@/components/editorial";
import { PartnerVideo } from "@/components/partner-video";
export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  return (
    <>
      <Hero
        home
        eyebrow="Beyond Trading."
        title="A better way to experience trading."
        description="Discover trading benefits, market insights, useful tools and a supportive community — all in one place."
      />
      <section
        className="home-partner-section"
        aria-label="Our brokerage partner"
      >
        <div className="home-partner-copy">
          <p className="eyebrow">Our brokerage partner</p>
          <PartnerLogo width={136} />
          <h2>A transparent partner relationship.</h2>
          <p>
            Explore FxPro partner information, availability and eligibility.
            Broker services depend on your country and the applicable entity.
          </p>
          <Link className="button outline" href="/partners/fxpro">
            View partner →
          </Link>
          <p className="disclosure">
            Independent affiliate, not a broker. We may receive compensation for
            qualifying referrals. Capital is at risk.
          </p>
          <PartnerNotice slug="fxpro" />
        </div>
        <PartnerVideo />
      </section>
      <section className="services-section section" id="services">
        <p className="eyebrow">What we offer</p>
        <SectionHeading title="More than a trading platform.">
          Five ways to make your trading journey more connected.
        </SectionHeading>
        <ServiceCards />
      </section>
      <section className="testimonials-section section">
        <p className="eyebrow">Our community</p>
        <SectionHeading title="Trusted by traders.">
          Real experiences from the people behind the trades.
        </SectionHeading>
        <div className="information-grid">
          {[
            [
              "Cashback",
              "Transparent rewards",
              "Clear conditions and eligibility, when approved benefits become available.",
            ],
            [
              "Support",
              "People you can reach",
              "Access our Discord support and get help with your eligibility questions.",
            ],
            [
              "Community",
              "Built around traders",
              "Join discussions, market updates and community activities.",
            ],
          ].map(([label, title, text]) => (
            <article className="information-card" key={label}>
              <p className="eyebrow">{label}</p>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <Testimonials />
      </section>
      <Newsletter banner />
    </>
  );
}
