import Link from "next/link";
import { published } from "@/lib/content";
import { approvedCampaigns } from "@/lib/referrals";
import { safeHttps } from "@/lib/config";
import { EmptyState } from "./site";
import { PartnerLogo } from "./promotion";
import { PartnerVideo } from "./partner-video";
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
    <p className="testimonial-pending">
      Member testimonials will be added as verified feedback becomes available.
    </p>
  );
}
export async function Partners() {
  return (
    <article className="partner-index-card">
      <div>
        <p className="eyebrow">Our brokerage partner</p>
        <PartnerLogo width={136} />
        <h2>FxPro</h2>
        <p>
          Explore our partner relationship, availability and eligibility
          details.
        </p>
        <Link className="button outline" href="/partners/fxpro">
          View partner →
        </Link>
      </div>
      <PartnerVideo />
    </article>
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
          <dl>
            {["platform", "licensing", "price"].map((key) =>
              typeof r.data[key] === "string" ? (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{String(r.data[key])}</dd>
                </div>
              ) : null,
            )}
          </dl>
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
                    {Array.isArray(r.data.prizes) && (
                      <>
                        <h4>Approved prizes</h4>
                        <ul>
                          {r.data.prizes.map((prize, i) => (
                            <li key={i}>{String(prize)}</li>
                          ))}
                        </ul>
                      </>
                    )}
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
                    ? "The next challenge awaits."
                    : "More to come"
                }
              >
                {index === 0
                  ? "There are currently no competitions open for entry. Stay connected with our community for upcoming announcements."
                  : "Approved upcoming events will appear here with dates, full rules and eligibility."}
              </EmptyState>
            )}
          </section>
        );
      })}
    </>
  );
}
