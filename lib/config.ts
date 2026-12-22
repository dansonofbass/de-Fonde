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
/** Official public channel, shared by every Telegram CTA. */
export const telegramUrl = "https://t.me/deFondes";
/** Empty until the business supplies its official E.164 telephone number. */
export const businessPhone = /^\+[1-9]\d{6,14}$/.test(
  process.env.BUSINESS_PHONE || "",
)
  ? process.env.BUSINESS_PHONE!
  : null;

/** Supply only the official dedicated support destination. */
export const telegramSupportUrl = safeHttps(process.env.TELEGRAM_SUPPORT_URL || "https://t.me/deFondes_Support", [
  "t.me",
]);
export const communicationEmail = "support@defondes.com";

export const privacyEmail: string | null = null;
export const supportEmailVerified = false;

export const fxproReferralUrl = "https://direct-fxpro.com/en/partner/55008358";
