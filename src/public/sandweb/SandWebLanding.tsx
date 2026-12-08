import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check, Minus, Play, Plus } from "lucide-react";
import { sandwebProduct } from "../products";
import { RouteLink, type Navigate } from "../RouteLink";
import { submitLead } from "../inquiry";
import { track } from "../analytics";
import { sandwebBenefits, sandwebComparison, sandwebFaqs, sandwebMedia, sandwebSections, sandwebSteps } from "./content";
import "./sandweb.css";

const emptyForm = { name: "", company: "", email: "", phone: "", wellLocation: "", message: "", website: "" };

function SandWebForm() {
  const [form, setForm] = useState(emptyForm), [status, setStatus] = useState(""), [busy, setBusy] = useState(false);
  const update = (key: keyof typeof emptyForm, value: string) => setForm((current) => ({ ...current, [key]: value }));
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (form.website) return;
    setBusy(true); setStatus("");
    try {
      await submitLead(form, "SandWeb");
      track("generate_lead", { form_name: "sandweb", product_name: "SandWeb" });
      setForm(emptyForm);
      setStatus("Thank you. We'll get back to you at the email you provided.");
    } catch {
      setStatus("We could not send your details. Please try again.");
    } finally { setBusy(false); }
  }
  const field = (key: "name" | "company" | "email" | "phone" | "wellLocation", label: string, attrs: { type?: string; autoComplete?: string; required?: boolean; maxLength: number }) =>
    <label className="sw-field"><span>{label}{attrs.required && <b aria-hidden="true"> *</b>}</span><input value={form[key]} onChange={(event) => update(key, event.target.value)} {...attrs} /></label>;
  return <form className="sw-form" onSubmit={submit}>
    <div className="sw-form-row">
      {field("name", "Name", { autoComplete: "name", required: true, maxLength: 100 })}
      {field("company", "Company", { autoComplete: "organization", maxLength: 120 })}
      {field("email", "Email", { type: "email", autoComplete: "email", required: true, maxLength: 200 })}
      {field("phone", "Phone", { type: "tel", autoComplete: "tel", maxLength: 40 })}
    </div>
    {field("wellLocation", "Well location or region", { maxLength: 160 })}
    <label className="sw-field"><span>Tell us about your wells or lab testing<b aria-hidden="true"> *</b></span><textarea required rows={5} maxLength={2800} value={form.message} onChange={(event) => update("message", event.target.value)} /></label>
    <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => update("website", event.target.value)} /></label>
    <button className="sw-submit" disabled={busy}>{busy ? "Sending…" : "Send message"}<i><ArrowRight size={17} /></i></button>
    {status && <p className={status.startsWith("Thank") ? "status success" : "status error"} role="status">{status}</p>}
    <p className="sw-form-note">Name and email are required. We&apos;ll reply to the email you provide.</p>
  </form>;
}

function Film() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const tracked = useRef(false);
  function started() {
    setPlaying(true);
    if (tracked.current) return;
    tracked.current = true;
    track("video_start", { video_title: "See how Kemko SandWeb works", video_provider: "kemko", video_url: sandwebMedia.video, page_path: "/chemicals/sandweb" });
  }
  function play() {
    const node = video.current;
    if (!node) return;
    setPlaying(true);
    node.controls = true;
    void node.play().catch(() => undefined);
  }
  return <div className={`sw-player${playing ? " is-playing" : ""}`}>
    {/* eslint-disable-next-line jsx-a11y/media-has-caption -- no caption track exists for the film yet */}
    <video ref={video} poster={sandwebMedia.poster} preload="metadata" playsInline onPlay={started}>
      <source src={sandwebMedia.video} type="video/mp4" />
    </video>
    {!playing && <button type="button" className="sw-overlay" onClick={play} aria-label="Play video: See how Kemko SandWeb works">
      <span className="sw-playbtn" aria-hidden="true"><Play size={28} fill="currentColor" /></span>
    </button>}
  </div>;
}

/** /chemicals/sandweb: SandWeb product page. */
export default function SandWebLanding({ navigate }: { navigate: Navigate }) {
  const product = sandwebProduct;
  const how = sandwebSections[0];
  return <main id="main" className="sw-page">
    <section className="sw-hero">
      <div className="sw-wrap sw-hero-grid">
        <div className="sw-hero-copy">
          <nav className="sw-crumbs" aria-label="Breadcrumb"><RouteLink to="/" navigate={navigate}>Home</RouteLink><span>/</span><RouteLink to="/chemicals" navigate={navigate}>Chemicals</RouteLink><span>/</span><span aria-current="page">SandWeb</span></nav>
          <span className="sw-eyebrow">Kemko sand control chemistry</span>
          <h1>SandWeb</h1>
          <p className="sw-tagline">Sand stays down. Oil flows.</p>
          <p className="sw-lede">{product.description}</p>
          <div className="sw-actions">
            <a className="sw-cta" href="#contact">Talk to our team<i><ArrowRight size={17} /></i></a>
            <a className="sw-watch" href="#video"><span><Play size={13} fill="currentColor" /></span>Watch how it works</a>
          </div>
          <ul className="sw-chips">
            <li><Check size={13} />Existing wells and fracs</li>
            <li><Check size={13} />{product.packaging}</li>
            <li><Check size={13} />Available worldwide</li>
          </ul>
        </div>
        <div className="sw-tote">
          <img src={sandwebMedia.tote} srcSet={sandwebMedia.toteSrcSet} sizes={sandwebMedia.toteSizes} alt={sandwebMedia.toteAlt} width={1024} height={1024} fetchPriority="high" />
        </div>
      </div>
    </section>

    <section className="sw-video" id="video" aria-labelledby="sw-video-title">
      <div className="sw-wrap">
        <Film />
        <div className="sw-video-meta">
          <h2 id="sw-video-title">See how Kemko SandWeb works</h2>
          <p>1:04 · Plays on this page</p>
        </div>
      </div>
    </section>

    <section className="sw-section sw-how" id="how-it-works" aria-labelledby="sw-how-title">
      <div className="sw-wrap">
        <div className="sw-how-intro">
          <div>
            <span className="sw-eyebrow">How it works</span>
            <h2 id="sw-how-title">Sand consolidates into a <span>web</span></h2>
          </div>
          <div>{how.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        </div>
        <div className="sw-steps">{sandwebSteps.map((step, index) => <article key={step.title}>
          <div className="sw-step-media">
            <span className="sw-step-num" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <img src={step.image} srcSet={step.srcSet} sizes="(max-width: 900px) 100vw, 33vw" alt={step.alt} loading="lazy" width={1200} height={675} />
          </div>
          <div className="sw-step-body"><h3>{step.title}</h3><p>{step.copy}</p></div>
        </article>)}</div>
      </div>
    </section>

    <section className="sw-section sw-benefits" id="benefits" aria-labelledby="sw-benefits-title">
      <div className="sw-wrap">
        <div className="sw-benefits-head">
          <div>
            <span className="sw-eyebrow">Benefits of SandWeb</span>
            <h2 id="sw-benefits-title">Less sand.<br /><span>More production.</span></h2>
          </div>
          <p>Operators use SandWeb to hold sand, proppant and fines in place — protecting equipment and keeping wells online. It is part of Kemko&apos;s focus on <RouteLink to="/sand-control" navigate={navigate}>sand control</RouteLink> for oil and gas wells.</p>
        </div>
        <div className="sw-benefit-grid">{sandwebBenefits.map((benefit, index) => <article key={benefit.title}>
          <span className="sw-idx">{String(index + 1).padStart(2, "0")}</span>
          <h3>{benefit.title}</h3>
          <p>{benefit.copy}</p>
        </article>)}</div>
      </div>
    </section>

    <section className="sw-section sw-compare" id="vs-resin-coated-sand" aria-labelledby="sw-compare-title">
      <div className="sw-wrap">
        <span className="sw-eyebrow">A cost-effective alternative</span>
        <h2 id="sw-compare-title">SandWeb vs <span>resin-coated sand</span></h2>
        <div className="sw-table-wrap"><table>
          <thead><tr>{sandwebComparison.columns.map((column, index) => <th key={index} scope="col">{column}</th>)}</tr></thead>
          <tbody>{sandwebComparison.rows.map((row) => <tr key={row[0]}><th scope="row">{row[0]}</th><td>{row[1]}</td><td>{row[2]}</td></tr>)}</tbody>
        </table></div>
      </div>
    </section>

    <section className="sw-section sw-faq" id="faq" aria-labelledby="sw-faq-title">
      <div className="sw-wrap sw-faq-grid">
        <div>
          <span className="sw-eyebrow">SandWeb FAQ</span>
          <h2 id="sw-faq-title">Questions, <span>answered</span></h2>
        </div>
        <div className="sw-faq-list">{sandwebFaqs.map((faq, index) => <details key={faq.question} open={index === 0}>
          <summary><h3>{faq.question}</h3><i aria-hidden="true"><Plus className="sw-plus" size={16} /><Minus className="sw-minus" size={16} /></i></summary>
          <p>{faq.answer}</p>
        </details>)}</div>
      </div>
    </section>

    <section className="sw-section sw-contact" id="contact" aria-labelledby="sw-contact-title">
      <div className="sw-wrap">
        <div className="sw-contact-panel">
          <div className="sw-contact-side" style={{ backgroundImage: `url("${sandwebMedia.poster}")` }}>
            <span className="sw-eyebrow">Available worldwide</span>
            <h2 id="sw-contact-title">Talk to us about your wells</h2>
            <p>Kemko supplies SandWeb to operators and service companies around the world, including across Canada and the United States. Talk to us about your wells and lab testing on your sand. You can also reach us on the <RouteLink to="/contact-us" navigate={navigate}>contact page</RouteLink>.</p>
          </div>
          <SandWebForm />
        </div>
      </div>
    </section>
  </main>;
}
