import {
  emailKinds,
  renderEmail,
  type EmailKind,
} from "@/lib/emails/templates";
export const dynamic = "force-dynamic";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ kind: string }> },
) {
  if (process.env.NODE_ENV !== "development")
    return new Response(null, { status: 404 });
  const { kind } = await params;
  if (!emailKinds.includes(kind as EmailKind))
    return new Response(null, { status: 404 });
  const sample = "https://www.defondes.com";
  const email = await renderEmail(kind as EmailKind, {
    confirmationUrl: `${sample}/newsletter/verify#token=preview-only-not-a-real-token`,
    unsubscribeUrl: `${sample}/newsletter/unsubscribe#token=preview-only-not-a-real-token`,
  });
  return new Response(
    new URL(req.url).searchParams.has("text") ? email.text : email.html,
    {
      headers: {
        "Content-Type": new URL(req.url).searchParams.has("text")
          ? "text/plain; charset=utf-8"
          : "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
        "Content-Security-Policy":
          "default-src 'none'; img-src https://www.defondes.com; font-src https://www.defondes.com; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'",
      },
    },
  );
}
