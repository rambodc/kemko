/* eslint-disable react/no-unknown-property */
import { Canvas, useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { headings, technologyCustom, technologyExpertise } from "../pageCopy";

function DownholePipe({ active, compact }: { active: boolean; compact: boolean }) {
  const pipe = useRef<THREE.Group>(null), particles = useRef<THREE.Points>(null);
  const curve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(5, 11, 0), new THREE.Vector3(5, 3, 0), new THREE.Vector3(5, -8, 0),
    new THREE.Vector3(6.5, -15, 0), new THREE.Vector3(12, -20, 0), new THREE.Vector3(21, -21, 0), new THREE.Vector3(34, -21, 0),
  ]), []);
  const tube = useMemo(() => new THREE.TubeGeometry(curve, compact ? 90 : 180, .6, compact ? 10 : 18, false), [compact, curve]);
  const line = useMemo(() => curve.getPoints(compact ? 90 : 180), [compact, curve]);
  const count = compact ? 38 : 78, positions = useMemo(() => new Float32Array(count * 3), [count]);
  useFrame(({ camera, clock }) => {
    if (!active) return;
    const travel = .08 + ((Math.sin(clock.elapsedTime * .19 - Math.PI / 2) + 1) / 2) * .74;
    const target = curve.getPointAt(travel);
    const desired = target.clone().add(new THREE.Vector3(compact ? 9 : 12, compact ? 4 : 5.5, compact ? 18 : 21));
    camera.position.lerp(desired, .025);
    camera.lookAt(target.x, target.y, target.z);
    if (pipe.current) pipe.current.rotation.y = Math.sin(clock.elapsedTime * .14) * .035;
    if (!particles.current) return;
    const values = particles.current.geometry.attributes.position.array as Float32Array;
    for (let index = 0; index < count; index++) {
      const point = curve.getPointAt((index / count + clock.elapsedTime * .045) % 1);
      values[index * 3] = point.x; values[index * 3 + 1] = point.y; values[index * 3 + 2] = point.z;
    }
    particles.current.geometry.attributes.position.needsUpdate = true;
  });
  return <group ref={pipe}>
    <mesh geometry={tube}><meshStandardMaterial color="#3b7a44" metalness={.32} roughness={.24} transparent opacity={.96} emissive="#285930" emissiveIntensity={.9} /></mesh>
    <Line points={line} color="#90e5a0" lineWidth={compact ? 3 : 4.5} transparent opacity={1} />
    <points ref={particles}><bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry><pointsMaterial color="#daf6df" size={compact ? .25 : .34} transparent opacity={1} sizeAttenuation /></points>
    <gridHelper args={[100, 50, "#488450", "#254b29"]} position={[12, 11.2, 0]} />
    <gridHelper args={[80, 32, "#37663c", "#244c28"]} position={[16, -22, 0]} rotation={[Math.PI / 2, 0, 0]} />
  </group>;
}

function PipeScene({ active, compact }: { active: boolean; compact: boolean }) {
  return <Canvas frameloop={active ? "always" : "demand"} dpr={[1, compact ? 1.2 : 1.7]} camera={{ position: [17, 14, 23], fov: 46 }} gl={{ antialias: !compact, alpha: true, powerPreference: "high-performance" }}>
    <fog attach="fog" args={["#111d0f", 28, 82]} /><ambientLight intensity={1.55} /><directionalLight position={[13, 16, 14]} intensity={3} color="#e8f8eb" /><pointLight position={[5, 2, 5]} intensity={28} color="#42c159" distance={38} />
    <Suspense fallback={null}><DownholePipe active={active} compact={compact} /></Suspense>
  </Canvas>;
}

const BrandWatermark = () => <img className="technology-watermark" src="/brand/kemko/kemko-globe-512.png" alt="" aria-hidden="true" />;
function canRenderWebGL(){try{const canvas=document.createElement("canvas");return Boolean(canvas.getContext("webgl2")||canvas.getContext("webgl"));}catch{return false;}}

export default function TechnologyJourney(){
  const hero=useRef<HTMLElement>(null); const [active,setActive]=useState(true),[compact,setCompact]=useState(false),[reduced,setReduced]=useState(false),[webgl,setWebgl]=useState(true);
  useEffect(()=>{const motion=matchMedia("(prefers-reduced-motion: reduce)"),mobile=matchMedia("(max-width: 760px)");const sync=()=>{setReduced(motion.matches);setCompact(mobile.matches);setWebgl(canRenderWebGL());};sync();motion.addEventListener("change",sync);mobile.addEventListener("change",sync);return()=>{motion.removeEventListener("change",sync);mobile.removeEventListener("change",sync);};},[]);
  useEffect(()=>{const element=hero.current;if(!element)return;const observer=new IntersectionObserver(([entry])=>setActive(entry.isIntersecting),{rootMargin:"120px"});observer.observe(element);return()=>observer.disconnect();},[]);
  return <>
    <section className="technology-hero-new" ref={hero}><div className="technology-hero-scene" aria-hidden="true">{!reduced&&webgl?<PipeScene active={active} compact={compact}/>:<img src="/images/kemko/technology-3d.png" alt=""/>}<div className="technology-depth"><span>SURFACE</span><i/><span>BUILD</span><i/><span>HORIZONTAL</span></div></div><div className="technology-hero-copy"><span className="page-label">Technology</span><span className="eyebrow">Custom solutions · Technical expertise</span><h1>{headings.technology.lead}<br/><em>{headings.technology.rest}</em></h1><p>{technologyCustom.copy}</p></div></section>
    <section className="technology-pillar technology-pillar-chemistry section-wide"><BrandWatermark/><div className="technology-pillar-copy"><span className="technology-number">01 / {technologyCustom.eyebrow}</span><h2>Your local source for<br/><em>custom chemical solutions.</em></h2><ul className="technology-points">{technologyCustom.points.map((point)=><li key={point}>{point}</li>)}</ul></div><div className="technology-lab-visual"><img src="/images/kemko/about-lab-connected.webp" alt="Laboratory specialist reviewing specialty chemistry"/><div className="technology-orbits" aria-hidden="true"><i/><i/><i/><b/></div><small>LABORATORY ↔ FIELD</small></div></section>
    <section className="technology-pillar technology-pillar-mobile section-wide"><BrandWatermark/><div className="technology-lab-visual technology-lab-liquid"><img src="/images/kemko/kemko-liquid.jpg" alt="Deep emerald-green liquid representing Kemko specialty chemistry"/><div className="technology-orbits" aria-hidden="true"><i/><i/><i/><b/></div><small>SAMPLE ↔ RECOMMENDATION</small></div><div className="technology-pillar-copy"><span className="technology-number">02 / {technologyExpertise.eyebrow}</span><h2>Laboratories, scientists<br/><em>and field technicians.</em></h2><p>{technologyExpertise.copy}</p><div className="technology-flow" aria-label="Scientists, engineers and field technicians"><b>Scientists</b><i/><b>Engineers</b><i/><b>Field technicians</b></div></div></section>
    
  </>;
}
