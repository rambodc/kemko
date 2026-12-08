import { GA_MEASUREMENT_ID } from "./seo";

/** GA4 (gtag.js) is loaded by the prerendered public pages only (see index.html and scripts/prerender.mjs);
 *  the private workspace shell never loads it. Hits are only sent from kemko.ca, never from previews,
 *  localhost or kemko-ca.web.app, and never while a private page is open. */
type Gtag = (...args: unknown[]) => void;
type AnalyticsWindow = Window & { gtag?: Gtag } & Record<string, unknown>;

const win = () => (typeof window === "undefined" ? undefined : (window as unknown as AnalyticsWindow));
export const isProductionHost = (hostname: string) => hostname === "kemko.ca" || hostname === "www.kemko.ca";

export function setAnalyticsEnabled(enabled: boolean) {
  const w = win();
  if (!w) return;
  w[`ga-disable-${GA_MEASUREMENT_ID}`] = !(enabled && isProductionHost(w.location.hostname));
}

export function track(event: string, params: Record<string, string | number | boolean> = {}) {
  win()?.gtag?.("event", event, params);
}
