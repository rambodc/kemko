// Visible copy for /chemicals/sandweb, shared with JSON-LD (src/public/seo.ts).
// Keep it short and defensible: no invented statistics, customer names,
// certifications or pricing. Markets: Kemko supplies SandWeb across Canada and the
// United States (and worldwide); basins are named only as where wells are.
import { sandControlMedia, sandControlPosterSrcSet } from "../sandcontrol/content";

/** The same campaign film as /sand-control, served from Firebase Storage. */
export const sandwebMedia = {
  video: sandControlMedia.video,
  poster: sandControlMedia.poster,
  posterSmall: sandControlMedia.posterSmall,
  posterAlt: "Well cutaway showing a sand control treatment moving through the formation",
  tote: "/images/products/sandweb-tote.webp",
  toteSrcSet: "/images/products/sandweb-tote-640.webp 640w, /images/products/sandweb-tote.webp 1024w",
  toteSizes: "(max-width: 900px) 80vw, 460px",
  toteAlt: "Green Kemko SandWeb sand-consolidation tote in a galvanized cage",
};

export const sandwebPosterSrcSet = sandControlPosterSrcSet;

export const sandwebVideo = {
  name: "See how Kemko SandWeb works",
  description: "How Kemko SandWeb sand consolidation chemistry increases friction between sand grains so sand, proppant and fines stay in place, reducing frac sand flowback and helping oil and gas wells keep producing.",
  contentUrl: sandwebMedia.video,
  thumbnailUrl: sandwebMedia.poster,
  uploadDate: "2026-12-08",
  duration: "PT1M4S",
};

export const sandwebService = {
  name: "Kemko SandWeb sand consolidation chemical",
  serviceType: "Sand control and sand consolidation",
  description: "A liquid sand consolidation chemical for sand control in existing producing wells and hydraulic fracturing, used to reduce sand and frac sand flowback while preserving reservoir permeability.",
};

export const sandwebSections = [
  {
    id: "how-it-works",
    title: "How SandWeb works",
    paragraphs: [
      "As fluid flows to the wellbore, sand and fines disperse in it. They either plug pore throats in the formation or travel to surface, wearing pumps and chokes. SandWeb surrounds each grain to increase the friction between sand particles. Instead of dispersing, the particles consolidate into a web, while the chemical impact on reservoir permeability is kept to a minimum.",
      "SandWeb is used in stimulation treatments of existing producing wells and in hydraulic fracturing for proppant flowback control.",
      "Kemko SandWeb is supplied to operators and service companies across Canada and the United States, for fractured and existing producing wells in plays such as the Montney and Duvernay in Western Canada, the Permian Basin in Texas and New Mexico, the Eagle Ford and the Bakken in North Dakota.",
    ],
  },
] as const;

export const sandwebSteps = [
  { title: "The hidden cost of sand", copy: "As fluid flows to the wellbore, it carries sand and fines that disperse in the fluid and either plug the pore throats in the formation or travel to surface, wearing down pumps and chokes, forcing cleanouts and cutting production.", image: "/images/sandweb/step-sand.webp", srcSet: "/images/sandweb/step-sand-640.webp 640w, /images/sandweb/step-sand.webp 1200w", alt: "Close-up of sand grains with oil flowing through a connected sand pack" },
  { title: "SandWeb changes the charge", copy: "Pumped into an existing well as part of a stimulation package, or with the frac fluid, SandWeb surrounds each grain to increase the friction between sand particles. Instead of dispersing, the particles are consolidated into a web while minimizing the chemical impact on reservoir permeability.", image: "/images/sandweb/step-well.webp", srcSet: "/images/sandweb/step-well-640.webp 640w, /images/sandweb/step-well.webp 1200w", alt: "Well cutaway with a sand control treatment moving down the wellbore into the reservoir" },
  { title: "Sand stays down. Oil flows.", copy: "The well can produce at its maximum potential. Oil flows freely through a stable, connected sand pack, with up to 90% less sand flowback, less equipment wear, fewer cleanouts and more production.", image: "/images/sandweb/step-flow.webp", srcSet: "/images/sandweb/step-flow-640.webp 640w, /images/sandweb/step-flow.webp 1200w", alt: "Perforated liner in fractured rock with oil flowing through a stable sand pack" },
] as const;

export const sandwebBenefits = [
  { title: "Sand flowback control", copy: "Operators have seen up to 90% less sand flowback." },
  { title: "Fines migration control", copy: "Keeps fines from plugging pore throats near the wellbore." },
  { title: "Flow preserved", copy: "Minimal chemical impact on reservoir permeability, so oil and gas keep flowing." },
  { title: "Less wear and downtime", copy: "Fewer cleanouts and less wear on pumps and chokes." },
] as const;

export const sandwebComparison = {
  columns: ["", "SandWeb", "Resin-coated sand"] as const,
  rows: [
    ["How it holds sand", "Increases friction between grains to form a web", "Resin bonds coated grains"],
    ["Existing producing wells", "Yes, as a stimulation treatment", "No, frac only"],
    ["Proppant", "Works with the proppant you already use", "Specialty coated proppant"],
  ] as const,
};

export const sandwebFaqs = [
  { question: "What is Kemko SandWeb?", answer: "Kemko SandWeb is a liquid sand consolidation chemical made by Kemko. It surrounds each sand grain to increase the friction between particles, so instead of dispersing they consolidate into a web, while minimizing the chemical impact on reservoir permeability." },
  { question: "Where can SandWeb be used?", answer: "In stimulation treatments of existing producing wells and in hydraulic fracturing, with the sand and proppant you already use." },
  { question: "How much can SandWeb reduce sand flowback?", answer: "Operators have seen up to 90% less sand flowback. Results vary by well." },
  { question: "Does Kemko supply SandWeb in the United States and Canada?", answer: "Yes. Kemko supplies SandWeb to operators and service companies across Canada and the United States, from Western Canada to US basins such as the Permian, Eagle Ford and Bakken." },
  { question: "Is SandWeb available worldwide?", answer: "Yes. Kemko supplies SandWeb worldwide, in 1000 L totes." },
] as const;
