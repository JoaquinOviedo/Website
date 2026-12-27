import type { Metadata, Viewport } from "next";
import "./globals.css";
import { withBasePath } from "@/lib/basePath";
import { siteUrl, socialImage } from "@/lib/metadata";

const siteOrigin = new URL(siteUrl).origin;
const absoluteAsset = (path: string) => new URL(withBasePath(path), siteOrigin).toString();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Joaquín Oviedo | Software Developer",
    template: "%s | Joaquín Oviedo",
  },
  description:
    "Desarrollador de software especializado en soluciones empresariales, backend y Power Platform.",
  icons: {
    apple: absoluteAsset("/images/joaquin-oviedo-icon.png"),
  },
  manifest: absoluteAsset("/manifest.webmanifest"),
  openGraph: {
    type: "website",
    siteName: "Joaquín Oviedo",
    images: [socialImage],
  },
  twitter: { card: "summary_large_image", images: [socialImage.url] },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1f4f8" },
    { media: "(prefers-color-scheme: dark)", color: "#101722" },
  ],
};

const themeScript = `(function(){try{var s=localStorage.getItem('theme');var t=s==='light'||s==='dark'||s==='system'?s:'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light';document.documentElement.style.colorScheme=d?'dark':'light'}catch(e){}})()`;
const languageScript = `(function(){var m=location.pathname.match(new RegExp('^/(es|en)(?:/|$)'));if(m)document.documentElement.lang=m[1]})()`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: "Joaquín Nicolás Oviedo",
        url: siteUrl,
        jobTitle: "Development Supervisor & Power Platform Developer",
        homeLocation: { "@type": "Country", name: "Argentina" },
        sameAs: [
          "https://www.linkedin.com/in/joaquin-oviedo/",
          "https://github.com/JoaquinOviedo",
        ],
        knowsAbout: [
          "Power Platform",
          "Backend development",
          ".NET",
          "Enterprise software",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "Joaquín Oviedo — Software Developer",
        inLanguage: ["es", "en"],
        author: { "@id": `${siteUrl}/#person` },
      },
    ],
  };
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <link rel="icon" type="image/svg+xml" href={withBasePath("/images/joaquin-oviedo-mark-light.svg")} media="(prefers-color-scheme: light)" />
        <link rel="icon" type="image/svg+xml" href={withBasePath("/images/joaquin-oviedo-mark-dark.svg")} media="(prefers-color-scheme: dark)" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: languageScript }} />
      </head>
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN ? (
          <script
            defer
            data-domain={process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN}
            src="https://plausible.io/js/script.js"
          />
        ) : null}
      </body>
    </html>
  );
}
