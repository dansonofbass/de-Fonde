import { db, requireAdmin } from "@/lib/db";
import { retryWelcome, retryConfirmation } from "../actions";
export const dynamic = "force-dynamic";
export default async function NewsletterDelivery() {
  await requireAdmin();
  const result = await db()
    .from("newsletter_deliveries")
    .select(
      "key,kind,status,provider_message_id,error_code,attempt_count,created_at,updated_at,subscribers(email,status)",
    )
    .order("created_at", { ascending: false })
    .limit(100);
  if (result.error)
    throw new Error(
      "Newsletter delivery history unavailable. Apply the newsletter migration first.",
    );
  return (
    <section className="page-content">
      <p className="eyebrow">de Føndes workspace</p>
      <h1>Email delivery</h1>
      <p>
        Latest 100 deliveries. “Accepted” means Resend accepted the message; it
        does not establish inbox delivery. Welcome retries stop after 23 hours.
        Older uncertain sends require provider review.
      </p>
      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              {[
                "Subscriber",
                "Kind",
                "Status",
                "Attempts",
                "Provider ID",
                "Safe error",
                "First attempt",
                "Last update",
                "Retry",
              ].map((s) => (
                <th key={s}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.data.map((r) => (
              <tr key={r.key}>
                <td>{JSON.stringify(r.subscribers)}</td>
                <td>{r.kind}</td>
                <td>{r.status}</td>
                <td>{r.attempt_count}</td>
                <td>{r.provider_message_id || "—"}</td>
                <td>{r.error_code || "—"}</td>
                <td>{r.created_at}</td>
                <td>{r.updated_at}</td>
                <td>
                  {r.status !== "accepted" && (
                    <form
                      action={
                        r.kind === "welcome" ? retryWelcome : retryConfirmation
                      }
                    >
                      <input type="hidden" name="key" value={r.key} />
                      <button className="button outline">
                        Retry eligible delivery
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Confirmation retries issue a fresh token, honor the subscriber cooldown,
        and only send to pending subscribers. Unsubscribed and administratively
        suppressed subscribers are excluded.
      </p>
    </section>
  );
}
