import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ScrollTrigger, reducedMotion } from './hooks';

const STAGES = [
  { k: 'Ground broken', h: 'Building Your Vision From Ground to Completion.', d: 'Tayyab Construction Company delivers professionally planned residential, commercial, industrial, and agricultural construction solutions across Pakistan.', hint: 'Scroll to raise ten storeys and circle the site as it comes together.' },
  { k: 'Structure', h: 'A frame you can trust.', d: 'Columns, slabs and core go up floor by floor, in a sequence planned before day one.' },
  { k: 'Envelope', h: 'Weathertight, panel by panel.', d: 'The facade closes the building while the trades keep moving inside it.' },
  { k: 'Handover', h: 'Site cleared. Keys ready.', d: 'The crane comes down, the landscape goes in, and the building is ready to use.' },
];

function webglOk() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; }
}

export default function Hero() {
  const root = useRef(null);
  const canvas = useRef(null);
  const lvl = useRef(null);
  const ang = useRef(null);
  const bar = useRef(null);
  const [stage, setStage] = useState(0);
  const [gl, setGl] = useState(true);

  useEffect(() => {
    if (!webglOk()) { setGl(false); return; }
    let scene, st, dead = false, last = -1;
    const lowPower = window.innerWidth < 800 || navigator.hardwareConcurrency <= 4;
    import('../hero/buildScene.js').then(({ createBuildScene, LEVELS }) => {
      if (dead || !canvas.current) return;
      scene = createBuildScene(canvas.current, { lowPower });
      scene.setOnChange((info, p) => {
        if (info.stage !== last) { last = info.stage; setStage(info.stage); }
        if (lvl.current) lvl.current.textContent = `Level ${String(info.level).padStart(2, '0')} / ${LEVELS}`;
        if (ang.current) ang.current.textContent = `${info.angle}°`;
        if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      });
      st = ScrollTrigger.create({
        trigger: root.current, start: 'top top', end: 'bottom bottom',
        onUpdate: (self) => scene.setProgress(self.progress),
      });
      scene.setProgress(0);
      const ro = new ResizeObserver(() => scene.resize());
      ro.observe(canvas.current);
      const io = new IntersectionObserver(([e]) => scene.setRunning(e.isIntersecting));
      io.observe(root.current);
      scene._cleanup = () => { ro.disconnect(); io.disconnect(); };
    }).catch(() => setGl(false));
    return () => { dead = true; st && st.kill(); if (scene) { scene._cleanup && scene._cleanup(); scene.dispose(); } };
  }, []);

  const S = STAGES[stage];
  return (
    <section className="hero" ref={root} aria-label="Interactive construction sequence">
      <div className="hero-pin">
        {gl ? <canvas ref={canvas} className="hero-canvas" aria-hidden="true" /> : <img className="hero-fallback" src={`${import.meta.env.BASE_URL}img/project-villa.webp`} alt="Residential villa construction by Tayyab Construction Company" />}
        <div className="hero-shade" />
        <div className="hero-copy">
          {STAGES.map((s, i) => (
            <div key={s.k} className={`hero-stage ${i === stage ? 'on' : ''}`} aria-hidden={i !== stage}>
              <p className="eyebrow"><span className="dot" />0{i + 1} — {s.k}</p>
              {i === 0 ? <h1>{s.h}</h1> : <h2>{s.h}</h2>}
              <p className="lead">{s.d}</p>
              {s.hint && <p className="hint">{s.hint}</p>}
              {i === 0 && <div className="hero-actions"><Link className="btn btn-accent" to="/contact-us/">Get a Quote</Link><Link className="btn btn-ghost" to="/projects/">View Projects</Link></div>}
            </div>
          ))}
        </div>
        <div className="hero-hud">
          <div className="hud-stages" aria-hidden="true">
            {STAGES.map((s, i) => <span key={s.k} className={i === stage ? 'on' : i < stage ? 'done' : ''}>{s.k}</span>)}
          </div>
          <div className="hud-read"><span ref={lvl}>Level 00 / 10</span><span ref={ang}>0°</span></div>
          <div className="hud-bar"><i ref={bar} /></div>
        </div>
        <div className={`hero-scroll ${stage === 0 ? '' : 'faded'}`}>Scroll to build <span>↓</span></div>
      </div>
    </section>
  );
}
