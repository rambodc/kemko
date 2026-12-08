import routeData from "./seo-routes.json" with { type: "json" };
import { servicePoints } from "./servicePoints.ts";
import { buildStructuredData, type SeoFaq, type SeoRouteInput } from "./structuredData.ts";
import { sandwebProduct } from "./products.ts";
import { kemkoCategories } from "./kemkoCatalogue.ts";
import { sandwebFaqs, sandwebMedia, sandwebService, sandwebVideo } from "./sandweb/content.ts";
import { sandControlFaqs, sandControlMedia, sandControlService, sandControlVideo } from "./sandcontrol/content.ts";

/** kemko.ca is the canonical host. kemko-ca.web.app serves the same files but every canonical, og:url,
 *  hreflang, sitemap and JSON-LD URL points here. */
export const SITE = {
  name: "Kemko",
  legalName: "Kemko",
  origin: "https://kemko.ca",
  locale: "en_CA",
  alternateLocales: ["en_US"],
  /** One English page per URL, offered to Canada and the US (hreflang en-CA, en-US and x-default all point at it). */
  language: "en",
  hreflang: ["en-CA", "en-US", "x-default"],
  telephone: "+15877742131",
  logo: "/brand/kemko/kemko-globe-512.png",
  image: "/brand/kemko/kemko-og-1200x630.png",
  description: "Kemko designs, formulates, blends and supplies specialty chemicals for oil and gas drilling, completion, stimulation and production, including Kemko SandWeb sand consolidation, for operators across Canada and the United States.",
  address: { streetAddress: "Suite 1900, 635 – 8th Avenue SW", addressLocality: "Calgary", addressRegion: "AB", postalCode: "T2P 3M3", addressCountry: "CA" },
} as const;

/** GA4 web stream "Kemko website" (property 568293766). Loaded only on public pages, see index.html and analytics.ts. */
export const GA_MEASUREMENT_ID = "G-G59N83MNNS";

export type { SeoFaq };
export type SeoRoute = SeoRouteInput;
/** FAQ, Service and VideoObject data shared with the visible copy of the sand control and SandWeb pages. */
const enrich: Record<string, Partial<SeoRoute>> = {
  "/sand-control": { faqs: [...sandControlFaqs], service: sandControlService, video: sandControlVideo },
  [sandwebProduct.path]: { faqs: [...sandwebFaqs], service: sandwebService, video: sandwebVideo },
};
export const seoRoutes = (routeData as SeoRoute[]).map((route) => ({ ...route, ...enrich[route.path] }));
export const seoByPath = new Map(seoRoutes.map((route) => [route.path, route]));
export function faqsFor(route?: SeoRoute): SeoFaq[] | undefined {
  return route?.faqs?.length ? route.faqs : undefined;
}

export function structuredData(route: SeoRoute) {
  return buildStructuredData({ site: SITE, route, products: [sandwebProduct], servicePoints, categories: kemkoCategories, faqs: faqsFor(route) });
}

export const absoluteUrl = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE.origin}${path}`);

/** The image that paints largest above the fold on each page, preloaded so it is not discovered late. */
export type Preload = { href: string; media?: string; imagesrcset?: string; imagesizes?: string };
export const preloadsByPath: Record<string, Preload[]> = {
  "/": [
    { href: "/images/kemko/hero-wellsite-chemistry-mobile.webp", media: "(max-width: 760px)" },
    { href: "/images/kemko/hero-wellsite-chemistry.webp", media: "(min-width: 761px)" },
  ],
  "/operations": [{ href: "/images/kemko/operations-every-stage.webp" }],
  "/chemicals": [{ href: "/images/kemko/chemicals-specialty.webp" }],
  [sandwebProduct.path]: [{ href: sandwebMedia.tote, imagesrcset: sandwebMedia.toteSrcSet, imagesizes: sandwebMedia.toteSizes }],
  "/technology": [{ href: "/images/kemko/technology-main.webp" }],
  "/health-safety": [{ href: "/images/kemko/health-safety.webp" }],
  "/sand-control": [{ href: sandControlMedia.poster, imagesrcset: `${sandControlMedia.posterSmall} 960w, ${sandControlMedia.poster} 1920w`, imagesizes: "100vw" }],
  "/locations": [{ href: "/images/kemko/locations-western-canada-v2.webp" }],
  "/contact-us": [{ href: "/images/kemko/contact-globe.webp" }],
};

/** Page-specific 1200x630 social images; every other page uses SITE.image. */
const ogImageByPath: Record<string, string> = { [sandwebProduct.path]: "/brand/kemko/kemko-sandweb-og-1200x630.png" };

/** Every meta/link tag a public page needs. Used by the build-time prerender (scripts/prerender.mjs) and by applySeo. */
export function headTags(route: SeoRoute) {
  const url = route.path === "/" ? `${SITE.origin}/` : absoluteUrl(route.path);
  // Social cards use 1200x630 PNGs (webp is not read everywhere); the page's own hero image goes in the JSON-LD.
  const og = ogImageByPath[route.path] ?? SITE.image;
  const image = absoluteUrl(og);
  const meta: { name?: string; property?: string; content: string }[] = [
    { name: "description", content: route.description },
    { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" },
    { property: "og:type", content: route.pageType === "Product" ? "product" : "website" },
    { property: "og:title", content: route.title },
    { property: "og:description", content: route.description },
    { property: "og:url", content: url },
    { property: "og:image", content: image },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: route.title },
    { property: "og:site_name", content: SITE.name },
    { property: "og:locale", content: SITE.locale },
    ...SITE.alternateLocales.map((content) => ({ property: "og:locale:alternate", content })),
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: route.title },
    { name: "twitter:description", content: route.description },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: route.title },
  ];
  const links: { rel: string; href: string; hreflang?: string }[] = [
    { rel: "canonical", href: url },
    ...SITE.hreflang.map((hreflang) => ({ rel: "alternate", hreflang, href: url })),
  ];
  return { title: route.title, url, meta, links, jsonLd: structuredData(route), preloads: preloadsByPath[route.path] ?? [] };
}

function ensureMeta(attrs: { name?: string; property?: string; content: string }, index: number) {
  const key = attrs.name ? `name="${attrs.name}"` : `property="${attrs.property}"`;
  const matches = document.head.querySelectorAll<HTMLMetaElement>(`meta[${key}]`);
  let element = matches[index];
  if (!element) { element = document.createElement("meta"); document.head.append(element); }
  for (const [attr, value] of Object.entries(attrs)) if (value !== undefined) element.setAttribute(attr, value);
}

/** Client-side navigation between public pages: keep the head in step with the prerendered HTML. */
export function applySeo(route: SeoRoute) {
  const tags = headTags(route);
  document.title = tags.title;
  const seen = new Map<string, number>();
  for (const attrs of tags.meta) {
    const key = attrs.name ?? attrs.property ?? "";
    const index = seen.get(key) ?? 0;
    seen.set(key, index + 1);
    ensureMeta(attrs, index);
  }
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.append(canonical); }
  canonical.href = tags.url;
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());
  for (const link of tags.links.filter((item) => item.rel === "alternate")) {
    const element = document.createElement("link");
    element.rel = "alternate"; element.hreflang = link.hreflang ?? ""; element.href = link.href;
    document.head.append(element);
  }
  document.querySelectorAll("script[data-seo-jsonld]").forEach((node) => node.remove());
  const script = document.createElement("script"); script.type = "application/ld+json"; script.dataset.seoJsonld = "true"; script.text = JSON.stringify(tags.jsonLd); document.head.append(script);
}
