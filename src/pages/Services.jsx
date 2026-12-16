import { Link, useLocation } from 'react-router-dom';
import Seo, { orgLd } from '../components/Seo';
import { PageHero, CTA, Arrow, Marquee } from '../components/ui';
import { useReveals } from '../components/hooks';
import { SERVICES, serviceByPath, childrenOf, CATEGORY_ORDER, STAGES4, QUALITY_POINTS, GALLERY, IMG } from '../data/site';
import { PAGES, BASE, BRAND } from '../data/meta.mjs';
import NotFound from './NotFound';

export function ServicesIndex() {
  useReveals('svc');
  const m = PAGES['/our-services/'];
  return (
    <>
      <Seo {...m} path="/our-services/" jsonLd={orgLd} />
      <PageHero eyebrow="Our services" title="Comprehensive Construction Services" image={IMG('crane.webp')}
        intro="We provide end-to-end construction and consultancy services across Pakistan: residential, commercial, industrial and factory, agricultural and livestock, warehouse and storage, technical and finishing works, and real estate consultancy."
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Services' }]} />
      <section className="svc-index">
        <div className="wrap">
          {CATEGORY_ORDER.map((p, ci) => {
            const c = serviceByPath(p); if (!c) return null;
            const kids = childrenOf(p);
            return (
              <article className="svc-cat" key={p} data-reveal>
                <div className="svc-cat-main">
                  <span className="bn">{String(ci + 1).padStart(2, '0')}</span>
                  <h2><Link to={p}>{c.name}</Link></h2>
                  <p>{c.desc}</p>
                  <Link to={p} className="link-arrow">Explore {c.name} <Arrow /></Link>
                </div>
                <ul className="svc-cat-kids">
                  {kids.map((k) => <li key={k.path}><Link to={k.path}><img src={k.image} alt="" loading="lazy" /><span>{k.name}</span><Arrow /></Link></li>)}
                </ul>
              </article>
            );
          })}
        </div>
      </section>
      <CTA title="Discuss Your Construction Requirements" text="Contact us today to review your project requirements." />
    </>
  );
}

const isHeading = (l) => l.length < 85 && !/[.:]$/.test(l);
function parse(lines) {
  const blocks = []; let cur = null;
  lines.forEach((l) => {
    if (isHeading(l)) { cur = { h: l, ps: [] }; blocks.push(cur); }
    else { if (!cur) { cur = { h: '', ps: [] }; blocks.push(cur); } cur.ps.push(l); }
  });
  return blocks;
}

export default function ServiceDetail() {
  const { pathname } = useLocation();
  const s = serviceByPath(pathname.endsWith('/') ? pathname : pathname + '/');
  useReveals(pathname);
  if (!s) return <NotFound />;

  const kids = childrenOf(s.path);
  const parent = s.parent && s.parent !== '/our-services/' ? serviceByPath(s.parent) : null;
  const top = s.parent === '/our-services/' ? s : parent;
  const kidNames = kids.map((k) => k.name.toLowerCase());
  let blocks = parse(s.body).filter((b) => !/^contact the /i.test(b.h) || b.ps.length);
  blocks = blocks.filter((b) => !kidNames.includes(b.h.toLowerCase()) && !(b.h === s.name && !b.ps.length));
  const scope = blocks.filter((b) => b.h && b.ps.length === 1 && b.ps[0].length < 170 && b.h.length < 60);
  const editorial = blocks.filter((b) => !scope.includes(b) && (b.ps.length || b.h));
  const related = (kids.length ? kids : SERVICES.filter((x) => x.parent === s.parent && x.path !== s.path)).slice(0, 6);
  const siblings = related.length ? related : SERVICES.filter((x) => x.parent === '/our-services/' && x.path !== s.path).slice(0, 4);
  const photos = GALLERY.filter((g) => g.src !== s.image).slice(0, 3);
  const jsonLd = [orgLd, {
    '@context': 'https://schema.org', '@type': 'Service', name: s.name, serviceType: s.name, description: s.desc,
    provider: { '@type': 'GeneralContractor', name: BRAND, url: BASE }, areaServed: { '@type': 'Country', name: 'Pakistan' }, url: BASE + s.path,
  }, {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: BASE + '/' }, { '@type': 'ListItem', position: 2, name: 'Services', item: BASE + '/our-services/' }, ...(parent ? [{ '@type': 'ListItem', position: 3, name: parent.name, item: BASE + parent.path }] : []), { '@type': 'ListItem', position: parent ? 4 : 3, name: s.name, item: BASE + s.path }],
  }];
  const title = `${s.seoTitle.replace(/\s*[|–-]\s*Tayyab Construction Company.*$/i, '')} | ${BRAND}`;
  const crumbs = [{ label: 'Home', to: '/' }, { label: 'Services', to: '/our-services/' }, ...(parent ? [{ label: parent.name, to: parent.path }] : []), { label: s.name }];

  return (
    <>
      <Seo title={title} desc={s.desc} path={s.path} image={s.image} jsonLd={jsonLd} />
      <PageHero eyebrow={top ? top.name : 'Service'} title={s.h1 === s.name || s.h1.length > 90 ? s.name : s.h1} intro={s.intro} image={s.image} crumbs={crumbs}>
        <div className="phero-actions"><Link className="btn btn-accent" to="/contact-us/">Get a Quote</Link><a className="btn btn-ghost" href="tel:+923218889004">+92 321 8889004</a></div>
      </PageHero>

      <section className="sd-main">
        <div className="wrap sd-grid">
          <div className="sd-article">
            <div className="sd-figure" data-reveal><img src={s.image} alt={`${s.name} by Tayyab Construction Company`} loading="lazy" /></div>
            {editorial.map((b, i) => (
              <div className="sd-block" key={i} data-reveal>
                {b.h && <h2>{b.h}</h2>}
                {b.ps.map((p, k) => <p key={k}>{p}</p>)}
              </div>
            ))}
            {!editorial.length && !scope.length && <div className="sd-block"><p>{s.desc}</p></div>}
          </div>
          <aside className="sd-aside" data-reveal>
            <h3>Discuss your project</h3>
            <p>Share drawings, a site location or a rough brief. The team will respond with next steps.</p>
            <Link className="btn btn-accent" to="/contact-us/">Request a Quote</Link>
            <a className="aside-line" href="tel:+923218889004">+92 321 8889004</a>
            <a className="aside-line" href="mailto:info@tayyabconstruction.com">info@tayyabconstruction.com</a>
            <span className="aside-line mute">Lahore, Islamabad, Pakistan</span>
          </aside>
        </div>
      </section>

      {scope.length > 0 && (
        <section className="sd-scope light">
          <div className="wrap">
            <div className="sec-head"><p className="eyebrow"><span className="dot" />Scope of work</p><h2 data-reveal className="rv">What this service covers</h2></div>
            <ul className="scope-grid">
              {scope.map((b, i) => <li key={b.h} data-reveal style={{ '--d': `${(i % 4) * 70}ms` }}><span className="bn">{String(i + 1).padStart(2, '0')}</span><h3>{b.h}</h3><p>{b.ps[0]}</p></li>)}
            </ul>
          </div>
        </section>
      )}

      <section className="sd-process">
        <div className="wrap">
          <div className="sec-head"><p className="eyebrow"><span className="dot" />Planning and execution</p><h2 data-reveal className="rv">Four stages, one point of contact</h2></div>
          <ol className="proc-grid dark">
            {STAGES4.map((st, i) => <li key={st.t} data-reveal style={{ '--d': `${i * 80}ms` }}><span className="pn">{st.n}</span><h3>{st.t}</h3><p>{st.d}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="sd-quality">
        <div className="wrap sd-q-grid">
          <div>
            <p className="eyebrow"><span className="dot" />Quality and technical standards</p>
            <h2 data-reveal className="rv">Quality checked before every stage.</h2>
            <ul className="ticks" data-reveal>{QUALITY_POINTS.map((q) => <li key={q}>{q}</li>)}</ul>
          </div>
          <div className="sd-photos">{photos.map((g) => <figure key={g.src} data-reveal><img src={g.src} alt={g.alt} loading="lazy" /></figure>)}</div>
        </div>
      </section>

      <section className="sd-related light">
        <div className="wrap">
          <div className="sec-head"><p className="eyebrow"><span className="dot" />Related services</p><h2 data-reveal className="rv">{kids.length ? `${s.name.replace(/ Services$/, '')} services` : 'Related services'}</h2></div>
          <ul className="rel-grid">
            {siblings.map((k) => <li key={k.path} data-reveal><Link to={k.path}><div className="rel-img"><img src={k.image} alt="" loading="lazy" /></div><h3>{k.name}</h3><Arrow /></Link></li>)}
          </ul>
        </div>
      </section>
      <CTA title={`Plan Your ${s.name.replace(/ (Construction )?Services?$/i, '')} Project With Confidence`} text="Tayyab Construction Company is ready to take on new construction projects across Pakistan. Contact the team to discuss requirements, planning considerations, and execution expectations." />
    </>
  );
}
