import { TelegramLink } from "@/components/telegram-link";
import Image from "next/image";
import Link from "next/link";
import { ServiceDetail } from "@/components/service-detail";
import { servicePaths } from "@/content/redesign";
import { notFound } from "next/navigation";
import {
  Hero,
  ServiceCards,
  Newsletter,
  InformationCards,
} from "@/components/site";
import { legal, type LegalKey } from "@/content/site";
import { Partners } from "@/components/editorial";
const serviceTitles: Record<string, [string, string]> = {
  cashbacks: [
    "Trading cashbacks",
    "Explore eligible trading rebates through de Føndes.",
  ],
  competitions: [
    "Competitions & rewards",
    "Community events and approved competitions.",
  ],
  "market-analysis": [
    "Market analysis",
    "Educational market perspectives and resources.",
  ],
  community: [
    "Trading community",
    "A supportive space to learn, share ideas and connect.",
  ],
  utilities: [
    "Trading utilities",
    "Useful tools and resources for your trading journey.",
  ],
};
const pages: Record<string, [string, string]> = {
  "what-we-do": [
    "What We Do",
    "A complete trading hub with insights, tools and a community that trades together.",
  ],
  partners: [
    "Partners",
    "Connecting our independent community with brokerage partners.",
  ],
  newsletter: ["Newsletter", "A fresh perspective, straight to your inbox."],
  about: [
    "About Us",
    "A community built around the people behind every trading journey.",
  ],
};
export function generateStaticParams() {
  return [
    ...Object.keys(pages),
    ...Object.keys(legal),
    ...Object.values(servicePaths).map((p) => p.slice(1)),
  ].map((slug) => ({
    slug,
  }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = pages[slug] || serviceTitles[slug];
  const l = legal[slug as LegalKey];
  return {
    title: item?.[0] || l?.title || "Page not found",
    description:
      item?.[1] || `Read the de Føndes ${l?.title || "information"}.`,
    alternates: { canonical: `/${slug}` },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const serviceSlug = Object.keys(servicePaths).find(
    (key) => servicePaths[key] === "/" + slug,
  );
  if (serviceSlug) return <ServiceDetail slug={serviceSlug} />;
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
          <h2>Explore our services</h2>
          <ServiceCards />
          <div className="info-panels">
            <article>
              <h3>One community. One place to connect.</h3>
              <p>
                Market briefings, economic calendar updates, discussions and
                support are brought together in Discord.
              </p>
              <Link href="/community">Discover the community ↗</Link>
            </article>
            <article>
              <h3>Tools built for your trading journey.</h3>
              <p>
                Explore indicators, trade-management utilities and available
                resources.
              </p>
              <Link href="/utilities">Explore utilities →</Link>
            </article>
          </div>
        </section>
      )}
      {slug === "newsletter" && (
        <>
          <Newsletter banner />
          <div className="page-content newsletter-expect">
            <h2>What to expect</h2>
            <InformationCards
              items={[
                [
                  "Market insights",
                  "Context and educational perspectives on what is moving the markets.",
                ],
                [
                  "Community updates",
                  "News, resources and conversations from the de Føndes community.",
                ],
                [
                  "Partner announcements",
                  "Approved factual updates. Broker promotional emails are disabled pending explicit compliance approval.",
                ],
              ]}
            />
          </div>
        </>
      )}
      {slug === "about" && (
        <section className="page-content about-content">
          <div className="detail-grid about-grid">
            <div>
              <p className="eyebrow">Beyond Trading.</p>
              <h2>
                More than a platform.
                <br />A sense of belonging.
              </h2>
              <p>
                de Føndes is an independent trading affiliate and community hub
                created to bring traders together through market insights,
                trading resources and meaningful community experiences.
              </p>
              <p>
                Our mission is to provide value beyond the trading platform
                itself, connecting people with useful tools, thoughtful
                perspectives and a supportive community throughout their
                journey.
              </p>
              <div className="hero-actions">
                <TelegramLink>Telegram Channel</TelegramLink>
                <Link className="button outline" href="/what-we-do">
                  Explore our services →
                </Link>
              </div>
            </div>
            <aside className="navy-card identity-card">
              <p className="eyebrow">Our identity</p>
              <Image
                src="/images/brand/glasslogo.png"
                alt="de Føndes — Beyond Trading."
                width={606}
                height={198}
                sizes="(max-width: 900px) 85vw, 500px"
                unoptimized
              />
              <p>Independent. Connected. Built for traders.</p>
            </aside>
          </div>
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
