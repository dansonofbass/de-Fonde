import { permanentRedirect, notFound } from "next/navigation";
import { servicePaths } from "@/content/redesign";
export default async function LegacyService({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const path = servicePaths[slug];
  if (!path) notFound();
  permanentRedirect(path);
}
