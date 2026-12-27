import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const output = join(root, "pages-dist");
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://joaquinoviedo.com").replace(/\/$/, "");
const basePath = (process.env.PAGES_BASE_PATH ?? "").replace(/\/$/, "");

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(join(root, "dist", "client"), output, { recursive: true });

const workerUrl = pathToFileURL(join(root, "dist", "server", "index.js"));
workerUrl.searchParams.set("export", Date.now().toString());
const { default: worker } = await import(workerUrl.href);

const routes = new Map([
  ["/es", "es/index.html"],
  ["/en", "en/index.html"],
  ["/es/proyectos/wirin", "es/proyectos/wirin/index.html"],
  ["/en/projects/wirin", "en/projects/wirin/index.html"],
  ["/es/proyectos/finanzas-personales", "es/proyectos/finanzas-personales/index.html"],
  ["/en/projects/personal-finance", "en/projects/personal-finance/index.html"],
  ["/es/proyectos/mi-carrera-tech", "es/proyectos/mi-carrera-tech/index.html"],
  ["/en/projects/my-tech-degree", "en/projects/my-tech-degree/index.html"],
  ["/es/proyectos/mi-espacio", "es/proyectos/mi-espacio/index.html"],
  ["/en/projects/mi-espacio", "en/projects/mi-espacio/index.html"],
  ["/es/proyectos/photo-swipper-filter", "es/proyectos/photo-swipper-filter/index.html"],
  ["/en/projects/photo-swipper-filter", "en/projects/photo-swipper-filter/index.html"],
  ["/es/proyectos/balcarce-racing-simulator", "es/proyectos/balcarce-racing-simulator/index.html"],
  ["/en/projects/balcarce-racing-simulator", "en/projects/balcarce-racing-simulator/index.html"],
  ["/robots.txt", "robots.txt"],
  ["/sitemap.xml", "sitemap.xml"],
  ["/manifest.webmanifest", "manifest.webmanifest"],
]);

function withBasePath(value) {
  if (!basePath || !value.includes("<")) return value;
  return value.replace(
    /(href|src|action)=(['"])(\/(?!\/)[^'"]*)/g,
    (match, attribute, quote, path) =>
      path === basePath || path.startsWith(`${basePath}/`)
        ? match
        : `${attribute}=${quote}${basePath}${path}`,
  );
}

function withDocumentLanguage(value, route) {
  if (!route.startsWith("/en") || !value.includes("<html")) return value;
  return value.replace(/<html lang="es"/, '<html lang="en"');
}

for (const [route, destination] of routes) {
  const response = await worker.fetch(
    new Request(`http://localhost${route}`, { headers: { accept: route.endsWith(".html") || !route.includes(".") ? "text/html" : "*/*" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  if (!response.ok) throw new Error(`Could not export ${route}: HTTP ${response.status}`);
  const target = join(output, destination);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(
    target,
    withDocumentLanguage(withBasePath(await response.text()), route),
  );
}

await writeFile(join(output, ".nojekyll"), "");
await writeFile(
  join(output, "index.html"),
  `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Joaquín Oviedo · Software Developer</title>
  <meta name="description" content="Portfolio de Joaquín Oviedo: Power Platform, desarrollo con .NET y gestión de soluciones empresariales.">
  <link rel="canonical" href="${siteUrl}/">
  <link rel="alternate" hreflang="es" href="${siteUrl}/es/">
  <link rel="alternate" hreflang="en" href="${siteUrl}/en/">
  <link rel="icon" type="image/svg+xml" href="${basePath}/images/joaquin-oviedo-mark-light.svg">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Joaquín Oviedo">
  <meta property="og:url" content="${siteUrl}/">
  <meta property="og:title" content="Joaquín Oviedo · Software Developer">
  <meta property="og:description" content="Power Platform, .NET y soluciones empresariales · Power Platform, .NET, and enterprise solutions">
  <meta property="og:image" content="${siteUrl}/og.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">

  <style>
    html, body {
      margin: 0;
      width: 100%;
      height: 100%;
    }

    body {
      background: #fff;
      color: #111;
      font-family: Arial, sans-serif;
    }

    .redirect-screen {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .redirect-mark {
      font-size: 2rem;
      font-weight: 700;
      letter-spacing: -0.04em;
    }

    @media (prefers-color-scheme: dark) {
      body {
        background: #111;
        color: #fff;
      }
    }
  </style>

  <script>
    (function () {
      try {
        var storedLocale = localStorage.getItem("locale");
        var locale;

        if (storedLocale === "es" || storedLocale === "en") {
          locale = storedLocale;
        } else {
          var languages =
            navigator.languages && navigator.languages.length
              ? navigator.languages
              : [navigator.language];

          locale = languages.some(function (language) {
            return language.toLowerCase().startsWith("es");
          })
            ? "es"
            : "en";
        }

        window.location.replace(
          "${basePath}/" + locale + "/" +
          window.location.search +
          window.location.hash
        );
      } catch (error) {
        window.location.replace("${basePath}/es/");
      }
    })();
  </script>
</head>

<body>
  <main class="redirect-screen">
    <span class="redirect-mark">JO.</span>
  </main>

  <noscript>
    <a href="${basePath}/es/">Abrir portfolio</a>
  </noscript>
</body>
</html>`,
);

await writeFile(
  join(output, "404.html"),
  `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Página no encontrada · Page not found | Joaquín Oviedo</title>
  <link rel="icon" type="image/svg+xml" href="${basePath}/images/joaquin-oviedo-mark-light.svg">
  <style>
    :root { color-scheme: light dark; --bg: #f1f4f8; --ink: #152033; --muted: #536176; --accent: #2459c9; }
    @media (prefers-color-scheme: dark) { :root { --bg: #101722; --ink: #edf2fa; --muted: #aab6c8; --accent: #79a4ff; } }
    body { display: grid; min-height: 100vh; margin: 0; place-content: center; padding: 1.5rem; box-sizing: border-box; background: var(--bg); color: var(--ink); font: 1rem/1.6 system-ui, sans-serif; }
    h1 { margin: 0; font-size: 1.8rem; line-height: 1.2; }
    p { margin: .4rem 0 0; color: var(--muted); }
    div { margin-top: 2rem; }
    a { color: var(--accent); font-weight: 700; }
    a:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
  </style>
</head>
<body>
  <main>
    <h1>No encontré esa página</h1>
    <p>Puede que el enlace haya cambiado.</p>
    <p><a href="${basePath}/es/">Ir al portfolio en español</a></p>
    <div lang="en">
      <h2 style="margin:0;font-size:1.2rem">Page not found</h2>
      <p>The link may have changed.</p>
      <p><a href="${basePath}/en/">Go to the English portfolio</a></p>
    </div>
  </main>
</body>
</html>`,
);

console.log(`GitHub Pages export created at ${output}`);
