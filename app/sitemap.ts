import type { MetadataRoute } from "next";
import { projects } from "@/content/portfolio";
import { canonicalUrl } from "@/lib/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [{ es: "/es", en: "/en" }, ...projects.map((project) => project.path)];
  // No lastModified: search engines disregard dates that are not maintained.
  return pages.flatMap((path) =>
    (["es", "en"] as const).map((locale) => ({
      url: canonicalUrl(path[locale]),
      alternates: { languages: { es: canonicalUrl(path.es), en: canonicalUrl(path.en) } },
    })),
  );
}
