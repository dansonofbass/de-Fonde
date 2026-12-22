# Redesign handover — 16 December 2026

- [x] Inspect eight-page redesign document and all ten approved PNG references.
- [x] Implement all eleven requested pages, responsive shared components and legacy redirects.
- [x] Preserve exact original logo PNGs, original icon and banner social artwork.
- [x] Apply labeled brand palette and self-hosted Montserrat.
- [x] Preserve private admin, CMS, Supabase/Auth, API security, RLS, Resend, newsletter, affiliate tracking and existing launch restrictions.
- [x] Keep cashback commercial values in draft configuration; show pending public state.
- [x] Retain approved-only testimonials, competitions and external referral destinations.
- [x] Run lint, typecheck, unit, build and browser checks; inspect responsive screenshots.
- [x] Exclude environment files, reference documents, unused brand boards and QA artifacts from Git/deployment.
- [ ] Operator/legal/broker/country approval and complete approved offer terms before any financial campaign.
- [ ] Verify official Discord invitation, analysis and support ticket destinations where missing.
- [ ] Verify sender domain, policy and mailing approval before unrestricted subscriptions.
- [ ] Approve genuine testimonial permissions before publication.
- [ ] Verify ownership and Vercel configuration before changing to defondes.com. Existing canonical origin remains configured through NEXT_PUBLIC_SITE_URL.

No approval flags, credentials, DNS, deployment protection settings or database records were changed as part of the visual redesign. Git publication and deployment results are in the final task report.


---

Previous implementation notes (historical; the redesign notes above take precedence):

# Launch checklist

The repository is prepared for review and deployment configuration. The owner authorized a protected non-commercial testing release to the existing GitHub and Vercel projects. Do not enable `LAUNCH_APPROVED` until the blocking items below are resolved.

## Blocking inputs and approvals

- [ ] Supply and approve the standalone de Fønde logo and bird artwork. `components/artwork.tsx`, `components/site.tsx` (`Logo`), `app/icon.svg` and `app/opengraph-image.tsx` contain clearly provisional original vector/text artwork. The exact reference bird/logo cannot be reproduced from the supplied standalone assets because those assets are absent.
- [ ] Confirm permission to use the supplied FxPro Partner logos. They are used without recolouring, redrawing, aspect-ratio changes or alteration. The reference's horizontal red badge is not fabricated from the white square supplied logo. `fxpro-partner-benefit.png` is preserved but unused.
- [ ] Provide legal operator name, jurisdiction, contact, address, privacy contact and governing law. Review all four visible legal drafts and replace their pending content. Document retention, lawful basis, provider agreements and transfer safeguards.
- [ ] Provide the exact FxPro partner-portal referral URL and explicit destination hostname allowlist. No generic destination is used.
- [ ] Obtain written partner/commercial/legal approval for each country and broker entity. Record effective and expiry dates and the current jurisdiction warning, percentage where required and review deadline.
- [ ] Approve broker platform/instrument descriptions and applicable benefits before publishing partner content. Historical statistics in the brand document are not treated as current claims.
- [ ] Activity-based cashback and competitions need separate written approval, permitted geography, complete terms and dates. Registration cashback stays prohibited. UK/EU promotions stay disabled. No currently supplied campaign qualifies for publication.
- [ ] Supply separate community, support and analysis Discord URLs and official social accounts. Unconfigured links are omitted.
- [ ] Obtain genuine reviews and documented publication permission. No mock testimonial is public.
- [ ] Review editorial newsletter consent and update its draft policy-version identifier when the approved policy takes effect. Broker promotional emails remain disabled.

## Services and security

- [x] Provisioned Supabase application schema, applied all four migrations, disabled public signup and bootstrapped the owner administrator.
- [ ] Configure Supabase keys, `RATE_LIMIT_SECRET`, Turnstile hostname/action and verified Resend sender/domain.
- [x] Verified real owner-only delivery, double opt-in, duplicate prevention, expiry/reuse, suppression and unsubscribe. Provider failure/retry paths remain covered by mocked and PostgreSQL tests.
- [x] Verified actual admin sign-in/out, refresh, role revocation, draft/publish workflow, CSV export, subscriber status and audit logging against Supabase.
- [x] Verified RLS and application table/function privilege restrictions in the real database; service key remains server-only.
- [ ] Set HTTPS `NEXT_PUBLIC_SITE_URL`, Vercel environment scopes, protected preview access and canonical custom domain.
- [ ] Test Vercel's trusted country header and all permitted/disallowed country/entity combinations. Unknown geography fails closed; geography never substitutes for approval.
- [ ] Verify current warnings next to every approved invitation and in the footer, with the loss-percentage sentence bold. Review at least quarterly.
- [ ] Review production access/observability settings: do not record request bodies or token fragments; exclude subscriber emails from application logs.
- [ ] Approve a data-retention and deletion process, backups, restore testing and periodic purging of old referral/audit/consent data as appropriate. Stale rate buckets are automatically pruned on subsequent requests.

## Design discrepancies resolved deliberately

- The reference's sample quotes are replaced by an honest empty state. Sample cards are available only in the authenticated admin preview.
- Registration-cashback copy and account incentives in the Word document conflict with the supplied FxPro brand rules. Public offers are disabled; the three-step flow is private draft content only.
- Newsletter promotional wording is narrowed to editorial content. No broker promotional mailing system is enabled.
- The supplied reference is a composite showing several pages. Each page is implemented separately; the composite image is never used as a background.
- Consent controls and legal warnings add necessary content beyond the visual mockup.

## Release verification

- [ ] Re-run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm test:e2e` after configuration/content changes.
- [ ] Inspect final 320px, 375px, 768px and 1440px layouts with approved artwork and real published content.
- [ ] Re-run Lighthouse on the configured production host; record actual results and fix regressions.
- [ ] Review the Git diff and ensure private `docs/`, `design/`, environment files and credentials remain excluded.
- [ ] Obtain final operator/legal approval, then set `LEGAL_REVIEW_APPROVED=true` and `LAUNCH_APPROVED=true`. Rebuild and verify indexing/canonicals.

The current authorization covers GitHub push and a protected testing deployment only. Keep both commercial approval flags false. Revoke the chat-exposed setup token and rotate any previously exposed private credentials before unrestricted access. Review VERCEL-ENV.md before changing sender or public access.

## Testing release handoff

- [x] Real database, owner administrator, owner-only mail lifecycle, shared limits and hosted administrator connectivity verified.
- [x] Implementation pushed to main and Vercel build reached READY at https://defonde.vercel.app.
- [ ] Explicitly approve all-deployment Vercel Authentication for this project; current canonical alias is public under its existing protection rule. Automatic approval review rejected changing the rule without that approval.
- [ ] Verify the real hosted Turnstile challenge in a human browser.
- [ ] Revoke the chat-exposed personal access token and rotate any other exposed private credentials before unrestricted access.

Content/policy update: see docs/CONTENT-POLICY-UPDATE.md for unresolved operator, mailbox, provider, retention and commercial approval requirements. Policies remain drafts; do not enable launch flags.
