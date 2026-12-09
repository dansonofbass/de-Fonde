import { siteUrl } from "@/lib/config";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      ...(process.env.LAUNCH_APPROVED === "true"
        ? {
            allow: "/",
            disallow: [
              "/admin",
              "/api",
              "/newsletter/verify",
              "/newsletter/unsubscribe",
            ],
          }
        : { disallow: "/" }),
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
