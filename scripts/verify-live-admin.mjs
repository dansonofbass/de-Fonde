import fs from "node:fs";
import { randomUUID } from "node:crypto";
import { parseEnv } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { chromium } from "@playwright/test";
const env = parseEnv(fs.readFileSync(".env.local", "utf8")),
  admin = parseEnv(fs.readFileSync(".env.admin.local", "utf8"));
const db = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
);
const publicClient = () =>
  createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
const result = {};
let browser, userId;
let phase = "auth-api";
const check = (value, name) => {
  if (!value) throw new Error(name);
  result[name] = true;
};
try {
  const client = publicClient();
  const login = await client.auth.signInWithPassword({
    email: admin.ADMIN_EMAIL,
    password: admin.ADMIN_BOOTSTRAP_PASSWORD,
  });
  check(!login.error, "authLogin");
  userId = login.data.user.id;
  check(!(await client.auth.getUser()).error, "authGetUser");
  check(!(await client.auth.refreshSession()).error, "authRefresh");
  check(!(await client.auth.signOut({ scope: "local" })).error, "authLogout");
  const denied = await publicClient().from("subscribers").select("id");
  check([401, 403].includes(denied.status), "anonymousSubscriberReadDenied");
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ baseURL: "http://localhost:3000" });
  phase = "admin-login";
  await page.goto("/admin/login");
  await page
    .getByLabel("Email address", { exact: true })
    .fill(admin.ADMIN_EMAIL);
  await page
    .getByLabel("Password", { exact: true })
    .fill(admin.ADMIN_BOOTSTRAP_PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL("**/admin");
  check(
    await page
      .getByRole("heading", { name: "Administration", exact: true })
      .isVisible(),
    "adminBrowserLogin",
  );
  phase = "cms-draft";
  const slug = `integration-check-${randomUUID()}`;
  const beforeFixture = await db
    .from("utilities")
    .select("id")
    .eq("slug", slug);
  check(
    !beforeFixture.error && beforeFixture.data.length === 0,
    "uniqueUtilityFixtureAbsent",
  );
  const title = "Private integration check";
  await page.goto("/admin?tab=utilities");
  await page.getByLabel("Title", { exact: true }).fill(title);
  await page.getByLabel("Slug", { exact: true }).fill(slug);
  await page
    .getByLabel("Description", { exact: true })
    .fill(
      "Private draft for the authorized integration test. Not a published tool.",
    );
  await page.getByRole("button", { name: "Save record", exact: true }).click();
  await page.waitForURL("**message=saved");
  check(true, "cmsCreateDraft");
  await page.goto(
    "http://localhost:3000" +
      (await page
        .getByRole("row")
        .filter({ hasText: slug })
        .getByRole("link", { name: "Edit", exact: true })
        .getAttribute("href")),
  );
  await page
    .getByRole("heading", { name: "Edit record", exact: true })
    .waitFor();
  await page.getByLabel("Title", { exact: true }).fill(title + " updated");
  await page.getByRole("button", { name: "Save record", exact: true }).click();
  await page.waitForURL("**message=saved");
  check(true, "cmsUpdateDraft");
  await page.goto(
    "http://localhost:3000" +
      (await page
        .getByRole("row")
        .filter({ hasText: slug })
        .getByRole("link", { name: "Edit", exact: true })
        .getAttribute("href")),
  );
  await page
    .getByRole("heading", { name: "Edit record", exact: true })
    .waitFor();
  await page
    .getByLabel("Type DELETE to permanently delete this record")
    .fill("DELETE");
  await page
    .getByRole("button", { name: "Delete record", exact: true })
    .click();
  await page.waitForURL("**message=deleted");
  check(true, "cmsDeleteWithConfirmation");
  phase = "service-publish";
  const serviceSlug = `qa-integration-${randomUUID()}`;
  const beforeService = await db
    .from("services")
    .select("id")
    .eq("slug", serviceSlug);
  check(
    !beforeService.error && beforeService.data.length === 0,
    "uniqueServiceFixtureAbsent",
  );
  await page.goto("/admin?tab=services");
  await page
    .getByLabel("Title", { exact: true })
    .fill("Internal integration fixture");
  await page.getByLabel("Slug", { exact: true }).fill(serviceSlug);
  await page
    .getByLabel("Description", { exact: true })
    .fill("Disposable internal fixture. Not a real service or public offer.");
  await page
    .getByLabel("Advanced data (JSON)")
    .fill(JSON.stringify({ intro: "Internal fixture", items: [] }));
  await page.locator('select[name="status"]').selectOption("published");
  await page.getByRole("button", { name: "Save record", exact: true }).click();
  await page.waitForURL("**message=saved");
  check(
    await page
      .getByRole("row")
      .filter({ hasText: serviceSlug })
      .getByRole("cell", { name: "published", exact: true })
      .isVisible(),
    "cmsPublishFixture",
  );
  await page.goto("/services/" + serviceSlug);
  check(
    await page
      .getByRole("heading", { name: "A different direction." })
      .isVisible(),
    "internalFixtureNotPublic",
  );
  await page.goto("/admin?tab=services");
  await page.goto(
    "http://localhost:3000" +
      (await page
        .getByRole("row")
        .filter({ hasText: serviceSlug })
        .getByRole("link", { name: "Edit", exact: true })
        .getAttribute("href")),
  );
  await page
    .getByRole("heading", { name: "Edit record", exact: true })
    .waitFor();
  await page.locator('select[name="status"]').selectOption("draft");
  await page.getByRole("button", { name: "Save record", exact: true }).click();
  await page.waitForURL("**message=saved");
  check(true, "cmsUnpublishFixture");
  await page.goto(
    "http://localhost:3000" +
      (await page
        .getByRole("row")
        .filter({ hasText: serviceSlug })
        .getByRole("link", { name: "Edit", exact: true })
        .getAttribute("href")),
  );
  await page
    .getByRole("heading", { name: "Edit record", exact: true })
    .waitFor();
  await page
    .getByLabel("Type DELETE to permanently delete this record")
    .fill("DELETE");
  await page
    .getByRole("button", { name: "Delete record", exact: true })
    .click();
  await page.waitForURL("**message=deleted");
  phase = "export-audit";
  const csv = await page.request.post("/admin/export", {
    headers: { origin: "http://localhost:3000" },
  });
  check(
    csv.ok() &&
      (await csv.text()).startsWith("email,status,created_at,verified_at"),
    "authorizedCsvExport",
  );
  const logs = await db
    .from("audit_logs")
    .select("id", { count: "exact", head: true });
  check(!logs.error && logs.count >= 6, "auditRecordsWritten");
  phase = "role-revocation";
  await db.from("profiles").update({ role: "viewer" }).eq("id", userId);
  try {
    await page.goto("/admin");
    check(page.url().includes("/admin/login"), "revokedAdminDenied");
  } finally {
    await db.from("profiles").update({ role: "admin" }).eq("id", userId);
  }
  phase = "browser-logout";
  await page.goto("/admin");
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await page.waitForURL("**/admin/login");
  await page.goto("/admin");
  check(
    page.url().includes("/admin/login"),
    "browserLogoutAndAccessRestriction",
  );
  console.log("Live administrator checks:", result);
  fs.writeFileSync(
    ".tools/integration/admin-results.json",
    JSON.stringify(result, null, 2),
  );
} catch (error) {
  let message = String(error.message || error);
  for (const [key, value] of Object.entries({ ...env, ...admin }))
    if (value && /(KEY|SECRET|PASSWORD)/.test(key))
      message = message.split(value).join("[redacted]");
  console.error(
    "Live administrator verification failed in phase:",
    phase,
    message.slice(0, 1500),
  );
  fs.writeFileSync(
    ".tools/integration/admin-partial-results.json",
    JSON.stringify({ phase, result }, null, 2),
  );
  process.exitCode = 1;
} finally {
  if (userId)
    await db.from("profiles").update({ role: "admin" }).eq("id", userId);
  await browser?.close();
}
