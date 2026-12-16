# Local visual enhancement review

Preview: http://localhost:3000 — running with `next dev` on port 3000. This work is uncommitted and has not been pushed or deployed. Production remains at commit d5992f6.

## Implemented

- Decorative hero SVG: three-second line draw; slow moving highlights; fourteen-second bar motion; eighteen-second grid illumination; subtle desktop pointer following and parallax. No live prices or performance claims. CSS motion pauses offscreen and when the browser tab is hidden. Reduced-motion users receive the complete static chart; touch devices omit pointer effects and use simpler passive motion.
- Entrances: 560ms fade and 12px translation, with 70ms card stagger. IntersectionObserver runs each entrance once per page visit. Content remains visible without JavaScript; reduced-motion changes cancel active entrance effects.
- Cards: 3–4px lift, restrained shadows, border changes and arrow movement, with keyboard focus equivalents. Buttons have background and pressed feedback. Navigation underlines and mobile menu transitions are animated without changing the navigation structure.
- Backgrounds: richer navy hero; navy services with contrasting dark cards; off-white community section; navy newsletter with a restrained blue tone; charcoal footer with the unchanged original dark logo. Internal page headers are navy; reading panels remain light.
- Telegram: centralized official channel `https://t.me/deFondes`; reusable CTA in the hero, community section, community page, footer and mobile navigation. Uses the original SVG from https://telegram.org/img/t_logo.svg. Links open safely in a new tab. Discord behavior is retained.

## Referral configuration and remaining approvals

The exact supplied `https://direct-fxpro.com/en/partner/55008358` is stored in local `FXPRO_REFERRAL_URL` and documented in `.env.example`. No other stored environment values were changed. The existing affiliate configuration, hostname validation, tracking, country/entity restrictions and commercial gates remain intact. The homepage partner CTA still opens `/partners/fxpro`.

`direct-fxpro.com` has **not** been added to the approved-host allowlist: this exact hostname and its permitted use could not be confirmed from the public official partner page, https://www.fxpro.com/partners. Confirm it through the authenticated broker partner portal or written partner approval before allowlisting it. Country/entity approval, current risk warnings and existing launch/legal conditions remain required. No registration cashback or unapproved offer was enabled.

## Verification

- `pnpm lint`, `pnpm typecheck`, `pnpm build`: passed.
- `pnpm test`: 66 passed across 10 files.
- `pnpm test:e2e`: 55 passed across 320, 375, 768, 1024 and 1440px projects. Includes all public routes, navigation, internal partner discovery, legacy redirects, newsletter/admin fail-closed checks, token pages and consent persistence.
- New browser checks cover chart pointer behavior, offscreen pausing, reduced motion, readable content without JavaScript, safe Telegram destinations and the original dark footer logo. Axe audits pass at all five widths after hydration and entrance animations settle.
- Representative desktop/mobile screenshots were captured and inspected. Local preview checks reported no page/console errors. Passive chart movement was sampled over 400ms on both desktop and mobile; no frame-rate benchmark or low-end physical device claim is made.
- CSS/SVG/IntersectionObserver only; no new dependencies. Pointer movement uses requestAnimationFrame and imperative SVG updates, without continuous React rerenders. No horizontal overflow was found.
- Development-only CSP exception supports React's debugger as required by the installed Next.js guide. Production CSP is unchanged, and browser tests explicitly reject `unsafe-eval` in production responses.
- Secret audit passed. No marketing email was sent, production data was not modified, and no production environment, DNS or launch flags were changed. Live provider delivery and real Cloudflare challenges are not claimed as reverified.

Screenshots: `.tools/qa/enhancements/home-1440.png`, `home-375.png`, `community-1440.png`, `community-375.png`. All-route responsive captures are in `.tools/qa/enhancements/responsive/`. These artifacts are ignored by Git.

## Files changed

- `app/enhancements.css`, `app/layout.tsx`, `app/page.tsx`
- `components/artwork.tsx`, `components/navigation.tsx`, `components/site.tsx`, `components/service-detail.tsx`
- New `components/scroll-reveals.tsx`, `components/telegram-link.tsx`
- `lib/config.ts`, `.env.example`, local ignored `.env.local` (referral URL only)
- `public/images/telegram.svg`
- `next.config.ts` (development-only debugger support)
- `tests/e2e/enhancements.spec.ts`, `tests/e2e/site.spec.ts`, `tests/referrals.test.ts`
- This report. Next.js also maintains its generated `next-env.d.ts`; it was already marked modified when this task began.

Existing de Føndes logo files, palette and Montserrat font remain unchanged. Database, authentication, API logic, newsletter workflow and approval logic were retained.
