import { NextResponse } from "next/server";
import { exportSubscribers } from "../actions";
import { sameOrigin } from "@/lib/security";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return new NextResponse("Forbidden", { status: 403 });
  try {
    const rows = await exportSubscribers();
    const cell = (v: unknown) =>
      `"${String(v ?? "")
        .replace(/^[=+@-]/, "'$&")
        .replaceAll('"', '""')}"`;
    const encoder = new TextEncoder();
    let offset = 0;
    const csv = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(
          encoder.encode("email,status,created_at,verified_at\r\n"),
        );
      },
      pull(controller) {
        const chunk = rows
          .slice(offset, offset + 500)
          .map((r) =>
            [r.email, r.status, r.created_at, r.verified_at]
              .map(cell)
              .join(","),
          )
          .join("\r\n");
        offset += 500;
        if (chunk) controller.enqueue(encoder.encode(chunk + "\r\n"));
        if (offset >= rows.length) controller.close();
      },
    });
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="subscribers.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new NextResponse("Forbidden", { status: 403 });
  }
}
