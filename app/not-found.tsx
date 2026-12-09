import Link from "next/link";
export default function NotFound() {
  return (
    <section className="legal-page">
      <p className="eyebrow">404</p>
      <h1>A different direction.</h1>
      <p>This page could not be found.</p>
      <Link className="button primary" href="/">
        Back to home
      </Link>
    </section>
  );
}
