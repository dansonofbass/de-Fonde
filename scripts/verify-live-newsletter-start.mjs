import fs from "node:fs";
import { parseEnv } from "node:util";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { chromium } from "@playwright/test";
const env = parseEnv(fs.readFileSync(".env.local", "utf8")),
  admin = parseEnv(fs.readFileSync(".env.admin.local", "utf8"));
const db = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } },
);
let browser,
  phase = "start";
const result = {};
const check = (value, name) => {
  if (!value) throw new Error(name);
  result[name] = true;
};
try {
  const existing = await db
    .from("subscribers")
    .select("id,status")
    .eq("email", admin.ADMIN_EMAIL);
  check(
    !existing.error && existing.data.length === 0,
    "ownerNotPreviouslySubscribed",
  );
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ baseURL: "http://localhost:3000" });
  phase = "load-local-widget";
  await page.goto("/newsletter");
  const button = page.getByRole("button", { name: "Subscribe", exact: true });
  await button.waitFor();
  await page.waitForFunction(
    () => !document.querySelector(".newsletter-form button")?.disabled,
    { timeout: 45000 },
  );
  check(true, "officialLocalWidgetPassed");
  await page
    .getByRole("textbox", { name: "Email address", exact: true })
    .fill(admin.ADMIN_EMAIL);
  await page.getByRole("checkbox").check();
  phase = "first-subscription";
  await button.click();
  await page
    .getByRole("status")
    .filter({ hasText: "If this address is eligible" })
    .waitFor({ timeout: 30000 });
  const first = await db
    .from("subscribers")
    .select("id,status")
    .eq("email", admin.ADMIN_EMAIL)
    .single();
  check(
    !first.error && first.data.status === "pending",
    "pendingSubscriberStored",
  );
  const tokens = await db
    .from("newsletter_tokens")
    .select("delivered,kind")
    .eq("subscriber_id", first.data.id)
    .eq("kind", "verify");
  check(
    tokens.data?.length === 1 && tokens.data[0].delivered === true,
    "verificationEmailAcceptedByResend",
  );
  phase = "duplicate";
  await page.waitForFunction(
    () => !document.querySelector(".newsletter-form button")?.disabled,
  );
  await button.click();
  await page
    .getByRole("status")
    .filter({ hasText: "If this address is eligible" })
    .waitFor();
  const duplicate = await db
    .from("subscribers")
    .select("id")
    .eq("email", admin.ADMIN_EMAIL);
  const afterTokens = await db
    .from("newsletter_tokens")
    .select("kind")
    .eq("subscriber_id", first.data.id)
    .eq("kind", "verify");
  check(
    duplicate.data.length === 1 && afterTokens.data.length === 1,
    "duplicatePrevented",
  );
  phase = "recipient-restriction";
  await page.waitForFunction(
    () => !document.querySelector(".newsletter-form button")?.disabled,
  );
  await page
    .getByRole("textbox", { name: "Email address", exact: true })
    .fill("outside@example.com");
  await button.click();
  await page
    .getByRole("status")
    .filter({ hasText: "If this address is eligible" })
    .waitFor();
  const outside = await db
    .from("subscribers")
    .select("id")
    .eq("email", "outside@example.com");
  check(outside.data.length === 0, "unlistedAddressNotStored");
  phase = "invalid-challenge";
  const missing = await page.request.post("/api/newsletter", {
    headers: { origin: "http://localhost:3000" },
    data: { email: admin.ADMIN_EMAIL, consent: true, token: "" },
  });
  check(missing.status() === 400, "missingTokenRejected");
  const invalid = await page.request.post("/api/newsletter", {
    headers: { origin: "http://localhost:3000" },
    data: { email: admin.ADMIN_EMAIL, consent: true, token: "invalid" },
  });
  check(invalid.status() === 400, "invalidTokenRejected");
  phase = "durable-limit";
  const key = "integration-durable-" + randomUUID();
  const hits = [];
  for (let i = 0; i < 3; i++) {
    const r = await db.rpc("consume_rate_limit", {
      bucket_key: key,
      max_hits: 2,
      window_seconds: 2,
    });
    if (r.error) throw new Error("Rate RPC failed");
    hits.push(r.data);
  }
  check(
    JSON.stringify(hits) === "[true,true,false]",
    "durableRateLimitEnforced",
  );
  await new Promise((resolve) => setTimeout(resolve, 2200));
  const reset = await db.rpc("consume_rate_limit", {
    bucket_key: key,
    max_hits: 2,
    window_seconds: 2,
  });
  check(reset.data === true, "rateWindowResets");
  fs.writeFileSync(
    ".tools/integration/newsletter-start-results.json",
    JSON.stringify(result, null, 2),
  );
  console.log("Live newsletter start:", result);
} catch (error) {
  console.error(
    "Live newsletter check failed in phase:",
    phase,
    String(error.message)
      .replace(/[a-f0-9]{64}/g, "[redacted-token]")
      .slice(0, 600),
  );
  fs.writeFileSync(
    ".tools/integration/newsletter-start-partial.json",
    JSON.stringify({ phase, result }, null, 2),
  );
  process.exitCode = 1;
} finally {
  await browser?.close();
}
