import { Link } from 'react-router-dom';
import Seo, { orgLd } from '../components/Seo';
import { PageHero, CTA, Arrow, Accordion, Stat, Marquee } from '../components/ui';
import QuoteForm from '../components/QuoteForm';
import { useReveals } from '../components/hooks';
import { SITE, STATS, PROJECTS, FAQS, PRINCIPLES, STAGES4, QUALITY_POINTS, TICKER, GALLERY, IMG, categories } from '../data/site';
import { PAGES, BASE } from '../data/meta.mjs';

const crumbs = (l) => [{ label: 'Home', to: '/' }, { label: l }];

export function About() {
  useReveals('about'); const m = PAGES['/about-us/'];
  return (<>
    <Seo {...m} path="/about-us/" jsonLd={orgLd} />
    <PageHero eyebrow="About us" title="Reliable construction execution for projects across Pakistan." image={IMG('site-tower.webp')} crumbs={crumbs('About')}
      intro="Tayyab Construction Company is a Pakistan-based construction firm delivering structured, reliable building solutions for over 20 years." />
    <section className="about-body"><div className="wrap about-grid">
      <div className="about-copy">
        <p data-reveal>With a strong foundation in engineering discipline and practical field experience, the company has handled a diverse portfolio that includes residential homes, commercial facilities, industrial units, and agricultural infrastructure. Each project is approached with a clear focus on functionality, durability, and long-term performance, so every structure aligns with client expectations and local environmental conditions.</p>
        <p data-reveal>The company places significant emphasis on pre-construction planning, recognising it as a critical factor in project success. Detailed site analysis, precise cost estimation, and strategic material selection are integrated into the early stages to minimise risk and optimise efficiency. Quality materials suited to Pakistan's climate and construction standards support structural integrity and reduced maintenance over time.</p>
        <p data-reveal>Execution on site follows a disciplined and methodical process. Skilled labour, experienced supervisors, and structured workflows allow consistent progress while maintaining strict quality control. Every phase is monitored closely so timelines are met without compromising workmanship, and safety protocols and industry standards remain a constant priority.</p>
        <p data-reveal>Client collaboration is central to the approach. Transparent communication channels, regular updates and milestones aligned with client requirements mean expectations are managed effectively and adjustments can be made proactively.</p>
      </div>
      <figure className="about-fig" data-reveal><img src={IMG('site-foundation.webp')} alt="Tayyab Construction supervisor inspecting foundation reinforcement" loading="lazy" /></figure>
    </div></section>
    <section className="stats"><div className="wrap stats-grid">{STATS.map((s) => <Stat key={s.label} {...s} />)}</div></section>
    <section className="quotes light"><div className="wrap">
      <div className="sec-head"><p className="eyebrow"><span className="dot" />How we work</p><h2 data-reveal className="rv">Principles We Build By</h2></div>
      <div className="q-grid">{PRINCIPLES.map((p, i) => <blockquote key={p.t} data-reveal style={{ '--d': `${i * 90}ms` }}><p>{p.t}</p><footer>{p.d}</footer></blockquote>)}</div>
    </div></section>
    <section className="sd-quality"><div className="wrap sd-q-grid">
      <div><p className="eyebrow"><span className="dot" />Why choose us</p><h2 data-reveal className="rv">Why Choose Tayyab Construction Company</h2>
        <ul className="ticks" data-reveal><li>Experienced construction team</li><li>Planned project execution</li><li>Quality materials and workmanship</li><li>Reliable project delivery</li></ul></div>
      <div className="sd-photos">{GALLERY.slice(2, 5).map((g) => <figure key={g.src} data-reveal><img src={g.src} alt={g.alt} loading="lazy" /></figure>)}</div>
    </div></section>
    <CTA />
  </>);
}

export function Projects() {
  useReveals('projects'); const m = PAGES['/projects/'];
  return (<>
    <Seo {...m} path="/projects/" jsonLd={orgLd} />
    <PageHero eyebrow="Selected work" title="Projects" image={IMG('project-villa.webp')} crumbs={crumbs('Projects')}
      intro="A selection of work from Tayyab Construction Company's portfolio. More projects are being added as they are documented." />
    <section className="proj-page"><div className="wrap">
      {PROJECTS.map((p, i) => (
        <article className={`pp ${i % 2 ? 'flip' : ''}`} key={p.title} data-reveal>
          <div className="pp-img"><img src={p.img} alt={`${p.title} by Tayyab Construction Company`} loading="lazy" /></div>
          <div className="pp-copy"><span className="bn">{String(i + 1).padStart(2, '0')} — {p.cat}</span><h2>{p.title}</h2><p>{p.text}</p></div>
        </article>
      ))}
    </div></section>
    <CTA title="Planning a project of your own?" />
  </>);
}

export function Careers() {
  useReveals('careers'); const m = PAGES['/careers/'];
  return (<>
    <Seo {...m} path="/careers/" />
    <PageHero eyebrow="Careers" title="Build with a team that plans before it pours." image={IMG('team.webp')} crumbs={crumbs('Careers')}
      intro="Tayyab Construction Company works with skilled labour, experienced supervisors and structured workflows. If you work in construction, engineering, architecture or site management, we would like to hear from you." />
    <section className="careers"><div className="wrap career-grid">
      <div>
        <h2 data-reveal className="rv">Send us your CV</h2>
        <p data-reveal>We do not currently list individual openings on the website. Introduce yourself with your experience and the role you are looking for, and the team will keep your details on file.</p>
        <ul className="ticks" data-reveal>{['Site engineers and supervisors', 'Architects and draftspersons', 'Quantity surveying and estimation', 'Skilled trades and site labour'].map((x) => <li key={x}>{x}</li>)}</ul>
        <a className="btn btn-accent" href={`mailto:${SITE.email}?subject=${encodeURIComponent('Career enquiry')}`} data-reveal>Email your CV</a>
      </div>
      <div className="career-box" data-reveal><h3>Contact</h3><a href={SITE.phoneHref}>{SITE.phone}</a><a href={`mailto:${SITE.email}`}>{SITE.email}</a><span>{SITE.locations}</span></div>
    </div></section>
  </>);
}

export function Contact() {
  useReveals('contact'); const m = PAGES['/contact-us/'];
  return (<>
    <Seo {...m} path="/contact-us/" jsonLd={orgLd} />
    <PageHero eyebrow="Get a quote" title="Tell us about your construction requirements." image={IMG('plans.webp')} crumbs={crumbs('Contact')}
      intro="Professional construction, finishing, architectural planning, building material analysis, quality assurance and real estate consultancy services, delivered with precision and accountability." />
    <section className="contact"><div className="wrap contact-grid">
      <div className="contact-info" data-reveal>
        <div><span>Phone</span><a href={SITE.phoneHref}>{SITE.phone}</a></div>
        <div><span>Email</span><a href={`mailto:${SITE.email}`}>{SITE.email}</a></div>
        <div><span>Locations</span><p>{SITE.locations}</p></div>
      </div>
      <div className="contact-form" data-reveal><h2>Request Consultation</h2><QuoteForm /></div>
    </div></section>
  </>);
}

export function Blogs() {
  useReveals('blogs'); const m = PAGES['/blogs/'];
  return (<>
    <Seo {...m} path="/blogs/" />
    <PageHero eyebrow="Journal" title="Blogs" image={IMG('towers.webp')} crumbs={crumbs('Blogs')} intro="Articles and updates from Tayyab Construction Company." />
    <section className="blogs"><div className="wrap">
      <article className="post" data-reveal>
        <time dateTime="2025-12-16">December 16, 2025</time>
        <h2>Best Construction Company in Pakistan</h2>
        <p>Tayyab Construction Company is one of the leading construction companies in Pakistan. A highly skilled team of constructors, architects, and designers carefully plans and executes every stage of the construction process, and the company is recognised as a reliable construction company in Lahore and Islamabad. It has a record of completing industrial, commercial, and residential projects across Pakistan, with well-planned architectural designs, commitment to client requirements, and strict adherence to project timelines.</p>
        <Link to="/contact-us/" className="link-arrow">Talk to the team <Arrow /></Link>
      </article>
      <article className="post guide" data-reveal>
        <img src={IMG('tameer.webp')} alt="Tameer construction guide cover" loading="lazy" />
        <div><p className="eyebrow"><span className="dot" />Your construction guide</p><h2>Tameer — Bunyad Se Takmeel Tak</h2>
          <p>A practical construction guide for homeowners, investors, and beginners. Learn the complete home-building process, avoid expensive mistakes, manage budgets effectively, and make informed construction decisions from foundation to final finishing.</p>
          <a className="link-arrow" href="https://tayyabconstructioncompany.com/product/tameer-a-step-by-step-guide-for-building-your-dream-home/" target="_blank" rel="noopener noreferrer">View the guide <Arrow /></a></div>
      </article>
    </div></section>
  </>);
}

export function Faqs() {
  useReveals('faqs'); const m = PAGES['/faqs/'];
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  return (<>
    <Seo {...m} path="/faqs/" jsonLd={[orgLd, ld]} />
    <PageHero eyebrow="Common questions" title="Frequently Asked Questions" image={IMG('blueprint.webp')} crumbs={crumbs('FAQs')} />
    <section className="faq"><div className="wrap faq-grid"><div><h2 data-reveal className="rv">Common Questions</h2></div><Accordion items={FAQS} /></div></section>
    <CTA />
  </>);
}

function Legal({ path, eyebrow, title, children }) {
  useReveals(path); const m = PAGES[path];
  return (<>
    <Seo {...m} path={path} />
    <PageHero eyebrow={eyebrow} title={title} crumbs={crumbs(title)} />
    <section className="legal"><div className="wrap legal-in">{children}</div></section>
  </>);
}
export const Privacy = () => (
  <Legal path="/privacy-policy/" eyebrow="Legal" title="Privacy Policy">
    <p>Tayyab Construction Company ("we", "us") respects your privacy. This page explains how information submitted through this website is handled.</p>
    <h2>Information we collect</h2><p>When you use the contact or quotation form, you provide your name, phone number, email address, service of interest and project details. We use this only to respond to your enquiry and to discuss your project.</p>
    <h2>How we use it</h2><p>Information is used to reply to enquiries, prepare quotations and plan projects. We do not sell your personal information.</p>
    <h2>Sharing</h2><p>Your details are shared only with team members and service providers who need them to handle your enquiry, or where required by law.</p>
    <h2>Retention and your choices</h2><p>We keep enquiry details for as long as needed to handle your request and related records. You may ask us to correct or delete your information by contacting us.</p>
    <h2>Contact</h2><p>Email <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or call <a href={SITE.phoneHref}>{SITE.phone}</a>.</p>
  </Legal>);
export const Terms = () => (
  <Legal path="/terms-and-conditions/" eyebrow="Legal" title="Terms and Conditions">
    <p>By using this website you agree to these terms. If you do not agree, please do not use the site.</p>
    <h2>Use of the website</h2><p>The content on this website is provided for general information about the services of Tayyab Construction Company. It is not a binding offer, quotation or contract.</p>
    <h2>Quotations and projects</h2><p>Project scope, pricing, timelines and responsibilities are agreed in writing between the client and Tayyab Construction Company before work begins.</p>
    <h2>Intellectual property</h2><p>Text, images, drawings and logos on this site belong to Tayyab Construction Company or its licensors and may not be reproduced without permission.</p>
    <h2>Limitation</h2><p>We take care to keep information accurate but do not guarantee that the site is free of errors or interruptions.</p>
    <h2>Contact</h2><p>Questions about these terms: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
  </Legal>);
export const Licenses = () => (
  <Legal path="/license-and-certificates/" eyebrow="Company" title="License and Certificates">
    <p>Licence and certificate documents are available on request. Please contact the team at <a href={`mailto:${SITE.email}`}>{SITE.email}</a> or <a href={SITE.phoneHref}>{SITE.phone}</a>.</p>
  </Legal>);
