import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { httpsCallable } from "firebase/functions";
import { useLocation, useNavigate } from "react-router-dom";
import { functions } from "../core/firebase";
import {
  aboutCopy,
  capabilityFacts,
  contactLead,
  headings,
  homeEyebrow,
  homeLead,
  locationsIntro,
  marketsCopy,
  operationsAreas,
  safetyComplianceCopy,
  safetyCopy,
} from "./pageCopy";
import { kemkoCategories } from "./kemkoCatalogue";
import { sandwebProduct } from "./products";
import { RouteLink } from "./RouteLink";
import SandWebLanding from "./sandweb/SandWebLanding";
import SandControlPage from "./sandcontrol/SandControlPage";
import { sandControlMedia } from "./sandcontrol/content";
import { sandwebBenefits } from "./sandweb/content";
import { applySeo, seoByPath } from "./seo";
import { setAnalyticsEnabled, track } from "./analytics";
import { mapDirectionsUrl, mapEmbedUrl, servicePoints } from "./servicePoints";
// The scenes are plain images and copy now, so they ship with the page (no lazy chunk delaying the hero / LCP image).
import TechnologyJourney from "./scenes/TechnologyJourney";
import HomeWellScene from "./scenes/HomeWellScene";
import ContactSignalScene from "./scenes/ContactSignalScene";
const PHONE = "tel:+15877742131";

type PublicPage = {
  path: string;
  nav: string;
  eyebrow: string;
  title: string;
  accent: string;
  summary: string;
  image: string;
  alt: string;
};
// Page order follows the kemko.ca menu, with Sand Control where Careers was: Home, Operations, Chemicals, Technology, Health & Safety, Sand Control, Locations, Contact Us.
const publicPages: PublicPage[] = [
  {
    path: "/operations",
    nav: "Operations",
    eyebrow: "Operations",
    title: headings.operations.lead,
    accent: headings.operations.rest,
    summary: "Completion, production and stimulation chemistries, water treatment, and drilling fluids, with a collaborative, on-site approach.",
    image: "/images/kemko/operations-every-stage.webp",
    alt: "A thin glowing green wellbore running down through layered rock and out along a long horizontal section",
  },
  {
    path: "/chemicals",
    nav: "Chemicals",
    eyebrow: "Chemical portfolio",
    title: headings.chemicals.lead,
    accent: headings.chemicals.rest,
    summary: "SandWeb sand consolidation, biocides, cleaners, completion, stimulation and production chemicals, inhibitors, lubricants, and scavengers for operators across Canada and the United States.",
    image: "/images/kemko/chemicals-specialty.webp",
    alt: "A green liquid splash woven with molecular structures representing Kemko specialty chemistry",
  },
  {
    path: "/technology",
    nav: "Technology",
    eyebrow: "Custom solutions",
    title: headings.technology.lead,
    accent: headings.technology.rest,
    summary: "Your local source for custom chemical solutions, with multiple laboratories and scientists, engineers, and field technicians.",
    image: "/images/kemko/technology-main.webp",
    alt: "A glowing laboratory flask with data lines rising into molecules",
  },
  {
    path: "/health-safety",
    nav: "Health & Safety",
    eyebrow: "Health & Safety",
    title: headings.safety.lead,
    accent: headings.safety.rest,
    summary: "The health and safety of our employees and clients is our top priority, supported by a valid COR certification.",
    image: "/images/kemko/health-safety.webp",
    alt: "A green shield with a hard hat and a drop of fluid, surrounded by protective rings",
  },
  {
    path: "/sand-control",
    nav: "Sand Control",
    eyebrow: "Sand Control Specialists",
    title: "Stop sand.",
    accent: "Keep producing.",
    summary: "Sand control for oil and gas wells in Canada and the US: keep sand out of the wellbore so pumps last longer.",
    image: sandControlMedia.posterSmall,
    alt: "Perforated sand control liner running through fractured formation rock",
  },
  {
    path: "/locations",
    nav: "Locations",
    eyebrow: "Western Canadian reach",
    title: headings.locations.lead,
    accent: headings.locations.rest,
    summary: "Access to traditional mud storage warehouses across Western Canada, reaching many remote locations.",
    image: "/images/kemko/locations-western-canada-v2.webp",
    alt: "A dark contour map of Western Canada with glowing points joined by route lines",
  },
  {
    path: "/contact-us",
    nav: "Contact Us",
    eyebrow: "Start a conversation",
    title: headings.contact.lead,
    accent: headings.contact.rest,
    summary: "We want to hear from you. Reach out to our Calgary head office or Grande Prairie blending facility.",
    image: "/images/kemko/contact-globe.webp",
    alt: "Kemko globe mark with a soft green glow",
  },
];
const SANDWEB_PATH = sandwebProduct.path;
/** Old URLs that now live elsewhere. Hosting also 301s these (firebase.json). */
const movedPaths: Record<string, string> = { "/careers": "/sand-control" };
const publicPaths = new Set([...publicPages.map((page) => page.path), SANDWEB_PATH]);
const validPath = (value: string) => {
  const path = movedPaths[value] ?? value;
  return path === "/" || publicPaths.has(path) ? path : "/";
};
/** 960w + 1920w set for the 1920px page images that also appear as cards (public/images/kemko/*-960.webp). */
const responsiveSrcSet = (image: string) => (/^\/images\/kemko\/[a-z0-9-]+\.webp$/.test(image) ? `${image.replace(/\.webp$/, "-960.webp")} 960w, ${image} 1920w` : undefined);
const pageByPath = (path: string) => publicPages.find((page) => page.path === path)!;


function Logo() {
  return (
    <span className="logo">
      <img
        src="/brand/kemko/kemko-logo-header.png"
        srcSet="/brand/kemko/kemko-logo-header-400.png 400w, /brand/kemko/kemko-logo-header.png 1200w"
        sizes="132px"
        alt="Kemko"
        width={1200}
        height={370}
      />
    </span>
  );
}
function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
function RouteButton({
  to,
  navigate,
  children,
}: {
  to: string;
  navigate: (path: string) => void;
  children: ReactNode;
}) {
  return (
    <RouteLink className="button-primary" to={to} navigate={navigate}>
      {children}
      <b aria-hidden="true">↗</b>
    </RouteLink>
  );
}

function Breadcrumbs({ path, navigate }: { path: string; navigate: (path: string) => void }) {
  const page = publicPages.find((item) => item.path === path);
  if (!page) return null;
  return <nav className="page-breadcrumbs" aria-label="Breadcrumb"><RouteLink to="/" navigate={navigate}>Home</RouteLink><span><b aria-hidden="true">/</b><span aria-current="page">{page.nav}</span></span></nav>;
}

function Header({
  path,
  navigate,
  onFluidLab,
}: {
  path: string;
  navigate: (path: string) => void;
  onFluidLab: () => void;
}) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    if (open) closeRef.current?.focus();
    return () => document.body.classList.remove("menu-open");
  }, [open]);
  const go = (target: string) => {
    setOpen(false);
    navigate(target);
  };
  const primary = publicPages;
  return (
    <header className="site-header">
      <a className="brand-button" href="/" aria-label="Kemko home" onClick={(event) => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); go("/"); }}>
        <Logo />
      </a>
      <nav className="nav-pill" aria-label="Primary navigation">
        {primary.map((item) => {
          const active = path === item.path || path.startsWith(`${item.path}/`);
          return (
            <a
              key={item.path}
              href={item.path}
              className={active ? "active" : ""}
              aria-current={active ? "page" : undefined}
              onClick={(event) => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); go(item.path); }}
            >
              {item.nav}
            </a>
          );
        })}
      </nav>
      <button className="header-cta" onClick={onFluidLab} aria-label="Kemko Account">
        <span>Kemko Account</span>
        <b aria-hidden="true">↗</b>
      </button>
      <button
        className="menu-trigger"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label="Open menu"
      >
        <i />
        <i />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-navigation"
            className="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="mobile-menu-top">
              <Logo />
              <button
                ref={closeRef}
                onClick={() => setOpen(false)}
                aria-label="Close menu"
              >
                ×
              </button>
            </div>
            <nav aria-label="Mobile navigation">
              <motion.a href="/" onClick={(event) => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); go("/"); }}>
                <span>01</span>Home<b>↗</b>
              </motion.a>
              {publicPages.map((item, index) => (
                <motion.a
                  key={item.path}
                  href={item.path}
                  onClick={(event) => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); go(item.path); }}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.035 }}
                >
                  <span>{String(index + 2).padStart(2, "0")}</span>
                  {item.nav}
                  <b>↗</b>
                </motion.a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}


function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-well">
        <HomeWellScene />
      </div>
      <div className="hero-content enter-up">
        <span className="eyebrow">{homeEyebrow}</span>
        <h1>
          <em>{headings.home.lead}</em>
          <br />
          {headings.home.rest}
        </h1>
        <p>{homeLead}</p>
      </div>
      <div className="hero-proof">
        <small>Designing · Formulating · Blending · Producing</small>
        <div>
          {capabilityFacts.map(([value, label]) => (
            <article key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Home: SandWeb, the headline product, right under the hero. */
function SandWebFeature({ navigate }: { navigate: (path: string) => void }) {
  return (
    <section className="sandweb-feature" aria-labelledby="sandweb-feature-title">
      <div className="sandweb-feature-inner section-wide">
        <Reveal className="sandweb-feature-visual">
          <RouteLink to={SANDWEB_PATH} navigate={navigate} className="sandweb-feature-tote">
            <img src={sandwebProduct.image} alt={sandwebProduct.alt} width={1024} height={1024} loading="lazy" decoding="async" />
          </RouteLink>
          <span className="sandweb-feature-badge">{sandwebProduct.packaging}</span>
        </Reveal>
        <Reveal className="sandweb-feature-copy">
          <span className="eyebrow">Featured product · Kemko SandWeb</span>
          <h2 id="sandweb-feature-title">SandWeb.<br /><em>Sand stays down. Oil flows.</em></h2>
          <p>{sandwebProduct.teaser} A cost-effective alternative to resin-coated sand, for stimulation of existing producing wells and for hydraulic fracturing. Kemko SandWeb is supplied to operators and service companies across Canada and the United States.</p>
          <ul className="sandweb-feature-benefits">
            {sandwebBenefits.map((benefit) => <li key={benefit.title}><strong>{benefit.title}</strong><span>{benefit.copy}</span></li>)}
          </ul>
          <div className="sandweb-feature-actions">
            <RouteButton to={SANDWEB_PATH} navigate={navigate}>Explore Kemko SandWeb</RouteButton>
            <RouteLink to="/sand-control" navigate={navigate} className="sandweb-feature-link">Sand control chemicals <b aria-hidden="true">↗</b></RouteLink>
            <RouteLink to="/contact-us" navigate={navigate} className="sandweb-feature-link">Talk to our team <b aria-hidden="true">↗</b></RouteLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const categoryCountWord = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][kemkoCategories.length] ?? String(kemkoCategories.length);

function Home({ navigate }: { navigate: (path: string) => void }) {
  const [operations, chemicals, ...rest] = publicPages;
  const cards = rest.map((page) => (page.path === "/contact-us" ? { ...page, image: "/images/kemko/contact-globe.webp", alt: "Kemko globe mark with a soft green glow" } : page));
  return (
    <main id="main">
      <Hero />
      <SandWebFeature navigate={navigate} />
      <section
        className="home-features section-wide"
        aria-label="Operations and chemicals"
      >
        {[operations, chemicals].map((item, index) => (
          <Reveal
            className={`feature-story feature-${index + 1}`}
            key={item.path}
          >
            <RouteLink
              to={item.path}
              navigate={navigate}
              className="feature-visual"
            >
              <img src={item.image} srcSet={responsiveSrcSet(item.image)} sizes="(max-width: 800px) 100vw, 50vw" alt={item.alt} loading="lazy" decoding="async" />
              <span>0{index + 1}</span>
            </RouteLink>
            <div>
              <span className="eyebrow">{item.eyebrow}</span>
              <h2>
                {item.title} <em>{item.accent}</em>
              </h2>
              <p>{item.summary}</p>
              <RouteLink
                to={item.path}
                navigate={navigate}
                className="text-link"
              >
                Explore {item.nav.toLowerCase()} <b>↗</b>
              </RouteLink>
            </div>
          </Reveal>
        ))}
      </section>
      <section className="home-chemicals section-wide" aria-labelledby="home-chemicals-title">
        <Reveal className="overview-heading">
          <span className="eyebrow">Chemical categories</span>
          <h2 id="home-chemicals-title">{categoryCountWord} categories.<br /><em>One specialty chemistry partner.</em></h2>
          <p className="overview-heading-copy">{marketsCopy}</p>
        </Reveal>
        <div className="chemical-category-grid">
          {kemkoCategories.map((category, index) => (
            <Reveal className="chemical-category-card" key={category.slug}>
              <RouteLink to={`/chemicals#${category.slug}`} navigate={navigate}>
                <span className="chemical-category-number">{String(index + 1).padStart(2, "0")}</span>
                <h3>{category.name}</h3>
                <p>{[...new Set(category.products.map((product) => product.name))].join(" · ")}</p>
                <b aria-hidden="true">↗</b>
              </RouteLink>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="overview section-wide">
        <Reveal className="overview-heading">
          <span className="eyebrow">More from Kemko</span>
          <h2>
            Ready for every part of the <em>operation.</em>
          </h2>
        </Reveal>
        <div className="overview-grid">
          {cards.map((item, index) => (
            <Reveal
              className={`overview-card overview-card-${index + 1}`}
              key={item.path}
            >
              <RouteLink to={item.path} navigate={navigate}>
                <div className="overview-image">
                  <img src={item.image} srcSet={responsiveSrcSet(item.image)} sizes="(max-width: 800px) 100vw, 50vw" alt={item.alt} loading="lazy" decoding="async" />
                  <span>0{index + 3}</span>
                </div>
                <div className="overview-copy">
                  <small>{item.eyebrow}</small>
                  <h3>{item.nav}</h3>
                  <p>{item.summary}</p>
                  <b aria-hidden="true">↗</b>
                </div>
              </RouteLink>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}

function PageHeading({ page }: { page: PublicPage }) {
  return (
    <>
      <span className="eyebrow">{page.eyebrow}</span>
      <h1>
        {page.title}
        <br />
        <em>{page.accent}</em>
      </h1>
      <p>{page.summary}</p>
    </>
  );
}


function OperationsPage({ navigate }: { navigate: (path: string) => void }) {
  const page = pageByPath("/operations");
  const media = [
    { image: "/images/kemko/operations-every-stage.webp", alt: "A thin glowing green wellbore running through layered rock" },
    { image: "/images/kemko/chemicals-specialty.webp", alt: "Green liquid splash woven with molecular structures representing water treatment chemistry" },
    { image: "/images/kemko/technology-main.webp", alt: "A glowing laboratory flask with data lines rising into molecules" },
  ];
  return (
    <main id="main" className="standalone-page about-page operations-page">
      <Breadcrumbs path="/operations" navigate={navigate} />
      <section className="about-hero">
        <div className="about-hero-media">
          <img className="enter-zoom" src={page.image} alt={page.alt} fetchPriority="high" />
          <div className="about-five-card" aria-label="Three operating areas">
            <span>Three operating areas</span>
            <div>{operationsAreas.map((area) => <i key={area.number}>{area.number}</i>)}</div>
            <strong>One local specialty chemistry partner</strong>
          </div>
        </div>
        <div className="standalone-copy enter-up">
          <span className="page-label">Operations</span>
          <PageHeading page={page} />
        </div>
      </section>
      <section className="about-five-intro section-wide">
        <Reveal><span className="eyebrow">Where we work</span><h2>Completion. Production.<br /><em>Stimulation and beyond.</em></h2></Reveal>
        <Reveal><p>{aboutCopy}</p></Reveal>
      </section>
      <div className="about-pillar-list">
        {operationsAreas.map((area, index) => (
          <section className={`about-pillar section-wide ${index % 2 ? "about-pillar-reverse" : ""}`} key={area.number}>
            <Reveal className="about-pillar-visual"><img src={media[index].image} alt={media[index].alt} loading="lazy" decoding="async" /><span>{area.number}</span></Reveal>
            <Reveal className="about-pillar-copy">
              <span className="eyebrow">{area.eyebrow}</span><h2>{area.title}</h2><p>{area.copy}</p>
              <RouteLink to="/contact-us" navigate={navigate} className="text-link">Contact a member of our sales team <b>↗</b></RouteLink>
            </Reveal>
          </section>
        ))}
      </div>
      <section className="about-promise"><div className="about-promise-grid" aria-hidden="true" /><Reveal><span className="eyebrow">Responsive and local</span><h2>Cost-effective, customizable,<br /><em>environmentally friendly chemistry.</em></h2><p>We leverage strategic manufacturing partnerships to offer tailored chemical solutions from around the globe to oil and gas operators across Canada and the United States.</p></Reveal></section>
    </main>
  );
}

function ChemicalsPage({ navigate }: { navigate: (path: string) => void }) {
  const page = pageByPath("/chemicals");
  return (
    <main id="main" className="standalone-page systems-page chemicals-page">
      <Breadcrumbs path="/chemicals" navigate={navigate} />
      <section className="systems-hero">
        <div className="systems-backdrop">
          <img src={page.image} alt={page.alt} fetchPriority="high" decoding="async" />
        </div>
        <div className="standalone-copy enter-left">
          <PageHeading page={page} />
        </div>
      </section>
      <nav className="chemical-category-nav section-wide" aria-label="Chemical categories">
        {kemkoCategories.map((category, index) => (
          <a key={category.slug} href={`#${category.slug}`} onClick={(event) => { event.preventDefault(); document.getElementById(category.slug)?.scrollIntoView({ behavior: "smooth" }); }}>
            <span>{String(index + 1).padStart(2, "0")}</span>{category.name}
          </a>
        ))}
      </nav>
      {kemkoCategories.map((category, categoryIndex) => (
        <section className="chemical-category section-wide" id={category.slug} key={category.slug} aria-labelledby={`${category.slug}-title`}>
          <Reveal className="product-catalogue-heading">
            <span className="eyebrow">Category {String(categoryIndex + 1).padStart(2, "0")}</span>
            <h2 id={`${category.slug}-title`}>{category.name}</h2>
          </Reveal>
          <div className="chemical-products">
            {category.products.map((product, index) => (
              <Reveal className={`chemical-product${product.featured ? " chemical-product-featured" : ""}`} key={`${category.slug}-${product.slug}`}>
                <div className="chemical-product-head">
                  <span className="chemical-product-index">{String(index + 1).padStart(2, "0")}</span>
                  <small>{category.name}</small>
                  <h3>{product.name}</h3>
                  {product.featured && <img className="chemical-product-image" src={sandwebProduct.image} alt={sandwebProduct.alt} width={1024} height={1024} loading="lazy" decoding="async" />}
                </div>
                <div className="chemical-product-body">
                  {product.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  {product.points && <ul className="chemical-product-points">{product.points.map((point) => <li key={point}>{point}</li>)}</ul>}
                  {product.link ? <RouteLink to={product.link} navigate={navigate} className="text-link">Explore Kemko {product.name} sand consolidation <b>↗</b></RouteLink> : <RouteLink to="/contact-us" navigate={navigate} className="text-link">For more information please contact a member of our sales team <b>↗</b></RouteLink>}
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}

function SafetyPage({ navigate }: { navigate: (path: string) => void }) {
  const page = pageByPath("/health-safety");
  const complianceMarks = [
    { name: "Energy Safety Canada", status: "Safety platform", image: "/images/compliance/energy-safety-canada.jpg" },
    { name: "ComplyWorks", status: "Compliance platform", image: "/images/compliance/complyworks.png" },
    { name: "ISNetworld", status: "Compliance platform", image: "/images/compliance/isnetworld.jpg" },
    { name: "Certificate of Recognition", status: "Valid COR certification", image: "/images/compliance/cor.jpg" },
  ];
  return (
    <main id="main" className="standalone-page safety-page">
      <Breadcrumbs path="/health-safety" navigate={navigate} />
      <section className="safety-hero-new">
        <img className="safety-hero-image" src={page.image} alt={page.alt} />
        <div className="safety-hero-grid" aria-hidden="true" />
        <div className="safety-hero-copy enter-up">
          <div className="page-label">Health &amp; Safety</div>
          <span className="eyebrow">{page.eyebrow}</span>
          <h1>{page.title}<br /><em>{page.accent}</em></h1>
          <p>{page.summary}</p>
        </div>
      </section>

      <section className="safety-commitment section-wide">
        <Reveal className="safety-section-heading">
          <span className="eyebrow">Our top priority</span>
          <h2>Committed to excellence<br /><em>in safety.</em></h2>
        </Reveal>
        <Reveal className="safety-commitment-copy">
          {safetyCopy.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </Reveal>
      </section>

      <section className="safety-compliance">
        <div className="section-wide">
          <Reveal className="safety-compliance-heading">
            <span className="eyebrow">Visible compliance</span>
            <h2>Recognized systems.<br /><em>Clear standing.</em></h2>
            <p>{safetyComplianceCopy}</p>
          </Reveal>
          <div className="safety-marks">
            {complianceMarks.map((mark) => (
              <Reveal className="safety-mark" key={mark.name}>
                <div><img src={mark.image} alt={`${mark.name} mark`} /></div>
                <small>{mark.status}</small>
                <strong>{mark.name}</strong>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="safety-closing">
        <div className="safety-closing-grid" aria-hidden="true" />
        <Reveal>
          <span className="eyebrow">Health, safety and environment</span>
          <h2>Every employee has<br /><em>a responsibility.</em></h2>
          <p>Our HSE policies are continually updated to ensure we continue to remain incident-free.</p>
          <RouteButton to="/contact-us" navigate={navigate}>Talk to our team</RouteButton>
        </Reveal>
      </section>
    </main>
  );
}

function TechnologyPage({ navigate }: { navigate: (path: string) => void }) {
  return (
    <main id="main" className="standalone-page technology-page">
      <Breadcrumbs path="/technology" navigate={navigate} />
      <TechnologyJourney />
    </main>
  );
}

function PublicRoute({ path, navigate }: { path: string; navigate: (path: string) => void }) {
  if (path === "/operations") return <OperationsPage navigate={navigate} />;
  if (path === "/chemicals") return <ChemicalsPage navigate={navigate} />;
  if (path === "/technology") return <TechnologyPage navigate={navigate} />;
  if (path === "/health-safety") return <SafetyPage navigate={navigate} />;
  if (path === "/sand-control") return <SandControlPage navigate={navigate} />;
  if (path === SANDWEB_PATH) return <SandWebLanding navigate={navigate} />;
  if (path === "/locations") return <LocationsPage navigate={navigate} />;
  return <ContactPage navigate={navigate} />;
}


function ContactPage({ navigate }: { navigate: (path: string) => void }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState({ inquiryType: "operations", name: "", email: "", phone: "", company: "", productName: "", message: "", website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitState, setSubmitState] = useState<"idle" | "pending" | "success" | "error">("idle");
  const setField = (field: string, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
    if (submitState !== "pending") setSubmitState("idle");
  };
  const chooseType = (inquiryType: string) => {
    setField("inquiryType", inquiryType);
    setErrors({});
  };
  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = "Enter your name.";
    const email = form.email.trim();
    const phone = form.phone.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (!email && !phone) next.email = "Enter an email address or a phone number.";
    if (form.message.trim().length < 10) next.message = "Tell us a little more about your inquiry.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitState === "pending" || !validate()) return;
    setSubmitState("pending");
    try {
      const send = httpsCallable(functions, "submitContactInquiry");
      await send(form);
      track("generate_lead", { form_name: "contact", inquiry_type: form.inquiryType });
      setForm({ inquiryType: form.inquiryType, name: "", email: "", phone: "", company: "", productName: "", message: "", website: "" });
      setSubmitState("success");
    } catch {
      setSubmitState("error");
    }
  };
  return (
    <main id="main" className="standalone-page contact-page">
      <Breadcrumbs path="/contact-us" navigate={navigate} />
      <section className="contact-hero-new">
        <div className="contact-signal-scene">
          <ContactSignalScene />
        </div>
        <div className="contact-hero-copy enter-up">
          <div className="page-label">Contact Us</div>
          <span className="eyebrow">Start a conversation</span>
          <h1>{headings.contact.lead}<br /><em>{headings.contact.rest}</em></h1>
          <p>{contactLead}</p>
          <button className="button-primary" onClick={() => formRef.current?.scrollIntoView({ behavior: "smooth" })}>Start an inquiry <b aria-hidden="true">↘</b></button>
        </div>
      </section>

      <section className="contact-direct section-wide">
        <Reveal><small>Direct line</small><a href={PHONE}>(587) 774-2131</a><p>Connect with the Calgary team.</p></Reveal>
        <Reveal><small>Blending facility</small><address>Building #102 57, 721071 RR53<br />Grande Prairie, AB</address><a href="tel:+12506168592">(250) 616-8592</a></Reveal>
        <Reveal><small>Head office</small><address>Suite 1900, 635 – 8th Avenue SW<br />Calgary, AB T2P 3M3</address></Reveal>
      </section>

      <section className="contact-form-section section-wide">
        <Reveal className="contact-form-intro">
          <span className="eyebrow">Tell us where to begin</span>
          <h2>One form.<br /><em>The right conversation.</em></h2>
          <p>Choose the type of inquiry and share enough context for our team to understand what you need.</p>
          <div className="contact-flow" aria-hidden="true"><span>Send</span><i /><span>Review</span><i /><span>Connect</span></div>
        </Reveal>
        <Reveal>
          <form ref={formRef} className="contact-inquiry-form" onSubmit={submit} noValidate>
            <fieldset><legend>Inquiry type</legend><div className="contact-type-picker">{[["operations", "Operations"], ["product", "Product"], ["general", "General"]].map(([value, label]) => <label className={form.inquiryType === value ? "active" : ""} key={value}><input type="radio" name="inquiryType" value={value} checked={form.inquiryType === value} onChange={() => chooseType(value)} />{label}</label>)}</div></fieldset>
            <label>Name<input value={form.name} onChange={(e) => setField("name", e.target.value)} maxLength={100} aria-invalid={Boolean(errors.name)} /><small>{errors.name}</small></label>
            <label>Email<input type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} maxLength={200} aria-invalid={Boolean(errors.email)} /><small>{errors.email}</small></label>
            <label>Phone <span>Optional</span><input type="tel" value={form.phone} onChange={(e) => setField("phone", e.target.value)} maxLength={40} /></label>
            <label>Company <span>Optional</span><input value={form.company} onChange={(e) => setField("company", e.target.value)} maxLength={120} /></label>
            <label>Product <span>Optional</span><input value={form.productName} onChange={(e) => setField("productName", e.target.value)} maxLength={120} /></label>
            <label className="contact-message">Message<textarea value={form.message} onChange={(e) => setField("message", e.target.value)} maxLength={3000} rows={6} aria-invalid={Boolean(errors.message)} /><small>{errors.message}</small></label>
            <label className="contact-honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setField("website", e.target.value)} /></label>
            <button className="button-primary" disabled={submitState === "pending"}>{submitState === "pending" ? "Sending…" : "Send inquiry"}<b aria-hidden="true">↗</b></button>
            <div className={`contact-form-status ${submitState}`} role="status" aria-live="polite">{submitState === "success" && "Thank you. Your inquiry has been received."}{submitState === "error" && "We couldn’t send your inquiry. Please try again or contact us directly."}</div>
          </form>
        </Reveal>
      </section>

    </main>
  );
}

function LocationsPage({ navigate }: { navigate: (path: string) => void }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const reduce = useReducedMotion();
  return (
    <main id="main" className="standalone-page locations-page">
      <Breadcrumbs path="/locations" navigate={navigate} />
      <section className="locations-hero">
        <img src="/images/kemko/locations-western-canada-v2.webp" alt="" fetchPriority="high" />
        <div className="locations-hero-shade" />
        <div className="locations-hero-copy enter-up">
          <div className="page-label">Locations</div>
          <span className="eyebrow">Western Canadian reach</span>
          <h1>{headings.locations.lead}<br /><em>{headings.locations.rest}</em></h1>
          <p>Choose a location to view it on the map, connect by phone, or open directions in Google Maps.</p>
          <button className="button-primary" onClick={() => document.getElementById("location-directory")?.scrollIntoView({ behavior: "smooth" })}>Find a location <b aria-hidden="true">↘</b></button>
        </div>
        <div className="locations-hero-proof" aria-hidden="true"><span>11 service points</span><i /><span>3 provinces</span><i /><span>One connected network</span></div>
      </section>

      <section className="locations-intro section-wide">
        <Reveal>
          <span className="eyebrow">Where to find us</span>
          <h2>Regional access.<br /><em>Direct connections.</em></h2>
        </Reveal>
        <Reveal><p>{locationsIntro}</p></Reveal>
      </section>

      <section className="locations-directory section-wide" id="location-directory">
        <div className="location-list" aria-label="Location directory">
          {servicePoints.map((location, index) => {
            const active = location.id === selectedId;
            const panelId = `location-map-${location.id}`;
            return (
              <Reveal className={`location-card${active ? " active" : ""}`} key={location.id}>
                <button className="location-card-trigger" type="button" aria-expanded={active} aria-controls={panelId} onClick={() => setSelectedId(active ? null : location.id)}>
                  <span className="location-card-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="location-card-summary"><strong>{location.city}</strong><span>{location.address.join(" · ")}</span></span>
                  <span className="location-card-toggle"><span>{active ? "Hide map" : "View map"}</span><b aria-hidden="true">{active ? "−" : "+"}</b></span>
                </button>
                <div className="location-card-contact">
                  <div className="location-phones">{location.phones.map((phone) => <a key={phone.dial} href={`tel:${phone.dial}`}>{phone.display}</a>)}</div>
                  <a className="location-directions" href={mapDirectionsUrl(location)} target="_blank" rel="noreferrer" aria-label={`Get directions to ${location.city} in Google Maps`}>Get directions <b aria-hidden="true">↗</b></a>
                </div>
                <AnimatePresence initial={false}>
                  {active && <motion.div id={panelId} className="location-map-panel" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : .42, ease: [0.22, 1, 0.36, 1] }}>
                    <div className="location-map-frame">
                      <iframe src={mapEmbedUrl(location)} title={`Map showing ${location.city} location`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
                      <div className="location-map-footer"><address>{location.address.map((line) => <span key={line}>{line}</span>)}</address><a href={mapDirectionsUrl(location)} target="_blank" rel="noreferrer">Open in Google Maps <b aria-hidden="true">↗</b></a></div>
                    </div>
                  </motion.div>}
                </AnimatePresence>
              </Reveal>
            );
          })}
        </div>
      </section>
    </main>
  );
}

function Footer({
  navigate,
  onFluidLab,
}: {
  navigate: (path: string) => void;
  onFluidLab: () => void;
}) {
  return (
    <footer>
      <div className="footer-main">
        <div className="footer-brand">
          <Logo />
          <p>
            Advanced solutions in specialty chemicals for oil and gas
            operators across Canada and the United States. Proudly Canadian.
          </p>
        </div>
        <div>
          <small>Products</small>
          <RouteLink to={SANDWEB_PATH} navigate={navigate}>Kemko SandWeb</RouteLink>
          <RouteLink to="/sand-control" navigate={navigate}>Sand control chemicals</RouteLink>
          {kemkoCategories.filter((category) => category.slug !== "sand-control").map((category) => (
            <RouteLink key={category.slug} to={`/chemicals#${category.slug}`} navigate={navigate}>
              {category.name}
            </RouteLink>
          ))}
        </div>
        <div>
          <small>Explore</small>
          {publicPages.slice(0, 3).map((item) => (
            <RouteLink key={item.path} to={item.path} navigate={navigate}>
              {item.nav}
            </RouteLink>
          ))}
        </div>
        <div>
          <small>Company</small>
          {publicPages.slice(3).map((item) => (
            <RouteLink key={item.path} to={item.path} navigate={navigate}>
              {item.nav}
            </RouteLink>
          ))}
                    <button onClick={onFluidLab}>Kemko Account</button>
        </div>
        <div>
          <small>Get in touch</small>
          <RouteLink to="/contact-us" navigate={navigate}>
            Contact Us
          </RouteLink>
          <a href={PHONE}>(587) 774-2131</a>
          <address>
            Suite 1900, 635 – 8th Avenue SW
            <br />
            Calgary, AB T2P 3M3
          </address>
        </div>
      </div>
      <div className="footer-base">
        <span>© {new Date().getFullYear()} Kemko</span>
        <span>Proudly Canadian</span>
      </div>
    </footer>
  );
}

export default function App() {
  const portalNavigate = useNavigate();
  const routerLocation = useLocation();
  const [path, setPath] = useState(() => {
    const normalized = validPath(routerLocation.pathname);
    if (typeof window !== "undefined" && normalized !== window.location.pathname)
      history.replaceState({}, "", normalized);
    return normalized;
  });
  const pathRef = useRef(path);
  useEffect(() => {
    pathRef.current = path;
  }, [path]);
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);
  useEffect(() => {
    const id = location.hash.replace(/^#/, "");
    requestAnimationFrame(() => {
      const target = id ? document.getElementById(id) : null;
      if (target) target.scrollIntoView();
      else if (path === "/" || publicPaths.has(path)) window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });
  }, [path]);
  useEffect(() => {
    const update = () => {
      const normalized = validPath(location.pathname);
      if (normalized !== location.pathname)
        history.replaceState({}, "", normalized);
      pathRef.current = normalized;
      setPath(normalized);
    };
    addEventListener("popstate", update);
    return () => removeEventListener("popstate", update);
  }, []);
  const navigate = useCallback((target: string) => {
    const url = new URL(target, location.origin);
    const normalized = validPath(url.pathname);
    const same = pathRef.current === normalized;
    history.pushState({}, "", normalized + url.search + url.hash);
    pathRef.current = normalized;
    setPath(normalized);
    if (same && url.hash) requestAnimationFrame(() => document.getElementById(url.hash.slice(1))?.scrollIntoView());
  }, []);
  const lab = useCallback(() => { setAnalyticsEnabled(false); portalNavigate("/signin"); }, [portalNavigate]);
  useEffect(() => {
    setAnalyticsEnabled(true);
    const route = seoByPath.get(path);
    if (route) applySeo(route);
  }, [path]);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header
        path={path}
        navigate={navigate}
        onFluidLab={lab}
      />
      {publicPaths.has(path) ? (
        <PublicRoute path={path} navigate={navigate} />
      ) : (
        <Home navigate={navigate} />
      )}
      <Footer navigate={navigate} onFluidLab={lab} />
    </>
  );
}
