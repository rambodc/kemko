import type { PublicProduct } from "./products.ts";
import type { KemkoCategory } from "./kemkoCatalogue.ts";
import { postalCodeOf, regionOf, type ServicePoint } from "./servicePoints.ts";

export type SeoFaq = { question: string; answer: string };
export type SeoRouteInput = {
  path: string;
  title: string;
  description: string;
  h1: string;
  pageType: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage" | "Product";
  image: string;
  /** Full trail, starting with ["Home", "/"]. Empty on the home page. */
  breadcrumbs: [string, string][];
  faqs?: SeoFaq[];
  /** Service JSON-LD (sand control and SandWeb pages). */
  service?: { name: string; serviceType: string; description: string };
  /** VideoObject JSON-LD for a film that plays on the page. */
  video?: { name: string; description: string; contentUrl: string; thumbnailUrl: string; uploadDate: string; duration: string };
};

type SiteFacts = {
  name: string;
  legalName: string;
  origin: string;
  language: string;
  telephone: string;
  logo: string;
  image: string;
  description: string;
  address: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
};

const absolute = (origin: string, path: string) => (/^https?:\/\//.test(path) ? path : `${origin}${path}`);

/** Kemko serves operators in both countries; the Western Canadian service points are listed separately on /locations. */
export const AREA_SERVED = [
  { "@type": "Country", name: "Canada", identifier: "CA" },
  { "@type": "Country", name: "United States", identifier: "US" },
] as const;

export const KNOWS_ABOUT = [
  "Oilfield specialty chemicals",
  "Sand control",
  "Sand consolidation",
  "Sand and proppant flowback control",
  "Completion chemicals",
  "Stimulation chemicals",
  "Production chemicals",
  "Drilling fluids",
  "Water treatment chemicals",
  "H2S scavengers",
] as const;

const firstSentence = (text: string) => (text.match(/^.*?[.!?](\s|$)/)?.[0] ?? text).trim();

export function buildStructuredData({
  site,
  route,
  products,
  servicePoints,
  categories,
  faqs,
}: {
  site: SiteFacts;
  route: SeoRouteInput;
  products: readonly PublicProduct[];
  servicePoints: readonly ServicePoint[];
  categories: readonly KemkoCategory[];
  faqs?: SeoFaq[];
}) {
  const url = absolute(site.origin, route.path);
  const pageId = `${url.replace(/\/$/, "")}/#webpage`;
  const catalogId = `${site.origin}/chemicals#catalog`;
  const organization = {
    "@type": "Organization",
    "@id": `${site.origin}/#organization`,
    name: site.name,
    legalName: site.legalName,
    url: `${site.origin}/`,
    logo: { "@type": "ImageObject", url: absolute(site.origin, site.logo), width: 512, height: 512 },
    image: absolute(site.origin, site.image),
    description: site.description,
    telephone: site.telephone,
    address: { "@type": "PostalAddress", ...site.address },
    contactPoint: [{
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: site.telephone,
      url: `${site.origin}/contact-us`,
      areaServed: ["CA", "US"],
      availableLanguage: ["English"],
    }],
    areaServed: AREA_SERVED,
    knowsAbout: KNOWS_ABOUT,
    hasOfferCatalog: { "@id": catalogId },
  };
  const office = {
    "@type": "LocalBusiness",
    "@id": `${site.origin}/#calgary-office`,
    name: `${site.name} head office`,
    url: `${site.origin}/contact-us`,
    image: absolute(site.origin, site.image),
    telephone: site.telephone,
    address: { "@type": "PostalAddress", ...site.address },
    parentOrganization: { "@id": organization["@id"] },
    areaServed: AREA_SERVED,
  };
  const website = {
    "@type": "WebSite",
    "@id": `${site.origin}/#website`,
    url: `${site.origin}/`,
    name: site.name,
    description: site.description,
    inLanguage: site.language,
    publisher: { "@id": organization["@id"] },
  };
  const page: Record<string, unknown> = {
    "@type": route.pageType === "Product" ? "ItemPage" : route.pageType,
    "@id": pageId,
    url,
    name: route.title,
    headline: route.h1,
    description: route.description,
    inLanguage: site.language,
    isPartOf: { "@id": website["@id"] },
    about: { "@id": organization["@id"] },
    publisher: { "@id": organization["@id"] },
    primaryImageOfPage: { "@type": "ImageObject", url: absolute(site.origin, route.image) },
  };
  if (route.breadcrumbs.length) page.breadcrumb = { "@id": `${url}#breadcrumb` };
  const graph: Record<string, unknown>[] = [organization, office, website, page];

  const product = products.find((item) => item.path === route.path);
  if (product) {
    const productId = `${url}#product`;
    page.mainEntity = { "@id": productId };
    graph.push({
      "@type": "Product",
      "@id": productId,
      name: product.name,
      alternateName: `${site.name} ${product.name}`,
      description: product.description,
      category: product.category,
      image: absolute(site.origin, product.image),
      brand: { "@type": "Brand", name: site.name },
      manufacturer: { "@id": organization["@id"] },
      url,
      ...(route.video ? { subjectOf: { "@id": `${url}#video` } } : {}),
      additionalProperty: [{ "@type": "PropertyValue", name: "Packaging", value: product.packaging }],
    });
  }

  if (route.path === "/chemicals") {
    page.mainEntity = { "@id": catalogId };
    graph.push({
      "@type": "OfferCatalog",
      "@id": catalogId,
      name: `${site.name} oilfield chemicals`,
      description: route.description,
      url,
      itemListElement: categories.map((category, index) => ({
        "@type": "OfferCatalog",
        name: category.name,
        position: index + 1,
        url: `${url}#${category.slug}`,
        itemListElement: [{
          "@type": "Offer",
          seller: { "@id": organization["@id"] },
          areaServed: AREA_SERVED,
          itemOffered: {
            "@type": "Service",
            name: `${category.name}: ${[...new Set(category.products.map((item) => item.name))].join(", ")}`,
            serviceType: `Oilfield ${category.name.toLowerCase()}`,
            description: [...new Set(category.products.map((item) => firstSentence(item.paragraphs[0] ?? "")))].join(" "),
            provider: { "@id": organization["@id"] },
            areaServed: AREA_SERVED,
            url: absolute(site.origin, category.products.find((item) => item.link)?.link ?? `/chemicals#${category.slug}`),
          },
        }],
      })),
    });
  }

  if (route.path === "/locations") {
    page.mainEntity = {
      "@type": "ItemList",
      name: `Published ${site.name} service points`,
      itemListElement: servicePoints.map((point, index) => {
        const region = regionOf(point);
        const postalCode = postalCodeOf(point);
        return {
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Place",
            "@id": `${site.origin}/locations#${point.id}`,
            name: `${site.name} service point, ${point.city}`,
            telephone: point.phones.map((phone) => phone.dial),
            address: {
              "@type": "PostalAddress",
              streetAddress: point.address.slice(0, -1).join(", ") || point.address[0],
              addressLocality: point.city,
              ...(region ? { addressRegion: region } : {}),
              ...(postalCode ? { postalCode } : {}),
              addressCountry: "CA",
            },
          },
        };
      }),
    };
  }
  if (route.service) {
    graph.push({
      "@type": "Service",
      "@id": `${url}#service`,
      ...route.service,
      provider: { "@id": organization["@id"] },
      areaServed: AREA_SERVED,
      ...(product ? { brand: { "@type": "Brand", name: site.name } } : {}),
      url,
    });
  }
  if (route.video) {
    graph.push({
      "@type": "VideoObject",
      "@id": `${url}#video`,
      ...route.video,
      thumbnailUrl: [route.video.thumbnailUrl],
      inLanguage: "en",
      publisher: { "@id": organization["@id"] },
    });
  }
  if (route.breadcrumbs.length) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: route.breadcrumbs.map(([name, path], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item: path === "/" ? `${site.origin}/` : absolute(site.origin, path),
      })),
    });
  }
  if (faqs?.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      isPartOf: { "@id": pageId },
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
