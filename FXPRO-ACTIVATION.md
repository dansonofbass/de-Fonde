# FxPro activation investigation

The configured URL is already exactly `https://direct-fxpro.com/en/partner/55008358`. The application uses `FXPRO_REFERRAL_URL` for FxPro, preserving its path and partner ID without rewriting it.

## Missing activation conditions

Read-only inspection of local configuration and the configured CMS found:

- `LEGAL_REVIEW_APPROVED` is not `true`. Set it only after actual legal review.
- `LAUNCH_APPROVED` is not `true`. Set it only after actual launch approval.
- `PARTNER_APPROVED_HOSTS` does not contain `direct-fxpro.com`. Confirm the domain and this account's referral destination through the broker before adding the exact hostname to the comma-separated list; preserve other approved hosts.
- No published `partners` record with slug `fxpro` was returned. Its `data.approval` needs the verified broker entity, genuine approval reference, `published`, `approved`, and `legalApproved` all true, approved ISO country codes, a current ISO `starts`/`expires` interval, and a warning of at least 10 characters. Use the applicable genuine approval information, not test fixture values.
- No linked published jurisdiction warning was available. The partner's `data.warningSlug` must reference a published `jurisdiction_warnings` record: approved, matching entity and country, valid region, warning text, effective date at or before now, review date in the future, and an effective-to-review interval no longer than 95 days. UK/EU/SCB warnings also require the actual retail-loss percentage. GB requires UK region; EU countries require EU; other countries permit SCB or OTHER under the existing application policy.
- Ordinary local development has no trusted country: `requestCountry()` intentionally accepts geolocation only when `VERCEL=1` and `x-vercel-ip-country` is a two-letter uppercase code. Production needs actual hosting geolocation and an eligible country; do not globally fake this value.

The first failing condition currently returns early at the legal/launch flags. Fixing only those flags still leaves the remaining blockers above. HTTPS, no embedded URL credentials, exact hostname membership, valid approval schemas and valid `PARTNER_REFERRALS_JSON` JSON are also required. The latter map does not supply the FxPro URL.

This inspection covers local environment configuration and read-only published CMS data; it is not an audit of deployment environment values. No real approval or broker authorization has been established by this test.

## Isolated local review

Run `node scripts/referral-sandbox.mjs` from the repository root. It is currently running at:

- Enabled fixture: http://localhost:3102/partners/fxpro
- Ineligible-country fixture: http://localhost:3102/partners/fxpro?country=US
- In-memory tracking inspection: http://localhost:3102/__sandbox/events
- Normal preview, still gated: http://localhost:3000/partners/fxpro

The loopback-only harness refuses production/CI hosting, overrides environment values in its own process, uses a separate Next build directory, simulates AM geolocation, and serves clearly labelled synthetic records from an in-memory local store. It does not write `.env.local`, real CMS records, production settings or approvals. Synthetic approvals exist only as test fixtures. Other API routes and admin paths are blocked in this harness. Stop with Ctrl+C; fixtures and tracking events are discarded.

The button navigates to the supplied real referral URL. Optional first-party measurement additionally requires referral consent in both cookie and local storage; without consent the link still works and no event is recorded. Existing tracking stores the partner slug and country; the outbound link retains partner ID `55008358`.

## Verification

- ESLint and TypeScript checks passed; all 9 targeted referral tests passed.
- Browser test verified the exact outbound URL, removal of the unavailable message when enabled, one consented tracking event, zero unconsented events, ineligible-country blocking, and the normal preview remaining gated.
- Browser tests intercepted broker navigation: zero requests were sent to the external broker and zero production records changed.
- Local evidence: `.tools/qa/referral-investigation/test-results.json` and `enabled.png`.

Production compliance logic and the existing conditional unavailable message needed no modification. No commit, push or deployment was performed.
