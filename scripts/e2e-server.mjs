import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url),
  next = require.resolve("next/dist/bin/next");
const env = {
  ...process.env,
  NEXT_DIST_DIR: ".next-e2e",
  NEXT_PUBLIC_SITE_URL: "http://localhost:3100",
  NEXT_PUBLIC_SUPABASE_URL: "",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  RESEND_API_KEY: "",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "",
  TURNSTILE_SECRET_KEY: "",
  NEWSLETTER_MODE: "disabled",
  LEGAL_REVIEW_APPROVED: "false",
  LAUNCH_APPROVED: "false",
};
const build = spawn(process.execPath, [next, "build"], {
  env,
  stdio: "inherit",
});
build.on("exit", (code) => {
  if (code) {
    process.exit(code);
  }
  const server = spawn(process.execPath, [next, "start", "--port", "3100"], {
    env,
    stdio: "inherit",
  });
  for (const signal of ["SIGINT", "SIGTERM"])
    process.on(signal, () => {
      server.kill();
      process.exit();
    });
  server.on("exit", (code) => process.exit(code || 0));
});
