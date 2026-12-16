import { login } from "./actions";
import { configured } from "@/lib/config";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <section className="legal-page">
      <p className="eyebrow">Private workspace</p>
      <h1>Admin sign in</h1>
      <p>Access is restricted to authorised de Føndes administrators.</p>
      {!configured && (
        <div className="legal-notice">
          Admin authentication is unavailable until Supabase is configured. No
          demo credentials or public signup are provided.
        </div>
      )}
      {error && (
        <p role="alert">
          Unable to sign in. Check your credentials or try again later.
        </p>
      )}
      <form className="admin-form" action={login}>
        <label>
          Email address
          <input
            type="email"
            name="email"
            autoComplete="username"
            required
            maxLength={254}
          />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            minLength={8}
            maxLength={256}
          />
        </label>
        <button className="button primary" disabled={!configured}>
          Sign in
        </button>
      </form>
    </section>
  );
}
