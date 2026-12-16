import { unsubscribe } from "./unsubscribe";
import { TokenConfirmation } from "@/components/token-confirmation";
export const metadata = {
  title: "Unsubscribe",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default async function Unsubscribe({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  const { result } = await searchParams;
  return (
    <section className="legal-page">
      <p className="eyebrow">Your inbox. Your choice.</p>
      <h1>
        {result === "success"
          ? "You’re unsubscribed."
          : "Leave the newsletter?"}
      </h1>
      {result ? (
        <p role="status">
          {result === "success"
            ? "Your address is suppressed from future newsletter emails."
            : "This unsubscribe link is invalid. Use the link in your latest email."}
        </p>
      ) : (
        <>
          <p>Confirm below to stop receiving the de Føndes newsletter.</p>
          <TokenConfirmation action={unsubscribe} label="Confirm unsubscribe" />
        </>
      )}
    </section>
  );
}
