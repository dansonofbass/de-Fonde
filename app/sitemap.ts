import { siteUrl } from "@/lib/config";
import { services, legal } from "@/content/site";
export default function sitemap() {
  return [
    "",
    "/what-we-do",
    "/partners",
    "/newsletter",
    "/about",
    ...services.map((s) => `/services/${s.slug}`),
    ...Object.keys(legal).map((s) => `/${s}`),
  ].map((p) => ({ url: siteUrl + p }));
}
