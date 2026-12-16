# de Føndes — Beyond Trading.

## Brand redesign — 16 December 2026

The existing Next.js application now follows the eight-page document in the private design directory. Original source documents and brand boards remain ignored by Git and Vercel.

- Public pages: /, /what-we-do, /cashbacks, /competitions, /market-analysis, /community, /utilities, /partners, /partners/fxpro, /newsletter, /about. Four legal pages, verification and unsubscribe retain their existing routes. Old /services/:slug URLs redirect permanently to the corresponding dedicated routes.
- Source palette: navy #0B1D3A, charcoal #1B212B, steel blue #3F6EA5, silver #C0C7D1, off-white #F6F5F2. The PNG labels override the brief's differing charcoal and steel-blue values. Tokens are centralized in app/globals.css.
- Typography: self-hosted variable Montserrat, with its SIL Open Font License in public/fonts. No runtime font provider or new dependency.
- Approved original artwork: 06_light_background_logo.png (header/footer), 07_dark_background_logo.png (About), 08_app_icon.png (browser and Apple icons), 02_website_hero_banner.png (Open Graph). Files are copied unchanged; no background removal, cropping, recoloring or logo reconstruction. Existing FxPro artwork is retained unchanged. Other brand boards are private references only.
- Shared frontend: Header, Navigation, Logo, Hero, Artwork, ServiceCards, SectionHeading, InformationCards, Newsletter, NewsletterForm, Footer, Testimonials, Partners, Utilities, Competitions, PartnerLogo, Promotion, ServiceDetail. The chart is decorative SVG geometry, without prices or dates.
- CMS keeps existing identifiers and records. Utility JSON optionally supports platform, licensing and price. Service JSON optionally supports briefings with title, body and ISO publishedAt. Competition JSON optionally supports approved prizes. Existing record validation and publication gates still apply.
- Proposed cashback values are draft configuration in content/redesign.ts. They are never rendered as active terms. Enabling a future programme requires a reviewed implementation of the existing commercial approval requirements.
- Canonicals continue to use NEXT_PUBLIC_SITE_URL. defondes.com is a target only; no DNS, domain or launch flags were changed.

Run pnpm lint, pnpm typecheck, pnpm test, pnpm build and pnpm test:e2e. Browser tests cover all 15 public content/legal routes at 320, 375, 768, 1024 and 1440 pixels. Local screenshot evidence lives under .tools/qa and test-results/screenshots and is excluded from publication.


---

Previous implementation notes (historical; the redesign notes above take precedence):

# de Fønde

A complete Next.js App Router website with a deliberately fail-closed launch configuration. Public editorial pages work without credentials. Admin access, newsletter subscriptions and referrals require real configuration; no fake accounts, reviews, feeds or campaign approvals are shipped.

## Local development

Use Node.js 24 and pnpm 10.32.1. Install pnpm with Corepack or `npm install -g pnpm@10.32.1` if needed. On Windows with PowerShell script restrictions, use `pnpm.cmd`.

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

Open http://localhost:3000. Without credentials, the preview banner identifies provisional artwork and disabled integrations. This is a real server-rendered UI preview, not an in-memory simulation of subscriptions or authentication.

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
pnpm start
```

Playwright starts the production server if needed. On Windows, you can run `pnpm start` in a separate terminal first; tests reuse that server. The browser matrix is 1440px, 768px, 375px and 320px. Its isolated build runs on port 3100 with real credentials removed; the integrated local site uses port 3000. Screenshots and traces are in `test-results/`, with the HTML report in `playwright-report/`. PostgreSQL integration tests use PGlite and run the actual migrations after substituting Supabase's pre-existing auth schema and roles. PostgreSQL's built-in UUID generation is used; no cryptography extension is required.

## Repository structure

| Path                       | Purpose                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------ |
| `app/`                     | Public routes, metadata, admin pages, HTTP endpoints, token actions                                    |
| `components/`              | Brand layout, provisional vector illustration, forms and UI primitives                                 |
| `content/site.ts`          | English editorial defaults and legal drafts; future locale dictionaries can use the same service slugs |
| `lib/`                     | Validated content, authorization, database, email and compliance boundaries                            |
| `supabase/migrations/`     | Schema, RLS, atomic newsletter/admin functions and reporting                                           |
| `supabase/seed.sql`        | Draft-only starter content                                                                             |
| `tests/`                   | Policy, HTTP, authorization, PostgreSQL and browser tests                                              |
| `.github/workflows/ci.yml` | Install, lint, typecheck, tests, build and browser checks                                              |

All requested public pages exist, including the five dedicated service pages and four legal drafts. `/admin/login`, `/admin`, `/admin/preview`, `/newsletter/verify` and `/newsletter/unsubscribe` are functional system routes. There is no public user registration or trading account dashboard.

## Configuration

Copy `.env.example` to `.env.local` for local use. Add production secrets in the Vercel project environment only when preparing a deployment. Rebuild after changing `NEXT_PUBLIC_*` variables.

| Variable                         | Purpose                                                                                  |
| -------------------------------- | ---------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`           | Exact public origin used for canonical URLs, emails and CSRF checks; HTTPS in production |
| `NEXT_PUBLIC_SUPABASE_URL`       | Supabase project URL                                                                     |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`  | Supabase public anon/publishable key; no direct database privileges                      |
| `SUPABASE_SERVICE_ROLE_KEY`      | Server-only privileged database key                                                      |
| `RESEND_API_KEY`                 | Server-only Resend API key                                                               |
| `NEWSLETTER_FROM_EMAIL`          | Verified sender, such as an operator-approved `Name <address>`                           |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile public site key                                                                |
| `TURNSTILE_SECRET_KEY`           | Server-only Turnstile verification secret                                                |
| `RATE_LIMIT_SECRET`              | Random secret of at least 32 bytes for HMAC rate-limit buckets                           |
| `LEGAL_REVIEW_APPROVED`          | `true` only after documented legal approval; defaults disabled                           |
| `LAUNCH_APPROVED`                | `true` only after launch sign-off; also controls public indexing                         |
| `FXPRO_REFERRAL_URL`             | Exact partner-portal URL, with all referral parameters preserved                         |
| `PARTNER_APPROVED_HOSTS`         | Comma-separated, explicitly approved destination hostnames; no wildcard matching         |
| `PARTNER_REFERRALS_JSON`         | Server-only slug-to-HTTPS-referral-URL map for additional partners                       |
| `DISCORD_COMMUNITY_URL`          | Community invitation; only `discord.gg` or `discord.com`                                 |
| `DISCORD_SUPPORT_URL`            | Separate support channel/invitation                                                      |
| `DISCORD_ANALYSIS_URL`           | Separate market-analysis channel/invitation                                              |

`VERCEL` and `x-vercel-ip-country` are supplied by Vercel. Geography is trusted only on that hosting platform. Outside Vercel, referrals fail closed. No location header alone enables a promotion: publication, written/commercial/legal approval, allowed country, current warning and valid referral configuration must also pass.

## Supabase setup and admin bootstrap

1. Create a Supabase project in the approved region. Apply every SQL file in `supabase/migrations/` in filename order using Supabase migrations or its SQL editor. Optionally run `supabase/seed.sql` for drafts.
2. In Supabase Auth, disable public signups. Configure the site URL and exact allowed admin redirect origin. Use a strong administrator password and appropriate Supabase account security policies.
3. Invite/create the initial administrator privately through Supabase Auth. Obtain the actual user's UUID and run this SQL with an administrative database connection:

```sql
insert into public.profiles(id, role)
values ('REPLACE_WITH_ACTUAL_AUTH_USER_UUID', 'admin')
on conflict (id) do update set role = 'admin';
```

4. Configure the environment keys and open `/admin/login`. There are no demo credentials, browser-exposed service keys or public signup pages.
5. Test sign-in, sign-out, session refresh, role revocation, pagination, CSV download, content publication and audit entries against the provisioned project before launch.

Every admin action calls `requireAdmin()` independently, which checks the Auth server and current database role. The proxy refreshes admin session cookies but does not replace authorization. Browser roles have no table privileges or privileged RPC access. Sensitive content changes and subscriber suppression use transactional audited RPCs. CSV export requires an authenticated same-origin POST, escapes spreadsheet formulas and logs the export. Exports fetch server-side batches and stream CSV output without a fixed record-count truncation.

## Content management

Admin provides totals by subscriber status, searchable/paginated subscribers and content, CSV export, subscriber suppression, CRUD with draft/published status, partner/service/campaign/testimonial/utility editors, settings, jurisdiction warnings, referral aggregates and an audit trail. Destructive actions require a typed confirmation. Private previews contain clearly marked sample reviews and a draft cashback flow.

Use the form's title, slug, description and status fields for plain text. The cashback and competition service introductions remain controlled safe copy; campaign publication is managed separately through its approval gates. Advanced JSON is validated on publication by `lib/content.ts`. Drafts may be incomplete. Public components escape text; arbitrary HTML is never rendered. English copy is kept separate from stable service slugs so translations can preserve URLs and relationships.

| Table                   | Advanced data                                                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `partners`              | `platforms`, `instruments`, `benefits` string arrays; `warningSlug`; `approval`                                                                                          |
| `services`              | Optional `intro` and `items` array of `[heading, description]` pairs; use the five existing service slugs                                                                |
| `competitions`          | `approval` with `kind: "competition"`, `warningSlug`, full `rules` and `eligibility`                                                                                     |
| `testimonials`          | `author`, internal `permissionReference`, `approved: true`; publish only real authorised reviews                                                                         |
| `utilities`             | `category`, configured HTTPS `url`, `linkLabel`; no fabricated downloads or checkout                                                                                     |
| `site_settings`         | HTTPS `url` for `discord-community`, `discord-support`, `discord-analysis` or `social-*` slugs; social title is the visible label                                        |
| `jurisdiction_warnings` | `entity`, explicit `countries`, `region` (`UK`, `EU`, `SCB`, `OTHER`), approved `text`, required current `percentage` except OTHER, ISO `effective`/`review`, `approved` |

An `approval` records the broker `entity`, a `approvalReference` to the written approval, `published`, `approved`, `legalApproved`, explicit ISO country codes in `countries`, ISO UTC `starts`/`expires`, nonempty `warning`, optional `terms`, and `kind`. Cashback and competition programmes require terms and are never enabled in the UK/EU. Registration cashback is never offered. Warnings must match the approved broker entity and country; UK/EU visitors must receive the corresponding UK/EU warning, never an OTHER-region substitute. Warning review periods cannot exceed 95 days. Required retail-loss sentences are generated from the configured current percentage and displayed in bold. Referral URLs are server-only configuration, never generic broker fallbacks.

Editorial content uses server components and five-minute revalidation. Admin saves invalidate that content. Referral and campaign eligibility read current approval records directly, so revoked approval is not served from the editorial cache. Only approved public data is exposed. Unconfigured social, Discord, purchase and referral links are hidden or replaced by non-actionable availability text.

## Newsletter setup and lifecycle

1. Verify the sender/domain in Resend and configure the sender and API key. Complete SPF/DKIM/DMARC and operator/legal review.
2. Create a Turnstile widget allowing the actual site hostname. Server verification checks success, hostname and the `newsletter` action.
3. Configure `RATE_LIMIT_SECRET` and database keys. Non-commercial testing uses `NEWSLETTER_MODE=test` and a single explicit `NEWSLETTER_TEST_RECIPIENTS` allowlist. Live subscriptions require a verified sender and legal approval. No in-memory rate-limit fallback exists.
4. Exercise the complete live flow: subscribe with unchecked explicit consent, receive confirmation, confirm, repeat safely, unsubscribe, retry the same address and confirm no silent resubscription occurs.

The endpoint normalizes email and returns the same eligibility message for new, existing and suppressed addresses. It records consent policy/version/time without unnecessary PII. Addresses begin pending. Verification tokens are random 256-bit values stored only as SHA-256 hashes, expire in 24 hours, and cause only one status transition. Repeat confirmation is idempotent. Unsubscribe uses a separate random token and suppresses future mail. Confirmation requires an explicit POST, protecting against email-link scanners.

Emailed tokens use URL fragments, are removed from browser history on load, and are submitted in a confirmation POST body. They do not enter ordinary access-log request URLs. Never add token/body logging to these routes. Token pages are noindex, no-store and no-referrer. JavaScript is required to transfer a fragment into the confirmation form.

Turnstile and shared PostgreSQL rate limiting are verified before insertion. Rate buckets use an HMAC of the request IP; raw IP addresses are not persisted. Failed email delivery invalidates the undelivered verification hash and allows another request; each token has its own Resend idempotency key. An ambiguous provider timeout can result in an email containing a revoked link; a new request obtains a fresh one. No automatic newsletter/broker marketing sender or mass mailing system is included. Broker promotional emails remain disabled. Any future sender must select only `status = 'subscribed'`, enforce suppression again at delivery and include the secure unsubscribe link.

## Privacy, security and compliance

Optional referral measurement starts off. Consent controls persist an opt-in or opt-out and allow revision. Navigation uses a direct, approved URL and works without analytics, JavaScript or browser storage. Consented events contain only partner slug, country and time; admin sees aggregates. No raw IP, fingerprint, trading information or email is attached to events.

Headers include CSP, anti-framing, MIME protection, HSTS and restricted permissions. Next.js handles origin checks for Server Actions; HTTP mutations independently validate the configured origin. All mutations validate inputs and admin actions authorize on the server. Rendering uses text, not injected HTML. Production pages have unique metadata, canonical URLs, sitemap and provisional text-based Open Graph imagery. No fabricated review schema is present. Legal documents remain visibly marked drafts until operator details and legal review are completed.

## GitHub and Vercel preparation

The owner has authorized the protected non-commercial testing release to the existing GitHub repository and Vercel project. See QA-REPORT.md for the recorded deployment state. Source reference documents and screenshots remain local and are ignored by Git. Check `.gitignore` before making the first commit; never use `git add -f` on private source material or `.env.local`.

The deployment target is the existing `dansonofbass/de-Fonde` repository and `defonde` Vercel project. Use the Next.js framework preset, Node 24, `pnpm install --frozen-lockfile` and `pnpm build`. No special platform configuration is needed. Set production and preview environment variables separately, keep previews protected, configure the canonical production domain and complete `LAUNCH-CHECKLIST.md` before enabling `LAUNCH_APPROVED`. Production HTTPS is provided by Vercel.

The GitHub workflow does not deploy. It verifies code and uploads local browser evidence. Live provider tests, verified sender delivery, production Vercel geolocation, privileged admin operation against Supabase and legal approval remain mandatory external launch checks. See `QA-REPORT.md` for actual local results and limitations.

## Integrated testing release

Both commercial flags remain false and indexing stays disabled. Only the configured owner can receive test newsletter mail. The supplied new Supabase publishable and secret keys work with the installed SDK under the existing variable names; the secret remains server-only. The owner administrator password is stored only in ignored `.env.admin.local`. The management token is read only by local setup scripts from ignored `.env.setup.local`; neither belongs in Vercel. See `VERCEL-ENV.md` for exact runtime names and environment separation.

The actual Supabase migrations, RLS/permissions, Auth signup configuration, admin sessions/CRUD/export/audits and owner-only newsletter lifecycle have been verified. The test ends with the owner newsletter address suppressed; it is not silently resubscribed. Setup scripts are explicit operator actions, not build hooks. `scripts/audit-secrets.mjs` checks candidate Git files against private local credentials without printing them.
