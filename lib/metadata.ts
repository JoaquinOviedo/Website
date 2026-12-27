import type { Metadata } from "next";
import type { Locale, Localized } from "@/content/types";
import { withBasePath } from "@/lib/basePath";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://joaquinoviedo.com";

/** Exported routes are folders, so the address served without a redirect ends in a slash. */
export const canonicalUrl = (path: string) => `${siteUrl}${path.replace(/\/$/, "")}/`;

export const socialImage = {
  url: new URL(withBasePath("/og.png"), new URL(siteUrl).origin).toString(),
  width: 1200,
  height: 630,
  alt: "Joaquín Oviedo · Software Developer · Power Platform · .NET",
};

/**
 * Complete metadata for one localized page. Next replaces `openGraph` as a whole instead of
 * merging it with the layout, so every page has to carry its own image and site name.
 */
export function pageMetadata({ locale, paths, title, description, home = false }: {
  locale: Locale;
  paths: Localized<string>;
  title: string;
  description: string;
  home?: boolean;
}): Metadata {
  const url = canonicalUrl(paths[locale]);
  const socialTitle = home ? title : `${title} | Joaquín Oviedo`;
  return {
    title: home ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      languages: { es: canonicalUrl(paths.es), en: canonicalUrl(paths.en), "x-default": canonicalUrl(paths.en) },
    },
    openGraph: {
      type: "website",
      siteName: "Joaquín Oviedo",
      locale: locale === "es" ? "es_AR" : "en_US",
      alternateLocale: locale === "es" ? "en_US" : "es_AR",
      url,
      title: socialTitle,
      description,
      images: [socialImage],
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [socialImage.url] },
  };
}
