import { headings, technologyCustom, technologyExpertise } from "../pageCopy";

const BrandWatermark = () => <img className="technology-watermark" src="/brand/kemko/kemko-globe-512.png" alt="" aria-hidden="true" />;

export default function TechnologyJourney(){
  return <>
    <section className="technology-hero-new"><div className="technology-hero-scene" aria-hidden="true"><img src="/images/kemko/technology-main.webp" alt="" fetchPriority="high" decoding="async"/></div><div className="technology-hero-copy"><span className="page-label">Technology</span><span className="eyebrow">Custom solutions · Technical expertise</span><h1>{headings.technology.lead}<br/><em>{headings.technology.rest}</em></h1><p>{technologyCustom.copy}</p></div></section>
    <section className="technology-pillar technology-pillar-chemistry section-wide"><BrandWatermark/><div className="technology-pillar-copy"><span className="technology-number">01 / {technologyCustom.eyebrow}</span><h2>Your local source for<br/><em>custom chemical solutions.</em></h2><ul className="technology-points">{technologyCustom.points.map((point)=><li key={point}>{point}</li>)}</ul></div><div className="technology-lab-visual"><img src="/images/kemko/technology-lab-to-field.webp" alt="A glowing green ribbon flowing from a laboratory beaker to a wellhead"/><div className="technology-orbits" aria-hidden="true"><i/><i/><i/><b/></div><small>LABORATORY ↔ FIELD</small></div></section>
    <section className="technology-pillar technology-pillar-mobile section-wide"><BrandWatermark/><div className="technology-lab-visual technology-lab-liquid"><img src="/images/kemko/technology-sample-to-recommendation.webp" alt="A fluid droplet analyzed by three connected nodes, with a path of light flowing out"/><div className="technology-orbits" aria-hidden="true"><i/><i/><i/><b/></div><small>SAMPLE ↔ RECOMMENDATION</small></div><div className="technology-pillar-copy"><span className="technology-number">02 / {technologyExpertise.eyebrow}</span><h2>Laboratories, scientists<br/><em>and field technicians.</em></h2><p>{technologyExpertise.copy}</p><div className="technology-flow" aria-label="Scientists, engineers and field technicians"><b>Scientists</b><i/><b>Engineers</b><i/><b>Field technicians</b></div></div></section>
    
  </>;
}
