# Local partner and video update

Review URLs (development server remains running):

- http://localhost:3000/
- http://localhost:3000/partners
- http://localhost:3000/partners/fxpro

No commit, push, deployment, Vercel setting, production environment change or database mutation was performed.

## Layout and playback

The desktop header and hero together fill the first viewport. A ResizeObserver measures the actual header position/height, including an optional preview notice; the hero uses the remaining `100svh`. Content can expand on short or mobile screens. The chart is approximately 15–20% wider at desktop sizes, with the existing motion and pointer behavior retained.

The homepage partner section has two balanced columns and a bounded approximately half-viewport desktop height. The partner index also pairs its information with the video. On the dedicated page, the unchanged original FxPro logo now sits in an integrated white surface on the right of the navy hero. The main content pairs Discover FxPro and the gated buttons with video; relationship, availability and risk disclosures sit below. Mobile layouts stack naturally.

One unchanged 4,988,485-byte file is reused at `public/videos/fxpro.mp4`; its hash matches `design/video.mp4`. A 960×540 JPEG poster was extracted from the actual clip. Every video preserves 16:9 dimensions, uses `object-fit: contain`, native autoplay/muted/loop/playsInline, no native controls, and disabled Picture-in-Picture/remote playback. A discreet keyboard-accessible pause/play button is provided. The media source is attached only when sufficiently visible; playback pauses below 20% visibility or when the tab is hidden. Manual pause persists across scrolling. Reduced-motion users initially receive only the poster, with explicit playback available.

Telegram appears only in the footer, using a monochrome icon and matching silver-gray communication styling. The group contains Telegram, Discord and Phone. Discord uses the existing validated community destination or a visible Not configured state. `BUSINESS_PHONE` is an editable E.164 setting; blank/invalid values render Number pending and no dialing link. No business number was invented.

## Referral diagnosis and isolated verification

The exact `FXPRO_REFERRAL_URL=https://direct-fxpro.com/en/partner/55008358` is retained. The existing implementation uses a gated affiliate anchor and consent-based POST to `/api/referrals`, rather than a server redirect endpoint; this mechanism was preserved.

The inspected local configuration has `LEGAL_REVIEW_APPROVED=false` and `LAUNCH_APPROVED=false`. The destination hostname is absent from `PARTNER_APPROVED_HOSTS`. `requestCountry` deliberately returns no country on ordinary localhost because only Vercel country headers are trusted. Read-only inspection of the configured CMS found no FxPro partner record and no linked jurisdiction-warning record. These conditions explain the disabled button; setting a URL alone cannot satisfy them. Production settings were not read or changed during this local task, and these local findings are not asserted as a fresh production-environment audit.

An isolated development fixture supplied synthetic, clearly test-only approval and warning records through an in-memory HTTP store, with fake credentials and a separate localhost server. Clicking the actual enabled Visit FxPro link preserved the full supplied destination and partner ID; `/api/referrals` returned HTTP 204 and one event reached that test store. The external navigation was intercepted: zero broker requests were sent and zero production records changed. No application approval bypass or extra public route was added. The fixture was shut down afterward. Hostname legitimacy, broker/entity/country approval, current risk warnings and genuine commercial approvals remain required for real registration.

## Video/reference review limitations

Video Understanding metadata: approximately 30.016 seconds, 1920×1080, 25fps, with an audio track. Eleven frames were visually inspected across the clip. Visible overlays include product categories and “Trade responsibly: capital is at risk.” The ending (approximately 28.6s) includes McLaren and AS Monaco sponsorship claims; current rights, sponsorship status, creative approval, jurisdiction-specific warnings and suitability require confirmation before public publication. The soundtrack could not be reviewed in this environment; no claim is made that its spoken content has been cleared. All website instances remain muted. This local preview is not publication approval.

`design/fxproooo.webp` was absent in a recursive design-directory inspection. The dedicated-page logo placement follows the written instructions, but could not be compared against that annotated screenshot. Original video and logo files were not altered.

## Verification

- Lint, typecheck and production build passed.
- 66 unit tests passed.
- 42 partner/motion/browser checks passed across 320, 375, 768, 1024, 1440 and 1920px; seven existing desktop regression checks also passed (49 total).
- Checks cover viewport sizing, responsive layout, footer-only Telegram, inactive phone placeholder, exact internal CTA paths, video dimensions, muted inline playback, looping, manual pause, offscreen pause/resume and reduced-motion playback. Axe audits passed on the tested partner layout, and existing homepage/navigation/security/newsletter fail-closed regressions passed.
- Representative desktop/mobile screenshots were captured and visually inspected. No horizontal overflow or page JavaScript errors were found in these checks. No new dependencies were added. Secret audit passed.
- Supporting screenshots and redacted diagnostic results are under `.tools/qa/partner-update/` and are excluded from Git. No real email was sent. Live provider delivery, production admin actions and commercial approvals were not reverified.

## Main changed files for review

`app/page.tsx`, `app/partners/fxpro/page.tsx`, `app/layout.tsx`, `app/partner-layout.css`; shared site/editorial/promotion/Telegram components; new `PartnerVideo`, `HeaderMetrics` and `FooterCommunications` components; `lib/config.ts`, `.env.example`, `playwright.config.ts`, updated motion tests and new partner-layout browser tests; the single MP4 and poster under `public/videos/`.

Earlier uncommitted visual enhancements remain in the working tree. Their prior Telegram-placement notes in `LOCAL-ENHANCEMENTS.md` are superseded by this update.
