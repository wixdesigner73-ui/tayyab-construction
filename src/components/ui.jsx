import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCountUp, useInView, gsap, ScrollTrigger, reducedMotion } from './hooks';

export function Marquee({ items, className = '', big = false }) {
  const row = [...items, ...items];
  return (
    <div className={`marquee ${big ? 'big' : ''} ${className}`} aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((k) => (
          <ul key={k}>{row.map((t, i) => <li key={i} className={i % 2 ? 'ol' : ''}>{t}<i /></li>)}</ul>
        ))}
      </div>
    </div>
  );
}

export function Stat({ n, suffix, label }) {
  const [ref, seen] = useInView();
  const v = useCountUp(n, seen);
  return (
    <div className="stat" ref={ref}>
      <div className="stat-n">{v}<sup>{suffix}</sup></div>
      <div className="stat-l">{label}</div>
    </div>
  );
}

// words fade from dim to bright with scroll
export function ScrollStatement({ text, as: Tag = 'h2', className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const words = ref.current.querySelectorAll('.w');
    if (reducedMotion()) { words.forEach((w) => (w.style.opacity = 1)); return; }
    const tl = gsap.fromTo(words, { opacity: 0.16 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: ref.current, start: 'top 82%', end: 'bottom 45%', scrub: true },
    });
    return () => { tl.scrollTrigger && tl.scrollTrigger.kill(); tl.kill(); };
  }, [text]);
  return (
    <Tag ref={ref} className={`statement ${className}`}>
      {text.split(' ').map((w, i) => { const hl = /^\*.*\*[.,]?$/.test(w); const t = w.replace(/\*/g, ''); return <span className={`w ${hl ? 'hl' : ''}`} key={i}>{t} </span>; })}
    </Tag>
  );
}

export function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="acc">
      {items.map((it, i) => (
        <div className={`acc-item ${open === i ? 'open' : ''}`} key={it.q}>
          <h3>
            <button aria-expanded={open === i} aria-controls={`acc-${i}`} id={`acc-b-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{it.q}</span><i aria-hidden="true" />
            </button>
          </h3>
          <div className="acc-panel" id={`acc-${i}`} role="region" aria-labelledby={`acc-b-${i}`}>
            <div><p>{it.a}</p></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Arrow() {
  return <svg className="arr" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M3 9h12M10 4l5 5-5 5" stroke="currentColor" strokeWidth="1.5" /></svg>;
}

export function PageHero({ eyebrow, title, intro, image, children, crumbs = [] }) {
  return (
    <section className="phero">
      {image && <img className="phero-img" src={image} alt="" loading="eager" fetchpriority="high" />}
      <div className="phero-shade" />
      <div className="wrap phero-in">
        {crumbs.length > 0 && (
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) => <span key={i}>{c.to ? <Link to={c.to}>{c.label}</Link> : c.label}</span>)}
          </nav>
        )}
        {eyebrow && <p className="eyebrow"><span className="dot" />{eyebrow}</p>}
        <h1 data-reveal className={`rv ${title.length > 44 ? "long" : ""}`}>{title}</h1>
        {intro && <p className="lead" data-reveal>{intro}</p>}
        {children}
      </div>
    </section>
  );
}

export function CTA({ title = 'Have a Site or a Set of Drawings?', text = 'Tell us about your construction requirements and let Tayyab Construction Company help you plan your next project.', label = 'Get a Quote' }) {
  return (
    <section className="cta">
      <div className="wrap">
        <h2 data-reveal className="rv">{title}</h2>
        <p data-reveal>{text}</p>
        <Link className="btn btn-dark btn-lg" to="/contact-us/" data-reveal>{label}</Link>
      </div>
    </section>
  );
}

export { gsap, ScrollTrigger, reducedMotion };
