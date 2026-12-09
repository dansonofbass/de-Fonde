# Verification report

Verified locally on 9 December 2026. The production build was served with `next start`; no external deployment was created.

## Automated checks

| Check                                               | Result                                                                     |
| --------------------------------------------------- | -------------------------------------------------------------------------- |
| TypeScript, including generated Next.js route types | Passed                                                                     |
| ESLint                                              | Passed, no warnings                                                        |
| Vitest                                              | 51 tests across 8 files passed                                             |
| Production build                                    | Passed; public routes generated and admin/API/token routes server-rendered |
| Playwright                                          | 24 tests passed across 320px, 375px, 768px and 1440px                      |
| Accessibility checks                                | No WCAG A/AA violations in the tested homepage at all four viewports       |
| Production dependency audit                         | No known vulnerabilities reported by `pnpm audit --prod`                   |

The browser suite visits all 14 public routes in each viewport, checks headings, metadata, canonical URLs, security headers, overflow, JavaScript errors and missing/fake actions, and captures full-page screenshots. It also exercises navigation, mobile menus, unchecked newsletter consent, missing configuration, unauthorized admin/CSV access, invalid token confirmation and reversible privacy choices.

PostgreSQL tests execute the real SQL migrations in PGlite with a stand-in for Supabase's existing Auth schema and roles. They verify duplicate prevention, consent records, token expiry/reuse, suppression, safe delivery retries, durable rate-limit windows, public privilege denial and audited admin changes. HTTP tests use mocked provider boundaries; they are not evidence of live email delivery or an operational Supabase project.

## Lighthouse measurements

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

## External checks still required

- Live Supabase Auth sign-in/out and refresh, role revocation, admin CRUD/publication, CSV download and production RLS.
- Real Turnstile hostname/action validation, managed-widget rendering and real Resend sender delivery, retries and suppression.
- Vercel country-header behavior, actual approved broker destinations/entities and current jurisdiction warnings.
- Approved brand artwork, operator details, legal review, campaign approvals and genuine testimonial permission.
- Production-domain Lighthouse, indexing and canonical checks, plus Safari/Firefox and real-device verification. Local Chromium emulation does not establish those results.

The repository has a local `main` branch, no commits or remote, and no push or deployment. Private source documents, environment files, dependencies, local tooling and test artifacts are ignored by Git. See `LAUNCH-CHECKLIST.md` before release.
