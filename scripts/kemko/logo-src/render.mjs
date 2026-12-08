import { chromium } from "/workspace/irobotxsite/node_modules/playwright/index.mjs";
import fs from "node:fs";
const [,, inFile, outFile, w, h, bg] = process.argv;
const svg = fs.readFileSync(inFile, "utf8");
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const p = await b.newPage({ viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: 1 });
await p.setContent(`<html><body style="margin:0;background:${bg || 'transparent'}"><div style="width:${w}px;height:${h}px">${svg.replace('<svg ', '<svg style="width:100%;height:100%;display:block" ')}</div></body></html>`);
await p.screenshot({ path: outFile, omitBackground: !bg });
await b.close();
