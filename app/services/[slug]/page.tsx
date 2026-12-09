import { published } from "@/lib/content";
import { Utilities, Competitions } from "@/components/editorial";
import { notFound } from "next/navigation";
import { services } from "@/content/site";
import {
  Hero,
  InformationCards,
  CommunityLink,
  EmptyState,
} from "@/components/site";
export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = services.find((s) => s.slug === slug);
  return {
    title: s?.title,
    description: s?.description,
    alternates: { canonical: `/services/${slug}` },
  };
}
export default async function Service({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = services.find((s) => s.slug === slug);
  if (!s) notFound();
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
    : s.items;
  return (
    <>
      <Hero
        title={row?.title || s.title}
        description={row?.description || s.description}
      />
      <section className="page-content">
        <h2>
          {typeof row?.data.intro === "string" ? row.data.intro : s.intro}
        </h2>
        {slug !== "competitions-rewards" && <InformationCards items={items} />}
        {slug === "trading-cashbacks" && (
          <EmptyState title="No cashback programme is currently available">
            We do not offer registration cashback. Any future activity-based
            programme requires written approval, permitted countries, effective
            dates and full conditions before publication.
          </EmptyState>
        )}
        {slug === "trading-utilities" && <Utilities />}
        {slug === "competitions-rewards" && <Competitions />}
        {slug === "market-analysis" && (
          <>
            <p className="risk-note">
              Educational information only. Capital is at risk. Past performance
              is not a reliable indicator of future results.
            </p>
            <CommunityLink kind="analysis">
              Access Market Analysis
            </CommunityLink>
          </>
        )}
        {slug === "community-of-traders" && (
          <div className="community-panel">
            <div>
              <h3>Join Our Discord Community</h3>
              <p>Share ideas, connect with other traders and keep learning.</p>
            </div>
            <CommunityLink>Join Our Discord</CommunityLink>
          </div>
        )}
        {slug === "competitions-rewards" && <CommunityLink />}
        {slug === "trading-cashbacks" && (
          <CommunityLink kind="support">Contact Support</CommunityLink>
        )}
      </section>
    </>
  );
}
