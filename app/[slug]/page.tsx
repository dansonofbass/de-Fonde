import { notFound } from "next/navigation";
import {
  Hero,
  ServiceCards,
  Newsletter,
  InformationCards,
  CommunityLink,
} from "@/components/site";
import { legal, type LegalKey } from "@/content/site";
import { Partners } from "@/components/editorial";
const pages: Record<string, [string, string]> = {
  "what-we-do": [
    "What We Do",
    "A complete trading hub with insights, tools and a community that trades together.",
  ],
  partners: [
    "Partners",
    "Connecting our independent community with brokerage partners.",
  ],
  newsletter: [
    "Newsletter",
    "A little perspective. A stronger connection. Stay beyond the markets with de Fønde.",
  ],
  about: [
    "About Us",
    "Beyond Trading. A community built around the people behind every trading journey.",
  ],
};
export function generateStaticParams() {
  return [...Object.keys(pages), ...Object.keys(legal)].map((slug) => ({
    slug,
  }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = pages[slug];
  const l = legal[slug as LegalKey];
  return {
    title: item?.[0] || l?.title || "Page not found",
    description: item?.[1] || `Read the de Fønde ${l?.title || "information"}.`,
    alternates: { canonical: `/${slug}` },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const l = legal[slug as LegalKey];
  if (l)
    return (
      <article className="legal-page">
        <p className="eyebrow">Transparency matters</p>
        <h1>{l.title}</h1>
        <div className="legal-notice">
          Legal draft · Pending operator details and professional review. Not
          approved for production publication.
        </div>
        {l.sections.map(([title, text]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
        <p className="muted">Policy version: 2026-12-09-draft</p>
      </article>
    );
  const p = pages[slug];
  if (!p) notFound();
  return (
    <>
      <Hero title={p[0]} description={p[1]} />
      {slug === "what-we-do" && (
        <section className="page-content">
          <ServiceCards />
        </section>
      )}
      {slug === "newsletter" && (
        <>
          <Newsletter />
          <InformationCards
            items={[
              [
                "Market insights",
                "Context and educational perspectives on what is moving the markets.",
              ],
              [
                "Community updates",
                "News, resources and conversations from the de Fønde community.",
              ],
              [
                "Partner announcements",
                "Approved factual updates. Broker promotional emails are disabled pending explicit compliance approval.",
              ],
            ]}
          />
        </>
      )}
      {slug === "about" && (
        <section className="page-content about-content">
          <p className="eyebrow">Beyond Trading.</p>
          <h2>
            More than a platform.
            <br />A sense of belonging.
          </h2>
          <p>
            de Fønde is an independent trading affiliate and community hub
            created to bring traders together through market insights, trading
            resources and meaningful community experiences.
          </p>
          <p>
            Our mission is to provide value beyond the trading platform itself,
            connecting people with useful tools, thoughtful perspectives and a
            supportive community throughout their journey.
          </p>
          <InformationCards
            items={[
              [
                "Clarity",
                "Useful information, open communication and a clear view of the risks.",
              ],
              [
                "Independence",
                "Our own community identity, with transparent partner relationships.",
              ],
              [
                "Connection",
                "A place to exchange ideas, ask questions and keep learning.",
              ],
            ]}
          />
          <CommunityLink />
        </section>
      )}
      {slug === "partners" && (
        <section className="page-content">
          <Partners />
        </section>
      )}
    </>
  );
}
