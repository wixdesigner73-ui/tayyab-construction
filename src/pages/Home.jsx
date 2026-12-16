import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Seo, { orgLd } from '../components/Seo';
import Hero from '../components/Hero';
import { Marquee, Stat, ScrollStatement, Accordion, CTA, Arrow, gsap, ScrollTrigger, reducedMotion } from '../components/ui';
import { useReveals } from '../components/hooks';
import { FOUR, TICKER, STATS, GALLERY, SECTORS, PROJECTS, STAGES4, FAQS, QUALITY_POINTS, PRINCIPLES, IMG } from '../data/site';
import { PAGES } from '../data/meta.mjs';

function PhotoWall() {
  const sec = useRef(null), track = useRef(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const dist = () => track.current.scrollWidth - window.innerWidth + 80;
      const tw = gsap.to(track.current, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec.current, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true } });
      gsap.utils.toArray('.pw-card img').forEach((im) => gsap.fromTo(im, { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: im.parentElement, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }));
    });
    return () => mm.revert();
  }, []);
  return (
    <section className="pw" ref={sec} aria-labelledby="pw-h">
      <div className="pw-head wrap">
        <p className="eyebrow"><span className="dot" />On site now</p>
        <h2 id="pw-h">On Site, Every Day</h2>
        <p className="lead">Early starts, clear plans and disciplined crews, on projects you can point at for years.</p>
      </div>
      <div className="pw-track" ref={track}>
        {GALLERY.map((g, i) => (
          <figure className={`pw-card c${i % 3}`} key={g.src}>
            <div className="pw-img"><img src={g.src} alt={g.alt} /></div>
            <figcaption><span>{String(i + 1).padStart(2, '0')}</span>{g.cap}</figcaption>
          </figure>
        ))}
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
          <h2 id="work-h" data-reveal className="rv">Selected Projects</h2>
        </div>
        <div className="work-ctl"><span>Scroll to explore</span><button aria-label="Previous project" onClick={() => scrollBy(-1)}>←</button><button aria-label="Next project" onClick={() => scrollBy(1)}>→</button></div>
      </div>
      <div className="rail" ref={ref} tabIndex={0} aria-label="Projects, scroll horizontally">
        {PROJECTS.map((p, i) => (
          <Link to="/projects/" className="proj" key={p.title} draggable="false">
            <div className="proj-img"><img src={p.img} alt={`${p.title} by Tayyab Construction Company`} loading="lazy" draggable="false" /></div>
            <div className="proj-meta"><span>{p.cat}</span><span>{String(i + 1).padStart(2, '0')}</span></div>
            <h3>{p.title}</h3>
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
        <div className="wrap">
          <p className="eyebrow"><span className="dot" />Tayyab Construction Company</p>
          <ScrollStatement text="We Plan Every Detail Before We Build the First Foundation." />
          <p className="intro-p" data-reveal>Tayyab Construction Company provides professional construction and consultancy services with over 20 years of experience, covering planning, execution, quality control, and project coordination across Pakistan.</p>
        </div>
        <Marquee items={TICKER} />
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
        <div className="wrap"><ScrollStatement as="p" className="big" text="Good buildings are not poured in a day. They are planned, measured, checked and checked again, by people who stay until the last detail is closed." /></div>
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

      <section className="quotes light" aria-labelledby="q-h">
        <div className="wrap">
          <div className="sec-head"><p className="eyebrow"><span className="dot" />How we work</p><h2 id="q-h" data-reveal className="rv">Principles We Build By</h2></div>
          <div className="q-grid">
            {PRINCIPLES.map((p, i) => (
              <blockquote key={p.t} data-reveal style={{ '--d': `${i * 90}ms` }}>
                <p>{p.t}</p>
                <footer>{p.d}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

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
