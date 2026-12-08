// Build-time prerender for the public site. Runs after `vite build` (client) and
// `vite build --ssr src/entry-server.tsx --outDir dist-ssr`; see package.json "build".
//
// For every public route in src/public/seo-routes.json it writes real HTML (unique title, meta
// description, canonical, hreflang, Open Graph/Twitter, JSON-LD, LCP preload and the rendered page
// body) so Google and Bing get the content without running JavaScript. The browser then hydrates it.
// It also writes:
//   dist/spa.html     the private workspace shell (noindex, no analytics), used by the hosting rewrites
//   dist/404.html     served by Firebase Hosting with a real 404 status for unknown URLs
//   dist/sitemap.xml  every public page with lastmod, hreflang alternates, images and the films
//   dist/robots.txt   points at https://kemko.ca/sitemap.xml
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ssrDir = join(root, "dist-ssr");
const server = await import(pathToFileURL(join(ssrDir, "entry-server.js")).href);
const { render, headTags, seoRoutes, SITE, PRIVATE_ROOTS } = server;

const template = await readFile(join(dist, "index.html"), "utf8");
const SEO_BLOCK = /<!--seo:start-->[\s\S]*?<!--seo:end-->/;
const GA_BLOCK = /<!--ga:start-->[\s\S]*?<!--ga:end-->/;
for (const [name, pattern] of [["seo", SEO_BLOCK], ["ga", GA_BLOCK], ["app-html", /<!--app-html-->/]]) {
  if (!pattern.test(template)) throw new Error(`dist/index.html is missing the ${name} marker`);
}

const escapeHtml = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const escapeXml = escapeHtml;
const jsonLd = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

function headHtml(tags) {
  const lines = [`<title>${escapeHtml(tags.title)}</title>`];
  for (const meta of tags.meta) {
    const key = meta.name ? `name="${escapeHtml(meta.name)}"` : `property="${escapeHtml(meta.property)}"`;
    lines.push(`<meta ${key} content="${escapeHtml(meta.content)}" />`);
  }
  for (const link of tags.links) {
    lines.push(`<link rel="${link.rel}"${link.hreflang ? ` hreflang="${link.hreflang}"` : ""} href="${escapeHtml(link.href)}" />`);
  }
  for (const preload of tags.preloads) {
    const extra = [
      preload.media ? ` media="${escapeHtml(preload.media)}"` : "",
      preload.imagesrcset ? ` imagesrcset="${escapeHtml(preload.imagesrcset)}"` : "",
      preload.imagesizes ? ` imagesizes="${escapeHtml(preload.imagesizes)}"` : "",
    ].join("");
    lines.push(`<link rel="preload" as="image" href="${escapeHtml(preload.href)}"${extra} fetchpriority="high" />`);
  }
  lines.push(`<script type="application/ld+json" data-seo-jsonld="true">${jsonLd(tags.jsonLd)}</script>`);
  return lines.join("\n    ");
}

const page = ({ head, body = "", prerendered, analytics }) => {
  let html = template.replace(SEO_BLOCK, head);
  html = analytics ? html.replace(/<!--ga:(start|end)-->\n?\s*/g, "") : html.replace(GA_BLOCK, "");
  return html.replace(/<div id="root"><!--app-html--><\/div>/, `<div id="root"${prerendered ? ` data-prerendered="${escapeHtml(prerendered)}"` : ""}>${body}</div>`);
};

const outFile = (path) => (path === "/" ? join(dist, "index.html") : join(dist, `${path.slice(1)}.html`));
async function write(file, contents) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, contents);
}

// 1. Public pages.
for (const route of seoRoutes) {
  const body = await render(route.path);
  if (!body.includes("<h1")) throw new Error(`${route.path} rendered without an <h1>`);
  await write(outFile(route.path), page({ head: headHtml(headTags(route)), body, prerendered: route.path, analytics: true }));
  console.log(`prerendered ${route.path} -> ${outFile(route.path).slice(root.length + 1)} (${Math.round(body.length / 1024)} KB body)`);
}

// 2. Private workspace shell: no public metadata, no analytics, never indexed.
await write(join(dist, "spa.html"), page({ head: `<title>Workspace | ${SITE.name}</title>\n    <meta name="robots" content="noindex, nofollow" />`, analytics: false }));

// 3. Not-found page (Firebase Hosting serves it with status 404).
const notFoundBody = `<main id="main" class="standalone-page" style="min-height:70vh;display:grid;place-items:center;text-align:center;padding:120px 24px"><div><span class="eyebrow">404</span><h1>Page not found.</h1><p>The page you are looking for has moved or no longer exists.</p><p><a class="button-primary" href="/">Kemko home</a> <a class="text-link" href="/chemicals/sandweb">Kemko SandWeb</a> <a class="text-link" href="/chemicals">Chemicals</a> <a class="text-link" href="/contact-us">Contact us</a></p></div></main>`;
await write(join(dist, "404.html"), page({ head: `<title>Page not found | ${SITE.name}</title>\n    <meta name="robots" content="noindex, follow" />`, body: notFoundBody, analytics: false }));

// 4. sitemap.xml (pages, hreflang alternates, primary images and the SandWeb / sand control film).
const lastmod = new Date().toISOString().slice(0, 10);
const seconds = (iso) => {
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?$/.exec(iso ?? "");
  return match ? Math.round(Number(match[1] ?? 0) * 3600 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0)) : undefined;
};
const abs = (path) => (/^https?:\/\//.test(path) ? path : `${SITE.origin}${path}`);
const priority = (path) => (path === "/" ? "1.0" : path === "/chemicals/sandweb" ? "0.9" : ["/sand-control", "/chemicals"].includes(path) ? "0.8" : "0.6");
const urls = seoRoutes.map((route) => {
  const loc = route.path === "/" ? `${SITE.origin}/` : abs(route.path);
  const parts = [`    <loc>${escapeXml(loc)}</loc>`, `    <lastmod>${lastmod}</lastmod>`, `    <priority>${priority(route.path)}</priority>`];
  for (const hreflang of SITE.hreflang) parts.push(`    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(loc)}" />`);
  parts.push(`    <image:image><image:loc>${escapeXml(abs(route.image))}</image:loc></image:image>`);
  if (route.video) {
    const duration = seconds(route.video.duration);
    parts.push([
      "    <video:video>",
      `      <video:thumbnail_loc>${escapeXml(abs(route.video.thumbnailUrl))}</video:thumbnail_loc>`,
      `      <video:title>${escapeXml(route.video.name)}</video:title>`,
      `      <video:description>${escapeXml(route.video.description)}</video:description>`,
      `      <video:content_loc>${escapeXml(route.video.contentUrl)}</video:content_loc>`,
      duration ? `      <video:duration>${duration}</video:duration>` : "",
      `      <video:publication_date>${escapeXml(route.video.uploadDate)}</video:publication_date>`,
      "      <video:family_friendly>yes</video:family_friendly>",
      "    </video:video>",
    ].filter(Boolean).join("\n"));
  }
  return `  <url>\n${parts.join("\n")}\n  </url>`;
});
await write(join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${urls.join("\n")}
</urlset>
`);

// 5. robots.txt
await write(join(dist, "robots.txt"), `User-agent: *
Allow: /
${PRIVATE_ROOTS.map((rootPath) => `Disallow: /${rootPath}`).join("\n")}

Sitemap: ${SITE.origin}/sitemap.xml
`);

await rm(ssrDir, { recursive: true, force: true });
console.log(`wrote spa.html, 404.html, sitemap.xml (${seoRoutes.length} URLs), robots.txt`);
