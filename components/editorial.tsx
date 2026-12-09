import Link from "next/link";
import { published } from "@/lib/content";
import { approvedCampaigns } from "@/lib/referrals";
import { safeHttps } from "@/lib/config";
import { EmptyState } from "./site";
import { PartnerLogo, Promotion } from "./promotion";
export async function Testimonials() {
  const reviews = (await published("testimonials")).filter(
    (r) =>
      r.data.approved === true &&
      typeof r.data.author === "string" &&
      typeof r.data.permissionReference === "string" &&
      r.data.permissionReference.length > 0,
  );
  return reviews.length ? (
    <div className="information-grid">
      {reviews.map((r) => (
        <figure className="information-card" key={r.id}>
          <blockquote>{r.description}</blockquote>
          <figcaption>{String(r.data.author)}</figcaption>
        </figure>
      ))}
    </div>
  ) : (
    <EmptyState title="A community built on trust">
      Member stories will be shared here once we have permission to publish
      them. No reviews have been published yet.
    </EmptyState>
  );
}
export async function Partners() {
  const rows = await published("partners");
  const partners = rows.length
    ? rows
    : [
        {
          id: "fxpro",
          slug: "fxpro",
          title: "FxPro",
          description:
            "Broker services, platforms, instruments and account availability depend on the relevant FxPro entity and your country of residence.",
          data: {},
        },
      ];
  return (
    <>
      {partners.map((p) => (
        <article className="partner-detail" key={p.id}>
          {p.slug === "fxpro" ? (
            <PartnerLogo width={210} />
          ) : (
            <div className="partner-placeholder">{p.title}</div>
          )}
          <div>
            <p className="eyebrow">Our brokerage partner</p>
            <h2>{p.title}</h2>
            <p>{p.description}</p>
            {(["platforms", "instruments", "benefits"] as const).map((k) => {
              const values = (p.data as Record<string, unknown>)[k];
              return Array.isArray(values) && values.length > 0 ? (
                <section key={k}>
                  <h3>
                    {k === "benefits"
                      ? "Partner benefits"
                      : k[0].toUpperCase() + k.slice(1)}
                  </h3>
                  <ul>
                    {values.map((v, i) => (
                      <li key={i}>{String(v)}</li>
                    ))}
                  </ul>
                </section>
              ) : null;
            })}
            <Promotion slug={p.slug} />
            {!rows.length && (
              <EmptyState title="Partner registration is not available yet">
                Approved broker details, referral links and current
                jurisdiction-specific risk warnings are required before
                registration opens.
              </EmptyState>
            )}
          </div>
        </article>
      ))}
      <p className="disclosure">
        Affiliate disclosure: we may earn a commission from approved partner
        referrals at no extra cost to you. Capital is at risk.
      </p>
    </>
  );
}
export async function Utilities() {
  const rows = (await published("utilities")).filter((r) =>
    safeHttps(typeof r.data.url === "string" ? r.data.url : undefined),
  );
  return rows.length ? (
    <div className="information-grid">
      {rows.map((r) => (
        <article className="information-card" key={r.id}>
          <p className="eyebrow">{String(r.data.category || "Resource")}</p>
          <h3>{r.title}</h3>
          <p>{r.description}</p>
          <a
            className="button outline"
            href={String(r.data.url)}
            rel="noopener noreferrer"
          >
            {String(r.data.linkLabel || "Access resource")}
          </a>
        </article>
      ))}
    </div>
  ) : (
    <EmptyState title="Our utility catalogue is taking shape">
      No tools are currently available for download or purchase. Approved
      resources will be listed here with clear descriptions and access details.
    </EmptyState>
  );
}
export async function Competitions() {
  const rows = await approvedCampaigns();
  return (
    <>
      {["Active competitions", "Upcoming events"].map((heading, index) => {
        const filtered = rows.filter((r) =>
          index === 0
            ? Date.parse(
                String((r.data.approval as Record<string, unknown>).starts),
              ) <= Date.now()
            : Date.parse(
                String((r.data.approval as Record<string, unknown>).starts),
              ) > Date.now(),
        );
        return (
          <section key={heading}>
            <h2>{heading}</h2>
            {filtered.length ? (
              <div className="information-grid">
                {filtered.map((r) => (
                  <article className="information-card" key={r.id}>
                    <h3>{r.title}</h3>
                    <p>{r.description}</p>
                    <h4>Eligibility</h4>
                    <p>{String(r.data.eligibility)}</p>
                    <h4>Rules & terms</h4>
                    <p style={{ whiteSpace: "pre-wrap" }}>
                      {String(r.data.rules)}
                    </p>
                    <p style={{ whiteSpace: "pre-wrap" }}>
                      {String(
                        (r.data.approval as Record<string, unknown>).terms,
                      )}
                    </p>
                    <p>
                      {String(
                        (r.data.approval as Record<string, unknown>).starts,
                      )}{" "}
                      ?{" "}
                      {String(
                        (r.data.approval as Record<string, unknown>).expires,
                      )}
                    </p>
                    <p className="risk-note">
                      {String(r.data.publicWarning)}{" "}
                      {typeof r.data.publicLossSentence === "string" && (
                        <strong>{r.data.publicLossSentence}</strong>
                      )}
                    </p>
                    <Link href="/risk-disclosure">
                      Read the risk disclosure
                    </Link>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState
                title={
                  index === 0
                    ? "No competitions open for entry"
                    : "More to come"
                }
              >
                {index === 0
                  ? "There are no approved competitions available in your country."
                  : "Approved upcoming events will appear here with dates, full rules and eligibility."}
              </EmptyState>
            )}
          </section>
        );
      })}
    </>
  );
}
