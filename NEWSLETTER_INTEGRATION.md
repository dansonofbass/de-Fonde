# Newsletter integration

The newsletter supports explicit consent, server-side Cloudflare Turnstile verification, durable rate limits, double opt-in, explicit resubscription, and unsubscribe suppression. Branded React Email templates provide HTML and plain-text confirmation, welcome, editorial sample, and optional unsubscribe notifications.

## Controlled release

Keep NEWSLETTER_MODE=test and configure NEWSLETTER_TEST_RECIPIENTS privately with explicitly approved addresses. Existing legal and commercial approval flags must remain unchanged. No campaign or automatic editorial broadcast is enabled.

| Setting                    | Required value                                    |
| -------------------------- | ------------------------------------------------- |
| NEWSLETTER_FROM_EMAIL      | de Føndes <news@defondes.com>                     |
| NEWSLETTER_REPLY_TO_EMAIL  | support@defondes.com                              |
| NEWSLETTER_SENDER_VERIFIED | true only after domain authentication is verified |
| NEXT_PUBLIC_SITE_URL       | https://www.defondes.com                          |
| TURNSTILE_MODE             | production                                        |
| RESEND_API_KEY             | Server-only key authorized for the sender         |
| NEWSLETTER_TEST_RECIPIENTS | Approved recipients, supplied privately           |

Retain the existing Supabase credentials, Turnstile keys, and rate-limit secret. Never place credentials or subscriber data in Git. Saved Vercel environment changes take effect through a deployment.

## Database and delivery

Migration `202612230001_newsletter_delivery.sql` was already applied to the connected backend. Verify its recorded version and checksum; do not reapply it during deployment. The migration adds delivery tracking, explicit rejoin, suppression metadata, and atomic welcome queuing. It does not send emails by itself.

Fresh resubscription consent and the previous consent/unsubscribe history are preserved. Confirmation requires an explicit POST; GET requests cannot activate or unsubscribe an address. Only token hashes are stored. Confirmation links expire after 24 hours.

Welcome delivery uses a unique subscriber record, a database claim, and a stable Resend idempotency key. Repeated confirmation does not send another accepted welcome. Retry claims stop after 23 hours to stay within the provider idempotency retention period; older uncertain outcomes need manual review. No unconditional exactly-once guarantee is made across arbitrary provider failures.

The authenticated `/admin/newsletter` interface displays attempts, provider acceptance, sanitized errors, timestamps, and eligible retries. Provider acceptance alone does not prove inbox delivery.

## Templates and previews

Templates use the unchanged `public/images/brand/glasslogo.png`, the official brand palette, responsive table layouts, Montserrat with fallback fonts, and plain-text alternatives. Production artwork: https://www.defondes.com/images/brand/glasslogo.png.

Development-only previews:

- http://localhost:3000/dev/emails/confirmation
- http://localhost:3000/dev/emails/welcome
- http://localhost:3000/dev/emails/editorial
- http://localhost:3000/dev/emails/unsubscribe

Append `?text` for plain text. Preview links contain mock tokens, never send email, and return HTTP 404 in production. The editorial sample is explicitly educational sample content. Additional unsubscribe notifications are not sent automatically.

## Verification

The controlled local lifecycle test verified real Siteverify, Supabase, Resend acceptance, inbox receipt, domain authentication, explicit confirmation, welcome deduplication, and preservation of prior consent/unsubscribe history. Private recipients, message identifiers, inbox links, snapshots, and backups are intentionally excluded from this document and Git.

Required release checks: lint, typecheck, unit/database tests, production build, browser confirmation/scanner-safety tests, and production preview isolation. Local verification passed 78 automated tests and eight relevant desktop/mobile browser tests. The isolated browser-test build uses two static workers to fit workstation memory.

After deployment, verify the canonical production origin, production Turnstile/Siteverify, the authenticated delivery dashboard, unchanged artwork, and HTTPS email action links. A completely fresh production subscription needs an explicitly approved additional recipient. Do not reset existing subscriber state to manufacture a test.

Public activation remains gated on legal/privacy/consent review, production verification, and native Outlook/Apple Mail visual checks. Until those requirements are satisfied, keep restricted test mode and the existing launch gates.
