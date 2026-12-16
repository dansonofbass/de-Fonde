export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/db";
import { InformationCards } from "@/components/site";
export default async function Preview() {
  try {
    await requireAdmin();
  } catch {
    redirect("/admin/login");
  }
  return (
    <section className="page-content">
      <h1>Private content preview</h1>
      <div className="legal-notice">
        Draft mock content. Not an offer, an approved campaign or genuine
        customer reviews. Never published on public routes.
      </div>
      <h2 style={{ marginTop: 30 }}>Trading cashback — draft flow</h2>
      <InformationCards
        items={[
          [
            "1. Register through de Føndes",
            "Draft only: use an approved partner referral link. Registration itself never earns cashback.",
          ],
          [
            "2. Meet trading requirements",
            "Activity-based eligibility, permitted countries, rates and effective dates require written approval.",
          ],
          [
            "3. Contact support",
            "Eligibility verification and payment conditions must be published before any programme opens.",
          ],
        ]}
      />
      <h2>Testimonial layout — sample only</h2>
      <InformationCards
        items={[
          [
            "Placeholder testimonial",
            "“Excellent support and a team that takes the time to help traders.”",
          ],
          [
            "Placeholder testimonial",
            "“The market resources have been a useful addition to my routine.”",
          ],
          [
            "Placeholder testimonial",
            "“I look forward to connecting with other traders.”",
          ],
        ]}
      />
    </section>
  );
}
