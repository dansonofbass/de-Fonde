# Verification report

Verified locally on 9 December 2026. The production build was served with `next start`; no external deployment was created.

## Automated checks

| Check                                               | Result                                                                     |
| --------------------------------------------------- | -------------------------------------------------------------------------- |
| TypeScript, including generated Next.js route types | Passed                                                                     |
| ESLint                                              | Passed, no warnings                                                        |
| Vitest                                              | 65 tests across 10 files passed                                            |
| Production build                                    | Passed; public routes generated and admin/API/token routes server-rendered |
| Playwright                                          | 24 tests passed across 320px, 375px, 768px and 1440px                      |
| Accessibility checks                                | No WCAG A/AA violations in the tested homepage at all four viewports       |
| Production dependency audit                         | No known vulnerabilities reported by `pnpm audit --prod`                   |

The browser suite visits all 14 public routes in each viewport, checks headings, metadata, canonical URLs, security headers, overflow, JavaScript errors and missing/fake actions, and captures full-page screenshots. It also exercises navigation, mobile menus, unchecked newsletter consent, missing configuration, unauthorized admin/CSV access, invalid token confirmation and reversible privacy choices.

PostgreSQL tests execute the real SQL migrations in PGlite with a stand-in for Supabase's existing Auth schema and roles. They verify duplicate prevention, consent records, token expiry/reuse, suppression, safe delivery retries, durable rate-limit windows, public privilege denial and audited admin changes. HTTP tests use mocked provider boundaries; they are not evidence of live email delivery or an operational Supabase project.

## Pre-integration Lighthouse baseline

Lighthouse 13.7.0, local production server, headless Chromium 159. Mobile uses Lighthouse's default simulated mobile throttling; desktop uses its desktop preset. No browser tests or builds ran concurrently with these measurements.

| Page and profile   | Performance | Accessibility | Best practices | SEO |   LCP |   TBT | CLS |
| ------------------ | ----------: | ------------: | -------------: | --: | ----: | ----: | --: |
| Homepage, mobile   |         100 |           100 |            100 |  69 | 0.8 s | 30 ms |   0 |
| Homepage, desktop  |         100 |           100 |            100 |  69 | 0.2 s | 10 ms |   0 |
| Newsletter, mobile |         100 |           100 |            100 |  66 | 0.8 s | 70 ms |   0 |

The SEO reduction is the intentional indexing block (`noindex` and robots disallow) while launch approval is absent. The failing SEO audit on both measured pages is `is-crawlable`. Production SEO scores must be measured again after approved content, the production origin and indexing are configured; no future score is claimed here.

An earlier illustration filter/mask created a software-rendering bottleneck. Removing those effects retained the gradients and resolved the observed blocking-time problem. Local font preloading removed the measured font-layout shift. Favicon and accessible-logo-name issues found during QA were corrected.

## Visual review

The supplied composite reference and embedded Word design/sitemap images were inspected, along with the FxPro brand guidelines and every supplied asset variant. The implementation preserves the white/navy/lavender design, gradient CTAs, hero composition, five-card service row, page banners and compact footer. It uses provisional original vector/text brand artwork because no approved standalone de Fønde logo or bird was supplied.

Full-page desktop, tablet, mobile and compact screenshots are saved under `test-results/screenshots/`. Representative homepage, partner and service screenshots were visually inspected for hierarchy, clipping, overlap and spacing. The tablet illustration caption was repositioned after that review. The screenshot targets never become website backgrounds. Mock reviews and unapproved offer copy are not public.

## Remaining external checks and release limits

- Protected hosted routes, production Turnstile widget and deployment logs are checked as part of the release below.
- Approved artwork, operator/legal review, commercial approvals and genuine review permissions remain unresolved; both commercial flags stay false.
- Production-domain Lighthouse after launch approval, Safari/Firefox and real devices remain future checks. Current browser automation uses Chromium.
- The setup personal access token was exposed in chat. Revoke it after setup; rotate any other previously exposed private credentials before unrestricted access.

The local repository already contained the owner?s initial commit and a matching GitHub remote. Testing-release commit, push and deployment results are recorded below. Private source documents, environment files, dependencies, local tooling and test artifacts are ignored by Git. See `LAUNCH-CHECKLIST.md` before release.

## Real infrastructure verification ? testing release

These results are separate from the mocked suite and PGlite tests above.

- Real Supabase: four migrations applied without resets. Verified 14 RLS-enabled application tables, 36 indexes and 38 constraints. Public table privileges are denied. All nine privileged functions deny anon/authenticated execution and allow the service role.
- Auth: public and anonymous signup disabled; owner administrator created with a privately generated 24-character password. Real login, user verification, refresh, logout and revoked-role denial passed.
- CMS: uniquely named disposable fixtures exercised draft create/update/delete, publication/unpublication, authenticated CSV export and audit logging. Existing business records were preserved; temporary fixtures were cleaned up.
- Resend: the real API accepted the connectivity test with HTTP 200, and the message was verified in the owner?s Gmail inbox. Its send-scoped API key cannot read delivery metadata (HTTP 401); no webhook delivery status is invented.
- Real application mail: the owner-only confirmation email reached the owner?s inbox. Pending status, duplicate prevention, expiry rejection, explicit POST confirmation, idempotent reuse, unsubscribe and permanent suppression all passed. The final owner subscription status is unsubscribed.
- Subscriber management: authenticated search/status display and owner-containing CSV export passed.
- Cloudflare: official local pass/reject/spent-token responses verified against Siteverify; real production credentials rejected dummy tokens. Local application invalid-token rejection and HTTP 429 were verified. Shared PostgreSQL rate limits and expiry reset passed. Hosted real-widget checks are recorded with deployment verification below.
- No unlisted recipient was stored or emailed. Commercial approval flags remain false.

### Release status

Commit/push and protected deployment verification are in progress; this section will be updated after the release checks.
