import { chromium } from "/workspace/irobotxsite/node_modules/playwright/index.mjs";
import fs from "node:fs";
const OUT = "/workspace/kemko/app/public/brand/kemko";
const white = fs.readFileSync("kemko-logo-white.svg", "utf8");
const black = fs.readFileSync("kemko-logo-black.svg", "utf8");
const globe = "data:image/png;base64," + fs.readFileSync("globe-hires.png").toString("base64");
const vb = white.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
const LW = Number(vb[1]), LH = Number(vb[2]);
const fit = (svg) => svg.replace(/<svg /, '<svg style="width:100%;height:100%;display:block" ');
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
async function shot(html, w, h, out, transparent = true) {
  const p = await b.newPage({ viewport: { width: Math.round(w), height: Math.round(h) }, deviceScaleFactor: 1 });
  await p.setContent(`<html><body style="margin:0;background:transparent">${html}</body></html>`);
  await p.waitForTimeout(150);
  await p.screenshot({ path: out, omitBackground: transparent });
  await p.close();
  console.log("wrote", out, Math.round(w), "x", Math.round(h));
}
const box = (inner, w, h) => `<div style="width:${w}px;height:${h}px;position:relative;overflow:hidden">${inner}</div>`;
// 1. Logo PNGs, 3000px wide, transparent
const W = 3000, H = Math.round(3000 * LH / LW);
await shot(box(fit(white), W, H), W, H, `${OUT}/kemko-logo-white-3000.png`);
await shot(box(fit(black), W, H), W, H, `${OUT}/kemko-logo-black-3000.png`);
// 2. Header logo (white wordmark), 1200px wide
const HW = 1200, HH = Math.round(HW * LH / LW);
await shot(box(fit(white), HW, HH), HW, HH, `${OUT}/kemko-logo-header.png`);
// 3. Globe-only icons (transparent), square with small padding
const globeIcon = (size, pad = 0.06) => {
  const inner = size * (1 - 2 * pad);
  const gw = inner, gh = inner * 435 / 604;
  return box(`<img src="${globe}" style="position:absolute;left:${(size - gw) / 2}px;top:${(size - gh) / 2}px;width:${gw}px;height:${gh}px">`, size, size);
};
for (const s of [16, 32, 48, 64, 128, 180, 192, 256, 512]) await shot(globeIcon(s), s, s, `${OUT}/kemko-globe-${s}.png`);
// 4. PWA maskable? keep simple (transparent)
// 5. Open Graph 1200x630: deep emerald liquid background + white-wordmark logo
const liquid = "data:image/jpeg;base64," + fs.readFileSync("/workspace/kemko/app/public/images/kemko/kemko-liquid.jpg").toString("base64");
const logoW = 820, logoH = Math.round(logoW * LH / LW);
const og = box(`
  <img src="${liquid}" style="position:absolute;inset:0;width:1200px;height:630px;object-fit:cover;filter:brightness(.62) saturate(1.05)">
  <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(17,29,15,.15),rgba(6,14,6,.72) 80%)"></div>
  <div style="position:absolute;left:${(1200 - logoW) / 2}px;top:${(630 - logoH) / 2 - 36}px;width:${logoW}px;height:${logoH}px">${fit(white)}</div>
  <div style="position:absolute;left:0;right:0;bottom:92px;text-align:center;font-family:Inter,Arial,sans-serif;font-size:40px;letter-spacing:.02em;color:#e6f3e2;font-weight:500">Advanced Solutions in Specialty Chemicals</div>
`, 1200, 630);
await shot(og, 1200, 630, `${OUT}/kemko-og-1200x630.png`, false);
await b.close();
