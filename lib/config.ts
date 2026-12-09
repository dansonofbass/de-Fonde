export function siteOrigin(value: string) {
  const url = new URL(value);
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/" ||
    (url.protocol !== "https:" &&
      !(
        url.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(url.hostname)
      ))
  )
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be an HTTPS origin, or localhost for preview.",
    );
  return url.origin;
}
export const siteUrl = siteOrigin(
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
);
export const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
);
export function safeHttps(value: string | undefined, hosts?: string[]) {
  try {
    const u = new URL(value || "");
    return u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      (!hosts || hosts.includes(u.hostname))
      ? u.href
      : null;
  } catch {
    return null;
  }
}
export const discord = {
  community: safeHttps(process.env.DISCORD_COMMUNITY_URL, [
    "discord.gg",
    "discord.com",
  ]),
  support: safeHttps(process.env.DISCORD_SUPPORT_URL, [
    "discord.gg",
    "discord.com",
  ]),
  analysis: safeHttps(process.env.DISCORD_ANALYSIS_URL, [
    "discord.gg",
    "discord.com",
  ]),
};
