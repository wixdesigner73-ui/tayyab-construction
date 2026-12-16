import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo, { orgLd } from '../components/Seo';
import Hero, { SceneCard } from '../components/Hero';
import { Marquee, Stat, ScrollStatement, Accordion, CTA, Arrow, gsap, ScrollTrigger, reducedMotion } from '../components/ui';
import { useReveals } from '../components/hooks';
import { FOUR, TICKER, STATS, GALLERY, SECTORS, PROJECTS, STAGES4, FAQS, QUALITY_POINTS, PRINCIPLES, IMG } from '../data/site';
import { PAGES } from '../data/meta.mjs';

function PhotoWall() {
  return (
    <section className="onsite" aria-labelledby="pw-h">
      <div className="wrap onsite-grid">
        <div className="onsite-copy">
          <p className="eyebrow accent"><span className="dot" />On site now</p>
          <h2 id="pw-h" data-reveal>On Site, Every Day</h2>
          <p className="lead" data-reveal>Early starts, clear plans and disciplined crews, on projects you can point at for years.</p>
        </div>
        <div className="mosaic">
          {GALLERY.slice(0, 7).map((g, i) => (
            <figure key={g.src} className={`mo m${i}`} data-reveal>
              <img src={g.src} alt={g.alt} loading="lazy" />
              <figcaption>{g.cap}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Quotes() {
  const [i, setI] = useState(0);
  useEffect(() => { const id = setInterval(() => setI((v) => (v + 1) % PRINCIPLES.length), 6500); return () => clearInterval(id); }, []);
  const p = PRINCIPLES[i];
  return (
    <section className="quotes" aria-labelledby="q-h" aria-live="polite">
      <img className="quotes-bg" src={IMG('team.webp')} alt="" loading="lazy" />
      <div className="wrap quotes-in">
        <h2 id="q-h" className="sr">Principles we build by</h2>
        <blockquote key={i}><p>{p.t} {p.d}</p><footer><b>Tayyab Construction Company</b>, how we work</footer></blockquote>
        <div className="dots" role="tablist" aria-label="Principles">{PRINCIPLES.map((x, k) => <button key={x.t} role="tab" aria-selected={k === i} aria-label={x.t} className={k === i ? 'on' : ''} onClick={() => setI(k)} />)}</div>
      </div>
    </section>
  );
}

function Rail() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; let down = false, sx = 0, sl = 0, moved = 0;
    const pd = (e) => { down = true; moved = 0; sx = e.clientX; sl = el.scrollLeft; el.classList.add('drag'); };
    const pm = (e) => { if (!down) return; const dx = e.clientX - sx; moved = Math.abs(dx); el.scrollLeft = sl - dx; };
    const pu = () => { down = false; el.classList.remove('drag'); };
    const click = (e) => { if (moved > 6) e.preventDefault(); };
    el.addEventListener('pointerdown', pd); window.addEventListener('pointermove', pm); window.addEventListener('pointerup', pu); el.addEventListener('click', click, true);
    return () => { el.removeEventListener('pointerdown', pd); window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu); el.removeEventListener('click', click, true); };
  }, []);
  const scrollBy = (d) => ref.current.scrollBy({ left: d * Math.min(560, window.innerWidth * 0.8), behavior: 'smooth' });
  return (
    <section className="work" aria-labelledby="work-h">
      <div className="wrap work-head">
        <div>
          <p className="eyebrow"><span className="dot" />Selected work</p>
          <h2 id="work-h" data-reveal>Selected Projects</h2>
        </div>
        <div className="work-ctl"><span>Scroll to explore</span><button aria-label="Previous project" onClick={() => scrollBy(-1)}>←</button><button aria-label="Next project" onClick={() => scrollBy(1)}>→</button></div>
      </div>
      <div className="rail" ref={ref} tabIndex={0} aria-label="Projects, scroll horizontally">
        {PROJECTS.map((p, i) => (
          <Link to="/projects/" className="proj" key={p.title} draggable="false">
            <div className="proj-img"><img src={p.img} alt={`${p.title} by Tayyab Construction Company`} loading="lazy" draggable="false" /></div>
            <div className="proj-meta"><span>{p.cat}</span><h3>{p.title}</h3></div>
          </Link>
        ))}
        <span className="rail-end" />
      </div>
    </section>
  );
}

export default function Home() {
  useReveals('home');
  const m = PAGES['/'];
  return (
    <>
      <Seo {...m} path="/" jsonLd={orgLd} />
      <Hero />

      <section className="intro">
        <div className="wrap intro-grid">
          <div className="intro-copy">
            <p className="eyebrow accent">Tayyab Construction Company</p>
            <h2 data-reveal>We Plan Every Detail Before We Build the First Foundation.</h2>
            <p className="intro-p" data-reveal>Tayyab Construction Company provides professional construction and consultancy services with over 20 years of experience, covering planning, execution, quality control, and project coordination across Pakistan.</p>
          </div>
          <SceneCard />
        </div>
        <Marquee items={TICKER} big />
      </section>

      <section className="stats" aria-label="Company figures">
        <div className="wrap stats-grid">{STATS.map((s) => <Stat key={s.label} {...s} />)}</div>
      </section>

      <section className="build light" aria-labelledby="build-h">
        <div className="wrap">
          <div className="sec-head"><p className="eyebrow"><span className="dot" />What we build</p><h2 id="build-h" data-reveal className="rv">What We Build</h2></div>
          <ul className="build-list">
            {FOUR.map((f) => (
              <li key={f.n} data-reveal>
                <Link to={f.to}>
                  <span className="bn">{f.n}</span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                  <span className="bgo"><Arrow /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PhotoWall />

      <section className="sectors" aria-labelledby="sec-h">
        <div className="wrap">
          <div className="sec-head"><p className="eyebrow"><span className="dot" />Sectors</p><h2 id="sec-h" data-reveal className="rv">Who We Build For</h2></div>
          <div className="sec-grid">
            {SECTORS.map((s, i) => (
              <Link key={s.title} to={s.to} className="sector" data-reveal style={{ '--d': `${i * 90}ms` }}>
                <div className="sector-img"><img src={s.img} alt={`${s.title} construction by Tayyab Construction Company`} loading="lazy" /></div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="statement-sec">
        <div className="wrap"><ScrollStatement as="p" className="big" text="Good buildings are *not* poured in a day. They are planned, measured, checked and *checked* again, by people who stay until the last detail is *closed.*" /></div>
      </section>

      <Rail />

      <section className="process light" aria-labelledby="proc-h">
        <div className="wrap">
          <div className="sec-head"><p className="eyebrow"><span className="dot" />Process</p><h2 id="proc-h" data-reveal className="rv">Four Stages, One Point of Contact</h2></div>
          <ol className="proc-grid">
            {STAGES4.map((s, i) => (
              <li key={s.t} data-reveal style={{ '--d': `${i * 80}ms` }}>
                <span className="pn">{s.n}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="safety" aria-labelledby="saf-h">
        <div className="wrap safety-grid">
          <div className="safety-copy">
            <p className="eyebrow"><span className="dot" />Safety and quality</p>
            <h2 id="saf-h" data-reveal className="rv">Quality Checked Before Every Stage.</h2>
            <p className="lead" data-reveal>Every phase of construction is monitored closely so timelines are met without compromising workmanship. Safety protocols and compliance with industry standards remain a priority throughout the build cycle.</p>
            <ul className="ticks" data-reveal>{QUALITY_POINTS.map((q) => <li key={q}>{q}</li>)}</ul>
          </div>
          <div className="safety-imgs">
            <div className="si big"><img src={IMG('site-foundation.webp')} alt="Reinforcement inspection before foundation concrete" loading="lazy" /></div>
            <div className="si a"><img src={IMG('team.webp')} alt="Supervisors reviewing work on a concrete deck" loading="lazy" /></div>
            <div className="si b"><img src={IMG('inspector.webp')} alt="Technician carrying out an on-site inspection" loading="lazy" /></div>
          </div>
        </div>
      </section>

      <Quotes />

      <section className="faq" aria-labelledby="faq-h">
        <div className="wrap faq-grid">
          <div><p className="eyebrow"><span className="dot" />Common questions</p><h2 id="faq-h" data-reveal className="rv">Common Questions</h2><Link to="/faqs/" className="link-arrow">All FAQs <Arrow /></Link></div>
          <Accordion items={FAQS} />
        </div>
      </section>

      <CTA />
    </>
  );
}
