import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/copy";
import { citySlugs, innerSlugs, path, UPDATED } from "@/lib/seo";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [[], ...citySlugs().map((c) => [c.city]), ...innerSlugs().map((s) => [s.city, s.slug])];
  const url = (l: "ar" | "en", parts: string[]) => new URL(path(l, ...parts), SITE_URL).href;
  return pages.flatMap((parts) => (["ar", "en"] as const).map((l) => ({
    url: url(l, parts), lastModified: UPDATED,
    alternates: { languages: { ar: url("ar", parts), en: url("en", parts), "x-default": url("en", parts) } },
  })));
}
