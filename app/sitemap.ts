import { servicePaths } from "@/content/redesign";
import { siteUrl } from "@/lib/config";
import { legal } from "@/content/site";
export default function sitemap() {
  return [
    "",
    "/what-we-do",
    "/partners",
    "/newsletter",
    "/about",
    "/partners/fxpro",
    ...Object.values(servicePaths),
    ...Object.keys(legal).map((s) => `/${s}`),
  ].map((p) => ({ url: siteUrl + p }));
}
