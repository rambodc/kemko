import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { isPrivatePage } from "./auth/privatePaths";
import "./styles.css";

const root = document.getElementById("root")!;
if (isPrivatePage(location.pathname)) {
  let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (!robots) { robots = document.createElement("meta"); robots.name = "robots"; document.head.append(robots); }
  robots.content = "noindex, nofollow";
}
const app = <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>;
// Public pages are prerendered at build time (scripts/prerender.mjs), so crawlers and first paint get the
// real page. When the HTML was rendered for this exact path, React hydrates it; otherwise (the 404 page,
// the private workspace shell) it renders from scratch.
if (root.dataset.prerendered && root.dataset.prerendered === location.pathname) {
  hydrateRoot(root, app);
} else {
  root.replaceChildren();
  createRoot(root).render(app);
}
