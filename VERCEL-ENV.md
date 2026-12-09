# Protected testing release environment

Target: the existing `defonde` project in `dansonofbass-projects`, serving `https://defonde.vercel.app`. Node.js 24, Next.js framework preset, `pnpm install --frozen-lockfile`, `pnpm build`.

The working directory is linked through ignored `.vercel/project.json`. Deployment-URL protection remains enabled under the existing rule, but the canonical alias is publicly readable; switching this project to all-deployment SSO awaits explicit approval. Neither commercial approval flag is enabled. Previously exposed credentials must be rotated before unrestricted public access; revoke the setup personal access token after integration work.

## Exact environment configuration

These settings apply to Production and Preview. The canonical domain is used for the owner testing release. Branch-preview hosts need their own matching site origin and Turnstile hostname before their forms can be tested.

| Name                             | Hosted value or source                                              |
| -------------------------------- | ------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`           | `https://defonde.vercel.app`                                        |
| `NEXT_PUBLIC_SUPABASE_URL`       | The supplied Supabase project URL                                   |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | Supplied `sb_publishable_…` value; legacy variable name is retained |
| `SUPABASE_SERVICE_ROLE_KEY`      | Supplied server-only `sb_secret_…` value, stored as Sensitive       |
| `RESEND_API_KEY`                 | Supplied send-scoped key, stored as Sensitive                       |
| `NEWSLETTER_FROM_EMAIL`          | `de Fønde <onboarding@resend.dev>`                                  |
| `NEWSLETTER_MODE`                | `test`                                                              |
| `NEWSLETTER_TEST_RECIPIENTS`     | The single owner-approved test email; server-only                   |
| `NEWSLETTER_SENDER_VERIFIED`     | `false`                                                             |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Supplied real production site key                                   |
| `TURNSTILE_SECRET_KEY`           | Supplied real production secret, stored as Sensitive                |
| `TURNSTILE_MODE`                 | `production`                                                        |
| `RATE_LIMIT_SECRET`              | Supplied secret, stored as Sensitive                                |
| `LEGAL_REVIEW_APPROVED`          | `false`                                                             |
| `LAUNCH_APPROVED`                | `false`                                                             |
| `PARTNER_REFERRALS_JSON`         | `{}`                                                                |

Keep affiliate, Discord and social settings unset until the actual approved links are provided. Do not add the Supabase personal access token or administrator password to Vercel. Those are local setup/operator credentials, not application runtime configuration.

An exact import file with private values is generated locally at `.tools/integration/vercel-import.env`. It is ignored by both Git and Vercel uploads. Never copy its values into this document, reports or commit messages.

## Local verification

`.env.local` uses `http://localhost:3000`, the same restricted newsletter allowlist and official Cloudflare testing keys. `TURNSTILE_MODE=test` is accepted only on loopback, outside Vercel. Test responses use Cloudflare's documented `example.com` hostname and omit the action. Hosted requests always require the actual site hostname, `newsletter` action and a fresh provider-validated token.

The isolated automated browser suite uses port 3100 with credentials explicitly removed and a separate `.next-e2e` build. It cannot send email or mutate the real database.

## Later verified sender

After domain verification and legal review, change the sender, set `NEWSLETTER_SENDER_VERIFIED=true` and choose `NEWSLETTER_MODE=live`. Test mode always enforces its allowlist, including in the mail helper. The onboarding sender cannot be used in live mode. No application rewrite is needed for a verified sender domain.
