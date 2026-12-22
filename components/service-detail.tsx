import { CommercialPage, MarketDisclaimer } from "./document-update";
import { TelegramLink } from "./telegram-link";
import Link from "next/link";
import { services } from "@/content/site";
import { published } from "@/lib/content";
import { Utilities, Competitions } from "./editorial";
import { Hero, CommunityLink, EmptyState } from "./site";
export async function ServiceDetail({ slug }: { slug: string }) {
  if (["trading-cashbacks", "competitions-rewards"].includes(slug)) return <CommercialPage cashback={slug === "trading-cashbacks"} />;
  const service = services.find((s) => s.slug === slug)!;
  const row = ["trading-cashbacks", "competitions-rewards"].includes(slug)
    ? undefined
    : (await published("services")).find((r) => r.slug === slug);
  const items = Array.isArray(row?.data.items)
    ? row.data.items.filter(
        (x): x is [string, string] =>
          Array.isArray(x) &&
          x.length === 2 &&
          x.every((v) => typeof v === "string"),
      )
    : service.items;
  return (
    <>
      <Hero
        title={row?.title || service.title}
        description={row?.description || service.description}
      />
      <section className="page-content">
        {slug === "market-analysis" && <MarketDisclaimer />}
        {slug === "trading-cashbacks" ? (
          <div className="detail-grid">
            <article className="navy-card">
              <p className="eyebrow">FxPro client benefit</p>
              <h2>Pending approval.</h2>
              <p>
                No cashback programme is currently available. Proposed terms
                remain under review and are not an active offer.
              </p>
              <hr />
              <h3>Eligibility comes first.</h3>
              <p>
                Broker approval, permitted countries, eligible instruments,
                calculation rules and payout terms must be confirmed before
                publication.
              </p>
              <Link className="button outline" href="/partners/fxpro">
                View FxPro partner →
              </Link>
            </article>
            <article className="detail-panel">
              <p className="eyebrow">How it works</p>
              <h2>A proposed workflow.</h2>
              <p>
                This process is unavailable until the programme is approved.
              </p>
              <ol className="steps">
                {[
                  [
                    "Register through our referral",
                    "Only an approved referral destination can be used once registration is available.",
                  ],
                  [
                    "Meet monthly eligibility",
                    "Any conditions will be published with approved terms. Do not trade solely to qualify for rewards.",
                  ],
                  [
                    "Open a Discord support ticket",
                    "Support can explain availability and, once approved, check eligibility.",
                  ],
                ].map(([title, text]) => (
                  <li key={title}>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </li>
                ))}
              </ol>
              <CommunityLink kind="support">Open support ticket</CommunityLink>
            </article>
          </div>
        ) : (
          <>
            <div className="detail-grid">
              <article className="navy-card">
                <p className="eyebrow">Beyond trading</p>
                <h2>
                  {typeof row?.data.intro === "string"
                    ? row.data.intro
                    : service.intro}
                </h2>
                <p>{row?.description || service.description}</p>
                {slug === "community-of-traders" ? (
                  <TelegramLink>Telegram Channel</TelegramLink>
                ) : (
                  <CommunityLink
                    kind={slug === "market-analysis" ? "analysis" : "community"}
                  >
                    {slug === "market-analysis"
                      ? "Access market analysis"
                      : "Discover the community"}
                  </CommunityLink>
                )}
              </article>
              <article className="detail-panel">
                <p className="eyebrow">Explore the service</p>
                {items.map(([title, text]) => (
                  <section className="detail-item" key={title}>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </section>
                ))}
                {slug === "community-of-traders" && (
                  <CommunityLink kind="support">
                    Open support ticket
                  </CommunityLink>
                )}
              </article>
            </div>
            {slug === "competitions-rewards" && <Competitions />}
            {slug === "trading-utilities" && (
              <>
                <h2 className="catalogue-title">Available utilities</h2>
                <Utilities />
              </>
            )}
            {slug === "market-analysis" && (
              <>
                {Array.isArray(row?.data.briefings) &&
                row.data.briefings.length > 0 ? (
                  <div className="information-grid">
                    {row.data.briefings.map((briefing, i) => {
                      if (!briefing || typeof briefing !== "object")
                        return null;
                      const b = briefing as Record<string, unknown>;
                      if (
                        typeof b.title !== "string" ||
                        typeof b.body !== "string" ||
                        typeof b.publishedAt !== "string" ||
                        !Number.isFinite(Date.parse(b.publishedAt))
                      )
                        return null;
                      return (
                        <article className="information-card" key={i}>
                          <h3>{b.title}</h3>
                          <time dateTime={b.publishedAt}>
                            {new Date(b.publishedAt)
                              .toISOString()
                              .slice(0, 16)
                              .replace("T", " ")}{" "}
                            UTC
                          </time>
                          <p>{b.body}</p>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState title="Market briefings will appear here">
                    No editorial briefings or dated economic calendar entries
                    have been published yet. Educational commentary will include
                    publication timestamps when available.
                  </EmptyState>
                )}
                <p className="risk-note">
                  Educational information only, not personalised investment
                  advice. Capital is at risk. Past performance is not a reliable
                  indicator of future results.
                </p>
              </>
            )}
          </>
        )}
      </section>
    </>
  );
}
