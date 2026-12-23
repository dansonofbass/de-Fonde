import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { parseEnv } from "node:util";
const privateNames =
  /SECRET|PASSWORD|ACCESS_TOKEN|RESEND_API_KEY|SERVICE_ROLE_KEY/;
const values = [];
// Cloudflare's documented local test secrets are public fixtures, not credentials.
const publicTurnstileFixtures = new Set([
  "1x0000000000000000000000000000000AA",
  "2x0000000000000000000000000000000AA",
  "3x0000000000000000000000000000000AA",
]);
for (const path of [
  "defonde-vercel.env",
  ".env.local",
  ".env.setup.local",
  ".env.admin.local",
])
  if (fs.existsSync(path))
    for (const [name, value] of Object.entries(
      parseEnv(fs.readFileSync(path, "utf8")),
    ))
      if (
        privateNames.test(name) &&
        value.length >= 8 &&
        !(name === "TURNSTILE_SECRET_KEY" && publicTurnstileFixtures.has(value))
      )
        values.push({ name, value });
const files = [
  ...new Set(
    execFileSync(
      "git",
      ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
      { encoding: "utf8" },
    )
      .split("\0")
      .filter(Boolean),
  ),
];
const problems = [];
for (const path of files) {
  if (!fs.existsSync(path) || !fs.statSync(path).isFile()) continue;
  if (
    path !== ".env.example" &&
    /(^|\/)\.env|\.env($|\.)|^(\.tools|docs|design|test-results|playwright-report|credentials|\.vercel)\//.test(
      path,
    )
  )
    problems.push({ path, reason: "private file in Git candidate set" });
  const body = fs.readFileSync(path);
  for (const { name, value } of values)
    if (body.includes(Buffer.from(value)))
      problems.push({ path, reason: `contains private ${name}` });
}
if (problems.length) {
  console.error("Secret audit failed:", problems);
  process.exit(1);
}
console.log(
  `Secret audit passed for ${files.length} Git candidate files. No credential values printed.`,
);
