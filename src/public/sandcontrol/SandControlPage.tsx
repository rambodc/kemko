import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, Check, Minus, Play, Plus, X } from "lucide-react";
import { RouteLink, type Navigate } from "../RouteLink";
import { submitLead } from "../inquiry";
import { track } from "../analytics";
import { sandControlBenefits, sandControlFaqs, sandControlMedia, sandControlPosterSrcSet, sandControlProblems, sandControlSteps, sandControlStrengths } from "./content";
import "./sandcontrol.css";

/** Plays the campaign film in place, over the page. The video only loads once it is opened. */
function FilmDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null), video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) {
      node.showModal();
      void video.current?.play().catch(() => undefined);
      track("video_start", { video_title: "Kemko sand control: stop sand, keep producing", video_provider: "kemko", video_url: sandControlMedia.video, page_path: "/sand-control" });
    }
    if (!open && node.open) { video.current?.pause(); node.close(); }
  }, [open]);
  // Clicking the backdrop closes the film; Escape (native <dialog>) and the close button cover the keyboard.
  // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
  return <dialog ref={dialog} className="sc-film" aria-label="Kemko sand control film" onClose={onClose} onClick={(event) => { if (event.target === dialog.current) onClose(); }}>
    <button type="button" className="sc-film-close" onClick={onClose} aria-label="Close the film"><X size={20} /></button>
    {/* eslint-disable-next-line jsx-a11y/media-has-caption -- no caption track exists for the film yet */}
    {open && <video ref={video} src={sandControlMedia.video} poster={sandControlMedia.poster} controls playsInline preload="auto" />}
  </dialog>;
}

const emptyForm = { name: "", company: "", email: "", phone: "", wellLocation: "", message: "", website: "" };
function SpecialistForm() {
  const [form, setForm] = useState(emptyForm), [status, setStatus] = useState(""), [busy, setBusy] = useState(false);
  const update = (key: keyof typeof emptyForm, value: string) => setForm((current) => ({ ...current, [key]: value }));
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (form.website) return;
    setBusy(true); setStatus("");
    try {
      await submitLead(form, "Sand Control");
      track("generate_lead", { form_name: "sand_control", product_name: "Sand Control" });
      setForm(emptyForm);
      setStatus("Thank you. A sand control specialist will be in touch.");
    } catch {
      setStatus("We could not send your details. Please try again.");
    } finally { setBusy(false); }
  }
  const field = (key: "name" | "company" | "email" | "phone" | "wellLocation", label: string, attrs: { type?: string; autoComplete?: string; required?: boolean; maxLength: number }) =>
    <label className="sc-field"><span>{label}{attrs.required && <b aria-hidden="true"> *</b>}</span><input value={form[key]} onChange={(event) => update(key, event.target.value)} {...attrs} /></label>;
  return <form className="sc-form" onSubmit={submit}>
    <div className="sc-form-row">
      {field("name", "Name", { autoComplete: "name", required: true, maxLength: 100 })}
      {field("company", "Company", { autoComplete: "organization", maxLength: 120 })}
      {field("email", "Email", { type: "email", autoComplete: "email", required: true, maxLength: 200 })}
      {field("phone", "Phone", { type: "tel", autoComplete: "tel", maxLength: 40 })}
    </div>
    {field("wellLocation", "Well location/region", { maxLength: 160 })}
    <label className="sc-field"><span>Short description of the sand issue<b aria-hidden="true"> *</b></span><textarea required rows={5} maxLength={2800} value={form.message} onChange={(event) => update("message", event.target.value)} /></label>
    <label className="honeypot" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => update("website", event.target.value)} /></label>
    <button className="sc-submit" disabled={busy}>{busy ? "Sending…" : "Talk to a sand control specialist"}<i><ArrowRight size={17} /></i></button>
    {status && <p className={status.startsWith("Thank") ? "status success" : "status error"} role="status">{status}</p>}
  </form>;
}

/** /sand-control: the sand control campaign page. */
export default function SandControlPage({ navigate }: { navigate: Navigate }) {
  const [film, setFilm] = useState(false);
  return <main id="main" className="sc-page">
    <section className="sc-hero">
      <img className="sc-hero-bg" src={sandControlMedia.poster} srcSet={sandControlPosterSrcSet} sizes="100vw" alt={sandControlMedia.posterAlt} fetchPriority="high" width={1920} height={1080} />
      <div className="sc-wrap">
        <span className="sc-eyebrow">Sand Control Specialists</span>
        <h1>Stop sand.<span>Keep producing.</span></h1>
        <p className="sc-hero-lede">Kemko specializes in sand control for oil and gas wells. We help operators across Canada and the United States keep sand out of the wellbore — so pumps last longer, cleanouts drop, and wells keep producing.</p>
        <div className="sc-hero-actions">
          <a className="sc-cta" href="#contact">Talk to a sand control specialist<i><ArrowRight size={17} /></i></a>
          <button type="button" className="sc-play" onClick={() => setFilm(true)}><span><Play size={14} fill="currentColor" /></span>How it works</button>
        </div>
        <ul className="sc-chips">{sandControlBenefits.map((benefit) => <li key={benefit}><Check size={13} />{benefit}</li>)}</ul>
      </div>
      <span className="sc-scroll" aria-hidden="true">Scroll</span>
    </section>
    <FilmDialog open={film} onClose={() => setFilm(false)} />

    <section className="sc-section sc-problem" aria-labelledby="sc-problem-title">
      <div className="sc-wrap">
        <div className="sc-problem-head">
          <div><span className="sc-eyebrow">The Problem</span><h2 id="sc-problem-title">The hidden cost of <span>sand production</span></h2></div>
          <p>Sand production is one of the most persistent and expensive challenges in oil and gas operations. When formation sand migrates into the wellbore, it erodes downhole equipment, restricts flow, and forces repeated intervention. Over the life of a well, the result is higher operating costs, shorter equipment life, and lost production.</p>
        </div>
        <div className="sc-cards">{sandControlProblems.map((item) => <article className="sc-card" key={item.title}>
          <img src={item.image} alt={item.alt} loading="lazy" width={800} height={500} />
          <div><h3>{item.title}</h3><p>{item.copy}</p></div>
        </article>)}</div>
        <p className="sc-closing">Effective sand control addresses the problem <em>at its source — in the formation itself.</em></p>
      </div>
    </section>

    <section className="sc-section sc-why" aria-labelledby="sc-why-title">
      <div className="sc-wrap sc-why-grid">
        <div>
          <span className="sc-eyebrow">Why Kemko</span>
          <h2 id="sc-why-title">Sand control is <span>our specialty</span></h2>
          <p className="sc-why-lede">Sand control is where we focus our expertise — and what sets Kemko apart.</p>
          <img className="sc-why-figure" src="/images/sand-control/why-chemistry.webp" alt="Sand grains bound together by a consolidation treatment" loading="lazy" width={1000} height={900} />
        </div>
        <ul className="sc-why-list">{sandControlStrengths.map((item) => <li key={item.title}>
          <img src={item.image} alt={item.alt} loading="lazy" width={240} height={240} />
          <div><h3>{item.title}</h3><p>{item.copy}</p></div>
        </li>)}</ul>
      </div>
    </section>

    <section className="sc-section sc-approach" aria-labelledby="sc-approach-title">
      <div className="sc-wrap">
        <div className="sc-approach-head">
          <span className="sc-eyebrow is-centered">Our Approach</span>
          <h2 id="sc-approach-title">A disciplined process, <span>from assessment to results</span></h2>
          <p>Every well is different. Our sand control process combines technical analysis with field execution to ensure each treatment is matched to the formation and the operator&apos;s goals.</p>
        </div>
        <ol className="sc-steps">{sandControlSteps.map((step, index) => { const number = String(index + 1).padStart(2, "0"); return <li key={step.title}>
          <span className="sc-step-node" aria-hidden="true"><span>{number}</span></span>
          <div><span className="sc-step-label">Step {number}</span><h3>{step.title}</h3><p>{step.copy}</p></div>
        </li>; })}</ol>
        <RouteLink className="sc-sandweb-link" to="/chemicals/sandweb" navigate={navigate}>Explore Kemko SandWeb, our sand consolidation chemical <ArrowUpRight size={16} /></RouteLink>
      </div>
    </section>

    <section className="sc-section sc-faq" aria-labelledby="sc-faq-title">
      <img className="sc-faq-bg" src="/images/sand-control/faq-wellsite-dusk.webp" alt="Pumpjack and wellhead on an oil wellsite at dusk" loading="lazy" width={1920} height={1080} />
      <div className="sc-wrap sc-faq-grid">
        <div className="sc-faq-head">
          <span className="sc-eyebrow">FAQ</span>
          <h2 id="sc-faq-title">Frequently <span>asked questions</span></h2>
          <a className="sc-faq-link" href="#contact"><span><ArrowRight size={14} /></span>Talk to a sand control specialist</a>
        </div>
        <div className="sc-faq-list">{sandControlFaqs.map((faq, index) => <details key={faq.question} open={index === 0}>
          <summary><h3>{faq.question}</h3><i aria-hidden="true"><Plus className="sc-plus" size={16} /><Minus className="sc-minus" size={16} /></i></summary>
          <p>{faq.answer}</p>
        </details>)}</div>
      </div>
    </section>

    <section className="sc-section sc-contact" id="contact" aria-labelledby="sc-contact-title">
      <div className="sc-wrap">
        <div className="sc-contact-panel">
          <div className="sc-contact-side" style={{ backgroundImage: `url("${sandControlMedia.poster}")` }}>
            <h2 id="sc-contact-title">Speak with a <span>sand control specialist</span></h2>
            <p>Whether you&apos;re dealing with chronic sand problems or planning a new completion, our team can help you identify the right solution. Share a few details about your well, and a Kemko specialist will follow up to discuss your options.</p>
          </div>
          <SpecialistForm />
        </div>
      </div>
    </section>
  </main>;
}
