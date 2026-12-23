export const dynamic = "force-dynamic";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db, requireAdmin } from "@/lib/db";
import { tables, type ContentTable } from "@/lib/content";
import { saveRecord, deleteRecord, suppressSubscriber } from "./actions";
import { logout } from "./login/actions";
const templates: Record<ContentTable, unknown> = {
  partners: {
    platforms: [],
    instruments: [],
    benefits: [],
    warningSlug: "",
    approval: {
      entity: "",
      approvalReference: "",
      published: false,
      approved: false,
      legalApproved: false,
      countries: [],
      starts: "",
      expires: "",
      warning: "",
      kind: "partner",
    },
  },
  services: { intro: "", items: [] },
  competitions: {
    approval: {
      entity: "",
      approvalReference: "",
      published: false,
      approved: false,
      legalApproved: false,
      countries: [],
      starts: "",
      expires: "",
      warning: "",
      terms: "",
      kind: "competition",
    },
    warningSlug: "",
    rules: "",
    eligibility: "",
  },
  testimonials: { author: "", permissionReference: "", approved: false },
  utilities: { category: "", url: "", linkLabel: "Access resource" },
  site_settings: { url: "" },
  jurisdiction_warnings: {
    region: "OTHER",
    entity: "",
    countries: [],
    text: "Trade Responsibly: Capital is at risk.",
    effective: "",
    review: "",
    approved: false,
  },
};
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    q?: string;
    page?: string;
    edit?: string;
    message?: string;
  }>;
}) {
  try {
    await requireAdmin();
  } catch {
    redirect("/admin/login");
  }
  const params = await searchParams;
  const tabs = ["overview", "subscribers", ...tables, "referrals", "audit"];
  const tab = tabs.includes(params.tab || "") ? params.tab! : "overview";
  const page = Math.max(1, Math.min(100000, parseInt(params.page || "1") || 1));
  const offset = (page - 1) * 20;
  const client = db();
  const q = (params.q || "").slice(0, 100).replace(/[%_\,()]/g, "");
  let count = 0;
  let records: Record<string, unknown>[] = [];
  let edit: Record<string, unknown> | null = null;
  let stats: Record<string, number> = {};
  if (tab === "overview") {
    const results = await Promise.all(
      ["pending", "subscribed", "unsubscribed"].map(async (status) => {
        const { count, error } = await client
          .from("subscribers")
          .select("id", { count: "exact", head: true })
          .eq("status", status);
        if (error) throw error;
        return [status, count || 0] as const;
      }),
    );
    stats = Object.fromEntries(results);
  } else if (tab === "referrals") {
    const { data, error } = await client.rpc("referral_totals");
    if (error) throw error;
    records = data || [];
  } else if (tab === "audit") {
    const result = await client
      .from("audit_logs")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(offset, offset + 19);
    if (result.error) throw result.error;
    records = result.data || [];
    count = result.count || 0;
  } else {
    let query = client
      .from(tab)
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(offset, offset + 19);
    if (q)
      query = query.ilike(tab === "subscribers" ? "email" : "title", `%${q}%`);
    const result = await query;
    if (result.error) throw result.error;
    records = result.data || [];
    count = result.count || 0;
    if (
      params.edit &&
      tables.includes(tab as ContentTable) &&
      /^[0-9a-f-]{36}$/.test(params.edit)
    ) {
      const result = await client
        .from(tab)
        .select("*")
        .eq("id", params.edit)
        .single();
      edit = result.data;
    }
  }
  return (
    <section className="page-content">
      <div className="admin-row">
        <div>
          <p className="eyebrow">de Føndes workspace</p>
          <h1 style={{ fontSize: 36 }}>Administration</h1>
        </div>
        <form action={logout}>
          <button className="button outline">Sign out</button>
        </form>
      </div>
      <nav className="admin-tabs" aria-label="Admin sections">
        {tabs.map((t) => (
          <Link
            prefetch={false}
            key={t}
            href={`/admin?tab=${t}`}
            aria-current={tab === t ? "page" : undefined}
          >
            {t.replaceAll("_", " ")}
          </Link>
        ))}
        <Link prefetch={false} href="/admin/preview">
          Private design preview
        </Link>
        <Link prefetch={false} href="/admin/newsletter">
          Email delivery
        </Link>
      </nav>
      {params.message && (
        <p className="admin-alert" role="status">
          {(
            {
              saved: "Record saved.",
              deleted: "Record deleted.",
              invalid:
                "Unable to save. Check the content schema, required fields, dates and legal approval.",
              confirm: "Type the confirmation word to continue.",
              suppressed: "Subscriber suppressed.",
            } as Record<string, string>
          )[params.message] || "Action completed."}
        </p>
      )}
      {tab === "overview" && (
        <>
          <div className="admin-stats">
            {Object.entries(stats).map(([status, n]) => (
              <article key={status}>
                <strong>{n}</strong>
                {status}
              </article>
            ))}
          </div>
          <div className="legal-notice" style={{ marginTop: 25 }}>
            Publication requires legal review, approved artwork, configured
            referral destinations and current risk warnings. No broker
            promotional email campaign is enabled.
          </div>
        </>
      )}
      {tab === "referrals" && (
        <>
          <h2>Consented referral events</h2>
          <p className="muted">
            Aggregate counts only. Declined and unmeasured referrals are not
            included.
          </p>
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Partner</th>
                  <th>Country</th>
                  <th>Month</th>
                  <th>Clicks</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r, i) => (
                  <tr key={i}>
                    <td>{String(r.partner)}</td>
                    <td>{String(r.country)}</td>
                    <td>{String(r.month)}</td>
                    <td>{String(r.clicks)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {tab === "audit" && (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Resource</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={String(r.id)}>
                  <td>{String(r.created_at)}</td>
                  <td>{String(r.actor)}</td>
                  <td>{String(r.action)}</td>
                  <td>
                    {String(r.resource)} {String(r.resource_id || "")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab !== "overview" && tab !== "referrals" && tab !== "audit" && (
        <>
          <form className="inline-form">
            <input type="hidden" name="tab" value={tab} />
            <label htmlFor="search" className="sr-only">
              Search {tab}
            </label>
            <input
              className="search-input"
              id="search"
              name="q"
              placeholder={`Search ${tab}`}
              defaultValue={q}
            />
            <button className="button outline">Search</button>
          </form>
          {tab === "subscribers" ? (
            <>
              <form
                action="/admin/export"
                method="POST"
                style={{ margin: "20px 0" }}
              >
                <button className="button outline">
                  Download subscriber CSV
                </button>
              </form>
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Last confirmed</th>
                      <th>Updated</th>
                      <th>Manage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r) => (
                      <tr key={String(r.id)}>
                        <td>{String(r.email)}</td>
                        <td>{String(r.status)}</td>
                        <td>{String(r.created_at).slice(0, 10)}</td>
                        <td>{String(r.verified_at || "—")}</td>
                        <td>{String(r.updated_at)}</td>
                        <td>
                          {r.status !== "unsubscribed" && (
                            <form action={suppressSubscriber}>
                              <input
                                type="hidden"
                                name="id"
                                value={String(r.id)}
                              />
                              <label>
                                Type SUPPRESS
                                <input
                                  name="confirm"
                                  required
                                  pattern="SUPPRESS"
                                  aria-label={`Confirm suppression of ${r.email}`}
                                />
                              </label>
                              <button className="danger">Suppress</button>
                            </form>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <>
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Slug</th>
                      <th>Status</th>
                      <th>Manage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r) => (
                      <tr key={String(r.id)}>
                        <td>{String(r.title)}</td>
                        <td>{String(r.slug)}</td>
                        <td>{String(r.status)}</td>
                        <td>
                          <Link
                            prefetch={false}
                            href={`/admin?tab=${tab}&edit=${r.id}`}
                          >
                            Edit
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h2 style={{ marginTop: 30 }}>
                {edit ? "Edit record" : "Create record"}
              </h2>
              <p className="muted">
                Plain text only. Advanced data must match the schema documented
                in README.md. Drafts are never published.
              </p>
              <form
                className="admin-form"
                action={saveRecord}
                key={String(edit?.id || tab)}
              >
                <input type="hidden" name="table" value={tab} />
                {edit && (
                  <input type="hidden" name="id" value={String(edit.id)} />
                )}
                <label>
                  Title
                  <input
                    name="title"
                    required
                    maxLength={160}
                    defaultValue={String(edit?.title || "")}
                  />
                </label>
                <label>
                  Slug
                  <input
                    name="slug"
                    required
                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                    maxLength={100}
                    defaultValue={String(edit?.slug || "")}
                  />
                </label>
                <label>
                  Description
                  <textarea
                    name="description"
                    maxLength={6000}
                    defaultValue={String(edit?.description || "")}
                  />
                </label>
                <label>
                  Status
                  <select
                    name="status"
                    defaultValue={String(edit?.status || "draft")}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </label>
                <label>
                  Advanced data (JSON)
                  <textarea
                    name="data"
                    required
                    maxLength={20000}
                    defaultValue={JSON.stringify(
                      edit?.data || templates[tab as ContentTable],
                      null,
                      2,
                    )}
                  />
                </label>
                <button className="button primary">Save record</button>
              </form>
              {edit && (
                <form action={deleteRecord} className="admin-form">
                  <input type="hidden" name="table" value={tab} />
                  <input type="hidden" name="id" value={String(edit.id)} />
                  <label>
                    Type DELETE to permanently delete this record
                    <input name="confirm" required pattern="DELETE" />
                  </label>
                  <button className="danger">Delete record</button>
                </form>
              )}
            </>
          )}
        </>
      )}
      {tab !== "overview" && tab !== "referrals" && (
        <div className="pagination">
          {page > 1 && (
            <Link
              href={`/admin?tab=${tab}&q=${encodeURIComponent(q)}&page=${page - 1}`}
            >
              Previous
            </Link>
          )}
          <span>
            {count} records · Page {page}
          </span>
          {offset + 20 < count && (
            <Link
              href={`/admin?tab=${tab}&q=${encodeURIComponent(q)}&page=${page + 1}`}
            >
              Next
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
