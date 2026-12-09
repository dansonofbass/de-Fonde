import { describe, it, expect, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  admin: vi.fn(),
  db: vi.fn(),
  audit: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ requireAdmin: mocks.admin, db: mocks.db }));
import { POST } from "../app/admin/export/route";
describe("authorized CSV export", () => {
  it("paginates beyond a single database batch, audits and escapes formulas", async () => {
    const rows = Array.from({ length: 1002 }, (_, i) => ({
      email: i === 0 ? "+formula@example.com" : `reader${i}@example.com`,
      status: "subscribed",
      created_at: "2026-12-09",
      verified_at: "2026-12-09",
    }));
    mocks.admin.mockResolvedValue({ id: "admin-id" });
    mocks.audit.mockResolvedValue({ error: null });
    const range = vi.fn(async (a: number, b: number) => ({
      data: rows.slice(a, b + 1),
      error: null,
    }));
    mocks.db.mockImplementation(() => ({
      from: (table: string) =>
        table === "audit_logs"
          ? { insert: mocks.audit }
          : { select: () => ({ order: () => ({ range }) }) },
    }));
    const response = await POST(
      new Request("http://localhost:3000/admin/export", {
        method: "POST",
        headers: { origin: "http://localhost:3000" },
      }),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const csv = await response.text();
    expect(csv.trim().split("\r\n")).toHaveLength(1003);
    expect(csv).toContain('"\'+formula@example.com"');
    expect(range).toHaveBeenCalledTimes(2);
    expect(mocks.audit).toHaveBeenCalledWith(
      expect.objectContaining({
        actor: "admin-id",
        action: "export",
        resource_id: "1002",
      }),
    );
  });
});
