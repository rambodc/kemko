import { describe, expect, it } from "vitest";
import { headTags, seoRoutes, SITE, structuredData } from "./seo";

const types = (path: string) => {
  const route = seoRoutes.find((item) => item.path === path)!;
  return (structuredData(route)["@graph"] as { "@type": string }[]).map((node) => node["@type"]);
};

describe("public SEO registry", () => {
  it("gives every public page a unique, right-sized title and description on kemko.ca", () => {
    expect(SITE.origin).toBe("https://kemko.ca");
    const titles = new Set(seoRoutes.map((route) => route.title));
    const h1s = new Set(seoRoutes.map((route) => route.h1));
    expect(titles.size).toBe(seoRoutes.length);
    expect(h1s.size).toBe(seoRoutes.length);
    for (const route of seoRoutes) {
      expect(route.title.length, route.path).toBeLessThanOrEqual(60);
      expect(route.description.length, route.path).toBeLessThanOrEqual(160);
      const tags = headTags(route);
      expect(tags.links.find((link) => link.rel === "canonical")?.href.startsWith("https://kemko.ca/")).toBe(true);
      expect(tags.links.filter((link) => link.hreflang).map((link) => link.hreflang)).toEqual(["en-CA", "en-US", "x-default"]);
      expect(JSON.stringify(tags.jsonLd)).not.toMatch(/kemko-ca\.web\.app|uniqenergy/i);
    }
  });
  it("describes SandWeb as a Kemko product with its film, FAQs and breadcrumbs", () => {
    const sandweb = seoRoutes.find((route) => route.path === "/chemicals/sandweb")!;
    expect(sandweb.title).toContain("Kemko SandWeb");
    expect(types("/chemicals/sandweb")).toEqual(expect.arrayContaining(["Organization", "WebSite", "ItemPage", "Product", "Service", "VideoObject", "BreadcrumbList", "FAQPage"]));
    const product = (structuredData(sandweb)["@graph"] as Record<string, unknown>[]).find((node) => node["@type"] === "Product")!;
    expect(product.brand).toEqual({ "@type": "Brand", name: "Kemko" });
    expect(product).not.toHaveProperty("offers");
    expect(product).not.toHaveProperty("aggregateRating");
    expect(types("/chemicals")).toContain("OfferCatalog");
    expect(types("/")).not.toContain("BreadcrumbList");
  });
  it("lists breadcrumbs once, starting at Home", () => {
    const route = seoRoutes.find((item) => item.path === "/chemicals/sandweb")!;
    const crumbs = (structuredData(route)["@graph"] as { "@type": string; itemListElement?: { name: string; position: number }[] }[]).find((node) => node["@type"] === "BreadcrumbList")!;
    expect(crumbs.itemListElement!.map((item) => item.name)).toEqual(["Home", "Chemicals", "SandWeb"]);
  });
});
