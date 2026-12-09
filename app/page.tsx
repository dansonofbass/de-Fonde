import { PartnerLogo, PartnerNotice } from "@/components/promotion";
import Link from "next/link";
import {
  Hero,
  Newsletter,
  SectionHeading,
  ServiceCards,
} from "@/components/site";
import { Testimonials } from "@/components/editorial";
export const metadata = { alternates: { canonical: "/" } };
export default function Home() {
  return (
    <>
      <Hero
        home
        eyebrow="Beyond Trading."
        title="A Better Way to Experience Trading."
        description="Discover trading benefits, market insights, useful tools and a supportive community — all in one place."
      />
      <div className="hero-newsletter">
        <Newsletter />
      </div>
      <section className="partner-strip">
        <SectionHeading title="Our Partner">
          An independent community. A trusted connection.
          <br />
          <Link href="/partners">Explore our brokerage partner →</Link>
        </SectionHeading>
        <div className="partner-name">
          <PartnerLogo />
        </div>
      </section>
      <PartnerNotice slug="fxpro" />
      <section className="services-section">
        <SectionHeading title="What We Offer">
          A complete trading hub with insights, tools,
          <br />
          and a community that trades together.
        </SectionHeading>
        <ServiceCards />
      </section>
      <section className="testimonials-section">
        <SectionHeading title="Trusted by Traders">
          Real experiences from our community.
        </SectionHeading>
        <Testimonials />
      </section>
      <Newsletter banner />
    </>
  );
}
