import { describe, it, expect, vi } from "vitest";
const mocks = vi.hoisted(() => ({ admin: vi.fn(), db: vi.fn() }));
vi.mock("@/lib/db", () => ({ requireAdmin: mocks.admin, db: mocks.db }));
import {
  saveRecord,
  deleteRecord,
  suppressSubscriber,
  exportSubscribers,
  retryWelcome,
  retryConfirmation,
} from "../app/admin/actions";
describe("every admin mutation independently checks authorization", () => {
  it.each([
    saveRecord,
    deleteRecord,
    suppressSubscriber,
    exportSubscribers,
    retryWelcome,
    retryConfirmation,
  ])("rejects unauthorized calls before touching data", async (action) => {
    mocks.admin.mockRejectedValue(new Error("Unauthorized"));
    await expect(action(new FormData())).rejects.toThrow("Unauthorized");
    expect(mocks.db).not.toHaveBeenCalled();
  });
});
