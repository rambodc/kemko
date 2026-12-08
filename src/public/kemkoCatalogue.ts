// Kemko chemical catalogue, taken from https://www.kemko.ca/chemicals (text as published).
// Categories follow the order on kemko.ca. ApHrox Syn is listed under both Completion and Stimulation there.
import catalogue from "./kemko-catalogue.json";

export type KemkoProduct = { name: string; paragraphs: string[]; points?: string[]; slug: string };
export type KemkoCategory = { name: string; slug: string; products: KemkoProduct[] };
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const kemkoCategories: KemkoCategory[] = (catalogue as KemkoCategory[]).map((category) => ({
  ...category,
  slug: category.slug || slugify(category.name),
  products: category.products.map((product) => ({ ...product, slug: product.slug || slugify(product.name) })),
}));
export const kemkoProductCount = new Set(kemkoCategories.flatMap((c) => c.products.map((p) => p.name))).size;
