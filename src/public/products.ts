export type PublicProduct = {
  slug: string;
  path: string;
  name: string;
  category: string;
  eyebrow: string;
  teaser: string;
  description: string;
  benefits: readonly string[];
  packaging: string;
  image: string;
  alt: string;
  /** Search intent and cross-linking are centralized in the public SEO registry. */
  applications?: readonly string[];
  relatedProducts?: readonly string[];
  faqs?: readonly { question: string; answer: string }[];
  /** The headline product: listed first and featured on the home page. */
  featured?: boolean;
};

export const publicProducts: readonly PublicProduct[] = [
  {
    slug: "sandweb",
    path: "/chemicals/sandweb",
    name: "SandWeb",
    featured: true,
    category: "Sand consolidation chemistry",
    eyebrow: "Sand control for fracturing and well stimulation",
    teaser:
      "Sand consolidation chemical for existing wells and fracs. It holds sand and fines in place so wells keep producing.",
    description:
      "Kemko SandWeb is a liquid sand consolidation chemical for existing producing wells and hydraulic fracturing. It increases the friction between sand particles so sand, proppant and fines consolidate into a web and stay in place, while minimizing the chemical impact on reservoir permeability. A cost-effective alternative to resin-coated sand.",
    benefits: [
      "Holds sand, proppant and fines in place",
      "Supports sand flowback control in fracturing and stimulation",
      "Helps protect pumps, chokes and surface equipment",
      "Provides a cost-effective alternative to resin-coated sand",
    ],
    packaging: "Available in 1000 L totes",
    image: "/images/products/sandweb-tote.webp",
    alt: "Green Kemko SandWeb sand-consolidation tote in a galvanized cage",
  },
];

export const publicProductPaths = new Set(publicProducts.map((product) => product.path));

export function findPublicProduct(path: string) {
  return publicProducts.find((product) => product.path === path);
}

/** SandWeb, Kemko's headline product (first in the catalogue). */
export const sandwebProduct = publicProducts[0];
