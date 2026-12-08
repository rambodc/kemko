// Build-time prerender entry (vite build --ssr). Renders a public route to HTML with the same tree as
// src/main.tsx, so the browser can hydrate it. Used only by scripts/prerender.mjs, never shipped.
import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import App from "./App";

export { headTags, seoRoutes, SITE, GA_MEASUREMENT_ID } from "./public/seo";
export { PRIVATE_ROOTS } from "./auth/privatePaths";

export async function render(path: string): Promise<string> {
  const { prelude } = await prerenderToNodeStream(<StrictMode><StaticRouter location={path}><App /></StaticRouter></StrictMode>);
  const chunks: Buffer[] = [];
  for await (const chunk of prelude) chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  return Buffer.concat(chunks).toString("utf8");
}
