/** Loopback-only test harness. All approvals and records below are synthetic. */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

if (
  process.env.VERCEL ||
  process.env.CI ||
  process.env.NODE_ENV === "production"
)
  throw new Error(
    "The referral sandbox may run only as a local development process.",
  );

const root = process.cwd();
const origin = "http://localhost:3102";
const destination = "https://direct-fxpro.com/en/partner/55008358";
const events = [];
const now = Date.now();
const approval = {
  entity: "TEST-ONLY-ENTITY",
  approvalReference: "SYNTHETIC-TEST-FIXTURE-NOT-REGULATORY-APPROVAL",
  published: true,
  approved: true,
  legalApproved: true,
  countries: ["AM"],
  starts: new Date(now - 86400000).toISOString(),
  expires: new Date(now + 86400000).toISOString(),
  warning: "Test fixture only. Capital is at risk.",
  kind: "partner",
};
const store = http.createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json");
  const pathname = new URL(req.url, origin).pathname;
  if (pathname === "/rest/v1/partners")
    return res.end(
      JSON.stringify([
        {
          id: "fixture-partner",
          slug: "fxpro",
          title: "FxPro",
          status: "published",
          description:
            "ISOLATED LOCAL TEST: synthetic approval fixtures and a simulated AM country. This is not regulatory or commercial approval. Tracking is stored only in memory; the Visit FxPro link uses the owner's exact supplied URL.",
          data: { approval, warningSlug: "fixture-warning" },
        },
      ]),
    );
  if (pathname === "/rest/v1/jurisdiction_warnings")
    return res.end(
      JSON.stringify([
        {
          id: "fixture-warning",
          slug: "fixture-warning",
          status: "published",
          data: {
            entity: "TEST-ONLY-ENTITY",
            countries: ["AM"],
            region: "OTHER",
            text: "Synthetic test warning only, not approved broker disclosure. Capital is at risk.",
            effective: new Date(now - 86400000).toISOString(),
            review: new Date(now + 86400000).toISOString(),
            approved: true,
          },
        },
      ]),
    );
  if (pathname === "/rest/v1/rpc/consume_rate_limit") return res.end("true");
  if (pathname === "/rest/v1/affiliate_events" && req.method === "POST") {
    let body = "";
    for await (const chunk of req) body += chunk;
    events.push(JSON.parse(body));
    res.statusCode = 201;
    return res.end();
  }
  return res.end("[]");
});
await new Promise((resolve) => store.listen(0, "127.0.0.1", resolve));
const storePort = store.address().port;
// Overrides affect this process only; no .env file or production record is written.
Object.assign(process.env, {
  NODE_ENV: "development",
  NEXT_DIST_DIR: ".tools/referral-sandbox-next",
  NEXT_PUBLIC_SITE_URL: origin,
  NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${storePort}`,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon",
  SUPABASE_SERVICE_ROLE_KEY: "test-service",
  VERCEL: "1",
  LEGAL_REVIEW_APPROVED: "true",
  LAUNCH_APPROVED: "true",
  FXPRO_REFERRAL_URL: destination,
  PARTNER_APPROVED_HOSTS: "direct-fxpro.com",
  RATE_LIMIT_SECRET: "synthetic-local-test-key-not-a-real-credential",
  NEXT_TELEMETRY_DISABLED: "1",
  NEWSLETTER_MODE: "disabled",
  RESEND_API_KEY: "",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "",
  TURNSTILE_SECRET_KEY: "",
});
fs.mkdirSync(".tools", { recursive: true });
fs.writeFileSync(
  ".tools/referral-sandbox-tsconfig.json",
  JSON.stringify({
    extends: "../tsconfig.json",
    compilerOptions: {
      baseUrl: root,
      paths: { "@/*": [path.join(root, "*")] },
    },
    include: [
      path.join(root, "app/**/*.ts"),
      path.join(root, "app/**/*.tsx"),
      path.join(root, "components/**/*.tsx"),
    ],
  }),
);
const { default: next } = await import("next");
const app = next({
  dev: true,
  hostname: "localhost",
  port: 3102,
  conf: {
    typescript: { tsconfigPath: ".tools/referral-sandbox-tsconfig.json" },
  },
});
await app.prepare();
const handle = app.getRequestHandler();
const server = http.createServer((req, res) => {
  const url = new URL(req.url, origin);
  res.setHeader("X-Local-Referral-Fixture", "synthetic-test-only");
  if (url.pathname === "/__sandbox/events") {
    res.setHeader("Content-Type", "application/json");
    return res.end(
      JSON.stringify({
        fixtureOnly: true,
        productionRecordsChanged: 0,
        events,
      }),
    );
  }
  if (
    url.pathname.startsWith("/admin") ||
    (url.pathname.startsWith("/api/") && url.pathname !== "/api/referrals")
  ) {
    res.statusCode = 404;
    return res.end("Unavailable in the isolated referral sandbox.");
  }
  // Test geolocation is injected here, never in the application's production code.
  req.headers["x-vercel-ip-country"] = /^[A-Z]{2}$/.test(
    url.searchParams.get("country") || "",
  )
    ? url.searchParams.get("country")
    : "AM";
  req.headers["x-forwarded-for"] = "127.0.0.1";
  return handle(req, res);
});
server.on("upgrade", app.getUpgradeHandler());
await new Promise((resolve) => server.listen(3102, "127.0.0.1", resolve));
console.log(`ISOLATED LOCAL REFERRAL TEST: ${origin}/partners/fxpro`);
console.log(
  `Synthetic fixtures only; no production data. Simulated eligible country: AM. Ineligible example: ${origin}/partners/fxpro?country=US`,
);
console.log(
  `Exact destination: ${destination}. Optional tracking requires consent. Events: ${origin}/__sandbox/events`,
);
const stop = async () => {
  server.closeAllConnections();
  server.close();
  store.closeAllConnections();
  store.close();
  await app.close();
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
