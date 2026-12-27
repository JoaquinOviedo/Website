import assert from "node:assert/strict";
import test from "node:test";

async function render(path) {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${path}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }), { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
}

for (const path of ["/es", "/en", "/es/proyectos/wirin", "/en/projects/mi-espacio"]) {
  test(`${path} is shareable and declares its final address`, async () => {
    const html = await (await render(path)).text();
    assert.match(html, /property="og:image" content="[^"]+\/og\.png"/);
    assert.match(html, /property="og:site_name" content="Joaquín Oviedo"/);
    assert.match(html, new RegExp(`rel="canonical" href="https://[^"]+${path}/"`));
    assert.match(html, /hrefLang="x-default"/i);
  });
}

for (const [path, status, tools] of [
  ["/es/proyectos/balcarce-racing-simulator", "Diciembre de 2026", "En desarrollo con"],
  ["/en/projects/balcarce-racing-simulator", "December 2026", "Being developed with"],
]) {
  test(`status update names both AI tools on ${path}`, async () => {
    const html = await (await render(path)).text();
    assert.ok(html.includes(status));
    const list = html.slice(html.indexOf(tools)).match(/<ul[^>]*>(.*?)<\/ul>/s)[1];
    assert.match(list, /<svg[^>]*aria-hidden="true".*ChatGPT.*<svg[^>]*aria-hidden="true".*Claude/s);
  });
}

for (const [path, expected] of [
  ["/es", "Construyo y gestiono"],
  ["/en", "I build and manage"],
  ["/es/proyectos/wirin", "Caso de estudio"],
  ["/en/projects/wirin", "Case study"],
  ["/es/proyectos/finanzas-personales", "Gestión financiera personal"],
  ["/en/projects/personal-finance", "Personal finance"],
  ["/es/proyectos/mi-carrera-tech", "Mi Carrera Tech"],
  ["/en/projects/my-tech-degree", "My Tech Degree"],
  ["/es/proyectos/photo-swipper-filter", "Photo Swipper Filter"],
  ["/en/projects/photo-swipper-filter", "Photo Swipper Filter"],
  ["/es/proyectos/mi-espacio", "Mi espacio"],
  ["/en/projects/mi-espacio", "Mi espacio"],
  ["/es/proyectos/balcarce-racing-simulator", "Balcarce Racing Simulator"],
  ["/en/projects/balcarce-racing-simulator", "Balcarce Racing Simulator"],
]) {
  test(`server renders ${path}`, async () => { const response = await render(path); assert.equal(response.status, 200); const html = await response.text(); assert.match(html, new RegExp(expected, "i")); assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i); });
}
