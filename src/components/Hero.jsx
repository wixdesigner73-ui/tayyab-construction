import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from './hooks';
import { IMG } from '../data/site';

const STAGES = [
  { k: 'Ground broken', h: 'Building Your Vision From Ground to Completion.', d: 'Tayyab Construction Company delivers professionally planned residential, commercial, industrial, and agricultural construction solutions across Pakistan.' },
  { k: 'Structure', h: 'A frame you can trust.', d: 'Columns, slabs and core go up floor by floor, in a sequence planned before day one.' },
  { k: 'Envelope', h: 'Weathertight, panel by panel.', d: 'The curtain wall closes the building while the trades keep moving inside it.' },
  { k: 'Handover', h: 'Crane gone. Keys ready.', d: 'The site clears, the landscape grows in, and the building is ready to use.' },
];

export function webglOk() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; }
}

export default function Hero() {
  const root = useRef(null), canvas = useRef(null), lvl = useRef(null), ang = useRef(null), chips = useRef(null);
  const [stage, setStage] = useState(0);
  const [gl, setGl] = useState(true);

  useEffect(() => {
    if (!webglOk()) { setGl(false); return; }
    let scene, st, dead = false, last = -1, ro, io;
    const lowPower = window.innerWidth < 800 || (navigator.hardwareConcurrency || 8) <= 4;
    import('../hero/buildScene.js').then(({ createBuildScene }) => {
      if (dead || !canvas.current) return;
      scene = createBuildScene(canvas.current, { lowPower });
      scene.setOnChange((info) => {
        if (info.stage !== last) { last = info.stage; setStage(info.stage); }
        if (lvl.current) lvl.current.textContent = info.label;
        if (ang.current) ang.current.textContent = `${info.angle}°`;
      });
      st = ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: (self) => scene.setProgress(self.progress) });
      ro = new ResizeObserver(() => scene.resize()); ro.observe(canvas.current);
      io = new IntersectionObserver(([e]) => scene.setRunning(e.isIntersecting)); io.observe(root.current);
    }).catch(() => setGl(false));
    return () => { dead = true; st && st.kill(); ro && ro.disconnect(); io && io.disconnect(); scene && scene.dispose(); };
  }, []);

  const S = STAGES[stage];
  return (
    <section className="hero" ref={root} aria-label="Interactive construction sequence">
      <div className="hero-pin">
        {gl ? <canvas ref={canvas} className="hero-canvas" aria-hidden="true" /> : <img className="hero-fallback" src={IMG('project-villa.webp')} alt="Residential villa construction by Tayyab Construction Company" />}
        <div className={`chip chip-scroll ${stage === 0 ? '' : 'gone'}`}>Scroll to build <span aria-hidden="true">↓</span></div>
        <div className="chips" ref={chips}>
          <span className="chip" ref={lvl}>Level 00 / 10</span>
          <span className="chip" ref={ang}>0°</span>
        </div>
        <div className="hero-card" aria-live="polite">
          <div className="hc" key={stage}>
            <p className="hc-k">{S.k}</p>
            {stage === 0 ? <h1>{S.h}</h1> : <h2>{S.h}</h2>}
            <p className="hc-d">{S.d}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// Self-playing copy of the construction scene (loops through the build) used beside the intro copy.
export function SceneCard() {
  const wrap = useRef(null), cv = useRef(null);
  useEffect(() => {
    if (!webglOk() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let scene, dead = false, ro, io, started = false;
    const start = () => {
      if (started) return; started = true;
      import('../hero/buildScene.js').then(({ createBuildScene }) => {
        if (dead || !cv.current) return;
        scene = createBuildScene(cv.current, { lowPower: true, auto: true });
        ro = new ResizeObserver(() => scene.resize()); ro.observe(cv.current);
        io.disconnect(); io = new IntersectionObserver(([e]) => scene.setRunning(e.isIntersecting), { threshold: 0.05 }); io.observe(wrap.current);
      });
    };
    io = new IntersectionObserver(([e]) => { if (e.isIntersecting) start(); }, { rootMargin: '200px' }); io.observe(wrap.current);
    return () => { dead = true; ro && ro.disconnect(); io && io.disconnect(); scene && scene.dispose(); };
  }, []);
  return <div className="scene-card" ref={wrap}><canvas ref={cv} aria-hidden="true" /></div>;
}
