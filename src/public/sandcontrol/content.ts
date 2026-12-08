// Visible copy for /sand-control, shared with the FAQPage JSON-LD (src/public/seo-routes.json via seo.ts)
// so the page and the structured data always say the same thing.
// No statistics and no pricing on this page. Markets: Canada and the United States; basins are named only as where wells are.

/** Firebase Storage download URLs in Kemko's own bucket (kemko-ca), folder media/sand-control/.
 *  The token makes each object publicly readable without opening storage.rules. */
const storage = (file: string, token: string) => `https://firebasestorage.googleapis.com/v0/b/kemko-ca.firebasestorage.app/o/${encodeURIComponent(`media/sand-control/${file}`)}?alt=media&token=${token}`;

/** The campaign film (Kemko-branded) and its posters. */
export const sandControlMedia = {
  video: storage("sand-control-hero-1080p.mp4", "576817e5-ea78-40bb-8847-533a7cdcae1c"),
  poster: storage("sand-control-hero-poster-1920.webp", "410be143-6139-4baa-9127-ca36d8862e91"),
  posterSmall: storage("sand-control-hero-poster-960.webp", "c5293caa-167d-4ca4-a4a2-272d3e4a064d"),
  posterAlt: "Perforated sand control liner running through fractured formation rock",
};
/** The hero image as a responsive set. */
export const sandControlPosterSrcSet = `${sandControlMedia.posterSmall} 960w, ${sandControlMedia.poster} 1920w`;

/** VideoObject JSON-LD for the film. */
export const sandControlVideo = {
  name: "Kemko sand control: stop sand, keep producing",
  description: "How sand production damages oil and gas wells, and how Kemko sand control and sand consolidation chemistry keeps sand in the formation so wells keep producing.",
  contentUrl: sandControlMedia.video,
  thumbnailUrl: sandControlMedia.poster,
  uploadDate: "2026-12-08",
  duration: "PT1M4S",
};

/** Service JSON-LD for the page. */
export const sandControlService = {
  name: "Sand control for oil and gas wells",
  serviceType: "Sand control and sand consolidation",
  description: "Well assessment, sand control chemical treatment recommendation, field execution with standard equipment, and post-treatment monitoring to stop sand production in oil and gas wells.",
};

export const sandControlBenefits = ["Longer pump life", "Fewer cleanouts", "More uptime"] as const;

export const sandControlProblems = [
  { title: "Equipment wear", copy: "Abrasive sand accelerates pump and tubular wear, shortening run life and driving up replacement costs.", image: "/images/sand-control/equipment-wear.webp", alt: "Pump plunger scored by abrasive sand" },
  { title: "Repeated interventions", copy: "Sand fill requires frequent cleanouts, adding rig time, crew costs, and unplanned downtime.", image: "/images/sand-control/repeated-interventions.webp", alt: "Service rig working over a well at night" },
  { title: "Handling and disposal", copy: "Produced sand must be separated, transported, and disposed of, adding cost to every barrel.", image: "/images/sand-control/handling-disposal.webp", alt: "Produced sand being unloaded for disposal" },
  { title: "Deferred production", copy: "Every day a well is down is revenue that cannot be recovered.", image: "/images/sand-control/deferred-production.webp", alt: "Idle pumpjack under an overcast sky" },
] as const;

export const sandControlStrengths = [
  { title: "Specialists", copy: "We bring deep chemistry and field experience to one of the costliest problems in production: sand.", image: "/images/sand-control/why-specialists.webp", alt: "Gloved hands holding a consolidated sand core sample" },
  { title: "Our own chemistry", copy: "We formulate and manufacture our products in-house, so treatments can be matched to the formation.", image: "/images/sand-control/why-own-chemistry.webp", alt: "Green sand control chemical poured into a blending vessel" },
  { title: "Field-proven", copy: "We assess the well, recommend the right treatment, pump it with standard equipment, and track results with you.", image: "/images/sand-control/why-field-proven.webp", alt: "Pump truck connected to a wellhead for a sand control treatment" },
  { title: "Responsive support", copy: "A real team that picks up the phone, wherever your wells are.", image: "/images/sand-control/why-responsive-support.webp", alt: "Kemko support specialist with a headset reviewing well data" },
] as const;

export const sandControlSteps = [
  { title: "Assess", copy: "We review well data, production history, completion design, and formation characteristics to understand the source and severity of sand production." },
  { title: "Recommend", copy: "Our specialists select the treatment and placement strategy best suited to the well, balancing sand consolidation with production performance." },
  { title: "Execute", copy: "Treatments are pumped using standard field equipment, with our team providing technical support throughout the job." },
  { title: "Monitor", copy: "We track post-treatment performance with you — sand rates, production, and equipment run life — to confirm results and guide future programs." },
] as const;

export const sandControlFaqs = [
  { question: "What is sand control?", answer: "Sand control refers to the methods used to prevent formation sand from entering the wellbore while allowing hydrocarbons to flow freely. It protects equipment, reduces intervention, and supports steady, long-term production." },
  { question: "What causes sand production?", answer: "Sand production typically occurs in weak or unconsolidated formations, where drawdown, fluid flow, and reservoir depletion break down the natural cementation of the rock. It is especially common in heavy oil and mature wells." },
  { question: "How does chemical sand control work?", answer: "A chemical treatment is placed into the near-wellbore formation, where it consolidates loose sand grains while preserving the permeability needed for production." },
  { question: "What equipment is required?", answer: "Kemko treatments are designed to be pumped using standard field equipment — no specialized tools or extended setup required." },
  { question: "How do I know if it's right for my well?", answer: "Our sand control specialists will review your well data, production history, and formation characteristics to recommend the most effective approach." },
  { question: "Where does Kemko operate?", answer: "Kemko supports operators across Canada and the United States, from Western Canada's Montney and Duvernay to US basins such as the Permian, Eagle Ford and Bakken, and can provide technical guidance wherever your assets are located." },
  { question: "What sand control chemical does Kemko offer?", answer: "Kemko SandWeb, a liquid sand consolidation chemical for proppant and sand flowback control in hydraulic fracturing and in stimulation of existing producing wells. It is a cost-effective alternative to resin-coated sand." },
] as const;
