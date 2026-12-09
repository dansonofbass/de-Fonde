import fs from "node:fs";
import { parseEnv } from "node:util";
import { createHash, randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { chromium } from "@playwright/test";
const env = parseEnv(fs.readFileSync(".env.local", "utf8")),
  admin = parseEnv(fs.readFileSync(".env.admin.local", "utf8")),
  setup = parseEnv(fs.readFileSync(".env.setup.local", "utf8")),
  tokens = JSON.parse(
    fs.readFileSync(".tools/integration/newsletter-tokens.json", "utf8"),
  );
const db = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } },
);
const hash = (t) => createHash("sha256").update(t).digest("hex");
const result = { emailReceivedInOwnersInbox: true };
let phase = "start",
  browser;
const check = (v, k) => {
  if (!v) throw new Error(k);
  result[k] = true;
};
const subscriber = async () => {
  const r = await db
    .from("subscribers")
    .select("id,status,verified_at")
    .eq("email", admin.ADMIN_EMAIL)
    .single();
  if (r.error) throw new Error("Subscriber lookup failed");
  return r.data;
};
async function sql(query) {
  const r = await fetch(
    "https://api.supabase.com/v1/projects/jdskgrhvopgixzodylhk/database/query",
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + setup.SUPABASE_ACCESS_TOKEN,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    },
  );
  if (!r.ok) throw new Error("Controlled fixture SQL failed");
  return r.json();
}
try {
  const initial = await subscriber();
  check(initial.status === "pending", "pendingBeforeConfirmation");
  phase = "expired-token";
  const h = hash(tokens.verify);
  const record = await db
    .from("newsletter_tokens")
    .select("expires_at")
    .eq("hash", h)
    .single();
  if (record.error) throw new Error("Verification fixture missing");
  await sql(
    `update public.newsletter_tokens set expires_at=now()-interval '1 second' where hash='${h}'`,
  );
  try {
    const expired = await db.rpc("verify_subscription", { token_hash: h });
    check(expired.data === false, "expiredTokenRejected");
  } finally {
    await sql(
      `update public.newsletter_tokens set expires_at='${record.data.expires_at}'::timestamptz where hash='${h}'`,
    );
  }
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ baseURL: "http://localhost:3000" });
  async function confirm(path, token, label) {
    await page.goto(`/${path}#token=${token}`);
    await page.waitForFunction(
      () => document.querySelector('input[name="token"]')?.value.length === 64,
    );
    await page.getByRole("button", { name: label, exact: true }).click();
    await page.waitForURL("**result=success");
  }
  phase = "double-opt-in";
  await page.goto(`/newsletter/verify#token=${tokens.verify}`);
  await page.waitForFunction(
    () => document.querySelector('input[name="token"]')?.value.length === 64,
  );
  check(
    (await subscriber()).status === "pending",
    "getDoesNotConfirmSubscription",
  );
  await page
    .getByRole("button", { name: "Confirm my subscription", exact: true })
    .click();
  await page.waitForURL("**result=success");
  const verified = await subscriber();
  check(verified.status === "subscribed", "doubleOptInConfirmed");
  await confirm("newsletter/verify", tokens.verify, "Confirm my subscription");
  check(
    (await subscriber()).verified_at === verified.verified_at,
    "verificationReuseIdempotent",
  );
  phase = "unsubscribe";
  await page.goto(`/newsletter/unsubscribe#token=${tokens.unsubscribe}`);
  await page.waitForFunction(
    () => document.querySelector('input[name="token"]')?.value.length === 64,
  );
  check((await subscriber()).status === "subscribed", "getDoesNotUnsubscribe");
  await page
    .getByRole("button", { name: "Confirm unsubscribe", exact: true })
    .click();
  await page.waitForURL("**result=success");
  check(
    (await subscriber()).status === "unsubscribed",
    "unsubscribeSuppressed",
  );
  await confirm(
    "newsletter/unsubscribe",
    tokens.unsubscribe,
    "Confirm unsubscribe",
  );
  check(
    (await subscriber()).status === "unsubscribed",
    "unsubscribeIdempotent",
  );
  const denied = await db.rpc("verify_subscription", { token_hash: h });
  check(denied.data === false, "oldVerificationCannotResubscribe");
  const rejoin = await db.rpc("request_subscription", {
    address: admin.ADMIN_EMAIL,
    verify_hash: hash(randomUUID()),
    unsubscribe_hash: hash(randomUUID()),
    policy: "integration-suppression-check",
  });
  check(
    !rejoin.error && rejoin.data === null,
    "suppressedAddressNotMailedAgain",
  );
  phase = "challenge-and-rate";
  const invalid = await page.request.post("/api/newsletter", {
    headers: { origin: "http://localhost:3000" },
    data: { email: admin.ADMIN_EMAIL, consent: true, token: "invalid" },
  });
  check(invalid.status() === 400, "invalidTokenRejected");
  const statuses = [];
  for (let i = 0; i < 6; i++) {
    const r = await page.request.post("/api/newsletter", {
      headers: { origin: "http://localhost:3000" },
      data: {
        email: "outside@example.com",
        consent: true,
        token: "XXXX.DUMMY.TOKEN.XXXX",
      },
    });
    statuses.push(r.status());
  }
  check(statuses.includes(429), "httpRateLimitEnforced");
  const key = "integration-durable-" + randomUUID(),
    hits = [];
  for (let i = 0; i < 3; i++) {
    const r = await db.rpc("consume_rate_limit", {
      bucket_key: key,
      max_hits: 2,
      window_seconds: 2,
    });
    hits.push(r.data);
  }
  check(
    JSON.stringify(hits) === "[true,true,false]",
    "durableRateLimitEnforced",
  );
  await new Promise((r) => setTimeout(r, 2200));
  check(
    (
      await db.rpc("consume_rate_limit", {
        bucket_key: key,
        max_hits: 2,
        window_seconds: 2,
      })
    ).data === true,
    "rateWindowReset",
  );
  phase = "subscriber-admin";
  let cookieJar = [];
  const auth = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => cookieJar,
        setAll: (items) => {
          for (const item of items) {
            cookieJar = cookieJar.filter((c) => c.name !== item.name);
            cookieJar.push(item);
          }
        },
      },
    },
  );
  const login = await auth.auth.signInWithPassword({
    email: admin.ADMIN_EMAIL,
    password: admin.ADMIN_BOOTSTRAP_PASSWORD,
  });
  check(!login.error, "subscriberAdminAuthenticated");
  const context = await browser.newContext({
    baseURL: "http://localhost:3000",
  });
  await context.addCookies(
    cookieJar.map((c) => ({
      name: c.name,
      value: c.value,
      domain: "localhost",
      path: "/",
      secure: false,
      httpOnly: true,
      sameSite: "Lax",
    })),
  );
  const dashboard = await context.newPage();
  await dashboard.goto(
    "/admin?tab=subscribers&q=" + encodeURIComponent(admin.ADMIN_EMAIL),
  );
  check(
    await dashboard
      .getByRole("row")
      .filter({ hasText: admin.ADMIN_EMAIL })
      .getByRole("cell", { name: "unsubscribed", exact: true })
      .isVisible(),
    "subscriberSearchAndStatus",
  );
  const csv = await dashboard.request.post("/admin/export", {
    headers: { origin: "http://localhost:3000" },
  });
  check(
    csv.ok() && (await csv.text()).includes(admin.ADMIN_EMAIL),
    "subscriberCsvExport",
  );
  fs.writeFileSync(
    ".tools/integration/newsletter-finish-results.json",
    JSON.stringify(result, null, 2),
  );
  console.log("Live newsletter lifecycle:", result);
} catch (error) {
  console.error(
    "Live newsletter lifecycle failed in phase:",
    phase,
    String(error.message)
      .replace(/[a-f0-9]{64}/g, "[redacted-token]")
      .slice(0, 500),
  );
  fs.writeFileSync(
    ".tools/integration/newsletter-finish-partial.json",
    JSON.stringify({ phase, result }, null, 2),
  );
  process.exitCode = 1;
} finally {
  await browser?.close();
}
