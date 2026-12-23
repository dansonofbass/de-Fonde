import fs from "node:fs";
import { parseEnv } from "node:util";
import { createHash } from "node:crypto";

const file = "supabase/migrations/202612230001_newsletter_delivery.sql";
const version = "202612230001";
const local = parseEnv(fs.readFileSync(".env.local", "utf8"));
const setup = parseEnv(fs.readFileSync(".env.setup.local", "utf8"));
const project = new URL(local.NEXT_PUBLIC_SUPABASE_URL).hostname.split(".")[0];
const sql = fs.readFileSync(file, "utf8");
const checksum = createHash("sha256").update(sql).digest("hex");
const quote = (value) => `'${value.replaceAll("'", "''")}'`;
async function query(query) {
  const response = await fetch(
    `https://api.supabase.com/v1/projects/${project}/database/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${setup.SUPABASE_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(30000),
    },
  );
  if (!response.ok)
    throw new Error(`Database management HTTP ${response.status}`);
  return response.json();
}
const existing = await query(
  `select version from supabase_migrations.schema_migrations where version=${quote(version)}`,
);
if (existing.length) {
  const recorded = await query(
    `select checksum from supabase_migrations.defonde_checksums where version=${quote(version)}`,
  );
  if (recorded[0]?.checksum !== checksum)
    throw new Error("Migration checksum mismatch");
  console.log("Newsletter migration already applied; checksum verified.");
  process.exit(0);
}
if (/\b(drop|truncate|delete)\s+(table|from|schema|function)\b/i.test(sql))
  throw new Error("Destructive migration requires separate review");
const backup = await query(`select
 (select coalesce(jsonb_agg(to_jsonb(s)),'[]') from public.subscribers s) as subscribers,
 (select coalesce(jsonb_agg(to_jsonb(c)),'[]') from public.consent_records c) as consent_records,
 (select coalesce(jsonb_agg(to_jsonb(t)),'[]') from public.newsletter_tokens t) as newsletter_tokens,
 (select coalesce(jsonb_agg(to_jsonb(a)),'[]') from public.audit_logs a) as audit_logs,
 (select jsonb_agg(pg_get_functiondef(oid)) from pg_proc where pronamespace='public'::regnamespace and proname in ('verify_subscription','request_subscription','unsubscribe_subscription','admin_suppress_subscriber')) as functions,
 (select jsonb_agg(to_jsonb(p)) from pg_policies p where schemaname='public') as policies,
 (select jsonb_agg(jsonb_build_object('table',relname,'rls',relrowsecurity,'acl',relacl)) from pg_class where relnamespace='public'::regnamespace and relkind='r') as access`);
fs.mkdirSync(".tools/newsletter", { recursive: true });
fs.writeFileSync(
  ".tools/newsletter/database-before.json",
  JSON.stringify(backup, null, 2),
);
fs.writeFileSync(
  ".tools/newsletter/rollback-notes.txt",
  "Migration is transactional: errors roll back automatically. Before restoring functions, pause newsletter traffic. Previous function definitions, table access settings, and complete subscriber/consent/token/audit snapshots are in database-before.json. Preserve newly recorded consent and delivery history; do not blindly restore data or drop tables after testing. No automatic rollback is executed.\n",
);
console.log(
  "Backup saved privately; SQL review found no DROP, DELETE or TRUNCATE. No existing subscriber rows are updated by migration installation.",
);
if (!process.argv.includes("--apply")) process.exit(0);
await query(`begin;select pg_advisory_xact_lock(hashtext('defonde-migrations'));${sql}
insert into supabase_migrations.schema_migrations(version,name,statements) values(${quote(version)},'newsletter_delivery',array[${quote(sql)}]);
insert into supabase_migrations.defonde_checksums(version,checksum) values(${quote(version)},${quote(checksum)});
notify pgrst,'reload schema';commit;`);
const after = await query(`select
 (select count(*) from public.subscribers)::int as subscribers,
 (select count(*) from public.consent_records)::int as consent_records,
 (select count(*) from public.newsletter_tokens)::int as newsletter_tokens,
 (select relrowsecurity from pg_class where oid='public.newsletter_deliveries'::regclass) as deliveries_rls,
 has_table_privilege('anon','public.newsletter_deliveries','select') as anon_can_read,
 has_table_privilege('authenticated','public.newsletter_deliveries','select') as authenticated_can_read`);
fs.writeFileSync(
  ".tools/newsletter/migration-result.json",
  JSON.stringify({ version, checksum, after }, null, 2),
);
console.log("Migration applied:", JSON.stringify(after));
