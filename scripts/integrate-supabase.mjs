import fs from "node:fs";
import { parseEnv } from "node:util";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const project = "jdskgrhvopgixzodylhk";
const local = parseEnv(fs.readFileSync(".env.local", "utf8"));
const setup = parseEnv(fs.readFileSync(".env.setup.local", "utf8"));
const admin = parseEnv(fs.readFileSync(".env.admin.local", "utf8"));
if (local.NEXT_PUBLIC_SUPABASE_URL !== `https://${project}.supabase.co`)
  throw new Error("Unexpected project");
if (!setup.SUPABASE_ACCESS_TOKEN)
  throw new Error("Private setup token is missing");
async function management(path, method = "GET", body) {
  const r = await fetch(
    `https://api.supabase.com/v1/projects/${project}${path}`,
    {
      method,
      headers: {
        Authorization: `Bearer ${setup.SUPABASE_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(60000),
    },
  );
  if (!r.ok) throw new Error(`Management API ${path} returned ${r.status}`);
  return r.json();
}
const sql = (query) => management("/database/query", "POST", { query });
const quote = (value) => `'${value.replaceAll("'", "''")}'`;
const tables = [
  "profiles",
  "partners",
  "services",
  "competitions",
  "testimonials",
  "utilities",
  "site_settings",
  "jurisdiction_warnings",
  "subscribers",
  "consent_records",
  "newsletter_tokens",
  "affiliate_events",
  "rate_limits",
  "audit_logs",
];
const names = tables.map(quote).join(",");
const before = await sql(
  `select tablename from pg_tables where schemaname='public' and tablename in (${names}) order by tablename`,
);
console.log("Application tables before setup:", before.length);
const apply = process.argv.includes("--apply");
if (apply) {
  await sql(
    `begin;create schema if not exists supabase_migrations;create table if not exists supabase_migrations.schema_migrations(version text primary key,statements text[],name text);create table if not exists supabase_migrations.defonde_checksums(version text primary key,checksum text not null);commit;`,
  );
  const applied = await sql(
    "select version from supabase_migrations.schema_migrations",
  );
  const checksums = await sql(
    "select version,checksum from supabase_migrations.defonde_checksums",
  );
  const pending = [];
  for (const name of fs
    .readdirSync("supabase/migrations")
    .filter((n) => /^\d+_.*\.sql$/.test(n))
    .sort()) {
    const version = name.split("_")[0],
      content = fs.readFileSync(`supabase/migrations/${name}`, "utf8"),
      checksum = createHash("sha256").update(content).digest("hex");
    const previous = checksums.find((r) => r.version === version);
    if (previous && previous.checksum !== checksum)
      throw new Error(`Migration checksum mismatch: ${name}`);
    if (!applied.some((r) => r.version === version))
      pending.push({ name, version, content, checksum });
  }
  if (before.length && pending.some((m) => m.version === "202612090001"))
    throw new Error(
      "Existing application tables require migration-history reconciliation; refusing to overwrite",
    );
  if (pending.length) {
    await sql(
      `begin;select pg_advisory_xact_lock(hashtext('defonde-migrations'));${pending.map((m) => `${m.content}\ninsert into supabase_migrations.schema_migrations(version,name,statements) values(${quote(m.version)},${quote(m.name)},array[${quote(m.content)}]);insert into supabase_migrations.defonde_checksums(version,checksum) values(${quote(m.version)},${quote(m.checksum)});`).join("\n")}notify pgrst,'reload schema';commit;`,
    );
  }
  console.log(
    "Migrations applied:",
    pending.map((m) => m.name),
  );
  const auth = await management("/config/auth", "PATCH", {
    disable_signup: true,
    external_anonymous_users_enabled: false,
    site_url: "https://defonde.vercel.app",
    uri_allow_list: "http://localhost:3000/**,https://defonde.vercel.app/**",
  });
  console.log("Public registration disabled:", auth.disable_signup === true);
  const sb = createClient(
    local.NEXT_PUBLIC_SUPABASE_URL,
    local.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const users = await sb.auth.admin.listUsers({ page: 1, perPage: 100 });
  if (users.error) throw new Error("Unable to inspect admin account");
  let user = users.data.users.find((u) => u.email === admin.ADMIN_EMAIL);
  if (!user) {
    const created = await sb.auth.admin.createUser({
      email: admin.ADMIN_EMAIL,
      password: admin.ADMIN_BOOTSTRAP_PASSWORD,
      email_confirm: true,
      app_metadata: { defonde_admin: true },
    });
    if (created.error) throw new Error("Unable to create administrator");
    user = created.data.user;
  }
  const profile = await sb
    .from("profiles")
    .upsert({ id: user.id, role: "admin" });
  if (profile.error) throw new Error("Unable to grant administrator profile");
  console.log("Administrator account/profile ready. Password withheld.");
}
const tableSecurity = await sql(
  `select c.relname as name,c.relrowsecurity as rls,has_table_privilege('anon',c.oid,'SELECT') as anon_select,has_table_privilege('anon',c.oid,'INSERT') as anon_insert,has_table_privilege('authenticated',c.oid,'SELECT') as authenticated_select from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname in (${names}) order by c.relname`,
);
const functions = await sql(
  `select p.proname as name,p.prosecdef as security_definer,has_function_privilege('anon',p.oid,'EXECUTE') as anon_execute,has_function_privilege('authenticated',p.oid,'EXECUTE') as authenticated_execute,has_function_privilege('service_role',p.oid,'EXECUTE') as service_execute from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in ('consume_rate_limit','request_subscription','fail_delivery','verify_subscription','unsubscribe_subscription','admin_save_record','admin_delete_record','admin_suppress_subscriber','referral_totals') order by p.proname`,
);
const indexes = await sql(
  `select tablename,count(*)::int as count from pg_indexes where schemaname='public' and tablename in (${names}) group by tablename order by tablename`,
);
const constraints = await sql(
  `select contype,count(*)::int as count from pg_constraint c join pg_namespace n on n.oid=c.connamespace where n.nspname='public' group by contype`,
);
const auth = await management("/config/auth");
const result = {
  project,
  migrations: await sql(
    "select version,name from supabase_migrations.schema_migrations order by version",
  ),
  tableSecurity,
  functions,
  indexes,
  constraints,
  signupDisabled: auth.disable_signup === true,
};
fs.writeFileSync(
  ".tools/integration/supabase-results.json",
  JSON.stringify(result, null, 2),
  { mode: 0o600 },
);
console.log("Verification:", {
  tables: tableSecurity.length,
  rlsAllEnabled:
    tableSecurity.length === 14 && tableSecurity.every((t) => t.rls),
  publicPrivilegesDenied: tableSecurity.every(
    (t) => !t.anon_select && !t.anon_insert && !t.authenticated_select,
  ),
  privilegedFunctions: functions.length,
  functionPrivilegesRestricted: functions.every(
    (f) =>
      f.security_definer &&
      !f.anon_execute &&
      !f.authenticated_execute &&
      f.service_execute,
  ),
  signupDisabled: result.signupDisabled,
  indexes: indexes.reduce((n, x) => n + x.count, 0),
  constraints: constraints.reduce((n, x) => n + x.count, 0),
});
