import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { beforeAll, afterAll, describe, it, expect } from "vitest";
const pg = new PGlite();
async function request(
  email: string,
  hash = "a".repeat(64),
  unsub = "b".repeat(64),
) {
  return (
    await pg.query<{ id: string | null }>(
      "select request_subscription($1,$2,$3,'test-policy') as id",
      [email, hash, unsub],
    )
  ).rows[0].id;
}
async function verify(hash = "a".repeat(64)) {
  return (
    await pg.query<{ ok: boolean }>("select verify_subscription($1) as ok", [
      hash,
    ])
  ).rows[0].ok;
}
beforeAll(async () => {
  await pg.exec(
    "create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key);",
  );
  for (const name of readdirSync("supabase/migrations").sort()) {
    const sql = readFileSync(`supabase/migrations/${name}`, "utf8").replace(
      "create extension if not exists pgcrypto;",
      "",
    );
    await pg.exec(sql);
  }
}, 30000);
afterAll(async () => {
  await pg.close();
});
describe("PostgreSQL newsletter lifecycle", () => {
  it("normalizes unique subscribers and records consent", async () => {
    const id = await request("first@example.com");
    expect(id).toBeTruthy();
    expect(
      await request("first@example.com", "c".repeat(64), "d".repeat(64)),
    ).toBeNull();
    const { rows } = await pg.query(
      "select * from consent_records where subscriber_id=$1",
      [id],
    );
    expect(rows).toHaveLength(1);
  });
  it("verifies once and safely accepts repeated verification", async () => {
    expect(await verify()).toBe(true);
    expect(await verify()).toBe(true);
    expect(
      (
        await pg.query<{ status: string }>(
          "select status from subscribers where email='first@example.com'",
        )
      ).rows[0].status,
    ).toBe("subscribed");
  });
  it("suppresses unsubscribed addresses and never silently resubscribes", async () => {
    expect(
      (
        await pg.query<{ ok: boolean }>(
          "select unsubscribe_subscription($1) as ok",
          ["b".repeat(64)],
        )
      ).rows[0].ok,
    ).toBe(true);
    expect(
      (
        await pg.query<{ ok: boolean }>(
          "select unsubscribe_subscription($1) as ok",
          ["b".repeat(64)],
        )
      ).rows[0].ok,
    ).toBe(true);
    expect(await verify()).toBe(false);
    expect(
      await request("first@example.com", "e".repeat(64), "f".repeat(64)),
    ).toBeNull();
  });
  it("rejects expired, unknown and stale verification tokens", async () => {
    await request("expired@example.com", "1".repeat(64), "2".repeat(64));
    await pg.exec(
      "update newsletter_tokens set expires_at=now()-interval '1 second' where hash=repeat('1',64)",
    );
    expect(await verify("1".repeat(64))).toBe(false);
    expect(await verify("0".repeat(64))).toBe(false);
  });
  it("safely retries failed email delivery", async () => {
    await request("retry@example.com", "3".repeat(64), "4".repeat(64));
    await pg.query("select fail_delivery($1)", ["3".repeat(64)]);
    expect(await verify("3".repeat(64))).toBe(false);
    expect(
      await request("retry@example.com", "5".repeat(64), "6".repeat(64)),
    ).toBeTruthy();
  });
  it("durably rate limits and resets expired windows", async () => {
    for (let i = 0; i < 3; i++)
      expect(
        (
          await pg.query<{ ok: boolean }>(
            "select consume_rate_limit('bucket',3,60) as ok",
          )
        ).rows[0].ok,
      ).toBe(true);
    expect(
      (
        await pg.query<{ ok: boolean }>(
          "select consume_rate_limit('bucket',3,60) as ok",
        )
      ).rows[0].ok,
    ).toBe(false);
    await pg.exec(
      "update rate_limits set expires_at=now()-interval '1 second'",
    );
    expect(
      (
        await pg.query<{ ok: boolean }>(
          "select consume_rate_limit('bucket',3,60) as ok",
        )
      ).rows[0].ok,
    ).toBe(true);
  });
  it("denies public subscriber tables and privileged functions", async () => {
    await pg.exec("set role anon");
    await expect(pg.query("select * from subscribers")).rejects.toThrow(
      /permission denied/,
    );
    await expect(pg.query("select verify_subscription('x')")).rejects.toThrow(
      /permission denied/,
    );
    await pg.exec("reset role");
  });
  it("requires role and atomically audits administrative changes", async () => {
    const id = "11111111-1111-4111-8111-111111111111";
    await pg.query("insert into auth.users values($1)", [id]);
    await expect(
      pg.query("select admin_save_record($1,$2,$3)", [
        id,
        "partners",
        {
          slug: "test",
          title: "Test",
          description: "",
          status: "draft",
          data: {},
        },
      ]),
    ).rejects.toThrow(/Forbidden/);
    await pg.query("insert into profiles(id,role) values($1,'admin')", [id]);
    await pg.query("select admin_save_record($1,$2,$3)", [
      id,
      "partners",
      {
        slug: "test",
        title: "Test",
        description: "",
        status: "draft",
        data: {},
      },
    ]);
    expect((await pg.query("select * from audit_logs")).rows).toHaveLength(1);
    await expect(
      pg.query("select admin_delete_record($1,$2,$3)", [id, "subscribers", id]),
    ).rejects.toThrow(/Invalid table/);
  });
});
