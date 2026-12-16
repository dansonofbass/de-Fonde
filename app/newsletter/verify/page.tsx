import { verifySubscription } from "./verify";
import { TokenConfirmation } from "@/components/token-confirmation";
export const metadata = {
  title: "Confirm newsletter subscription",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default async function Verify({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  const { result } = await searchParams;
  return (
    <section className="legal-page">
      <p className="eyebrow">de Føndes Newsletter</p>
      <h1>{result === "success" ? "You’re on the list." : "One last step."}</h1>
      {result ? (
        <p role="status">
          {result === "success"
            ? "Your email is confirmed. Welcome to the community."
            : "This link is invalid or expired. Please request a new subscription email."}
        </p>
      ) : (
        <>
          <p>
            Confirm that you would like to receive the de Føndes editorial
            newsletter.
          </p>
          <TokenConfirmation
            action={verifySubscription}
            label="Confirm my subscription"
          />
        </>
      )}
    </section>
  );
}
