import { Link } from 'react-router-dom';
import { Logo } from './Header';
import { NAV, SITE, CATEGORY_ORDER, serviceByPath } from '../data/site';

export default function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap ftr-grid">
        <div className="ftr-brand">
          <Logo />
          <p>Professional construction, finishing, architectural planning, building material analysis and real estate consultancy, delivered with precision and accountability across Pakistan.</p>
        </div>
        <div>
          <h4>Navigate</h4>
          <ul>
            {NAV.map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
            <li><Link to="/blogs/">Blogs</Link></li>
            <li><Link to="/faqs/">FAQs</Link></li>
            <li><Link to="/contact-us/">Get a Quote</Link></li>
          </ul>
        </div>
        <div>
          <h4>Services</h4>
          <ul>
            {CATEGORY_ORDER.map((p) => { const s = serviceByPath(p); return s ? <li key={p}><Link to={p}>{s.name}</Link></li> : null; })}
          </ul>
        </div>
        <div>
          <h4>Contact</h4>
          <ul>
            <li><a href={SITE.phoneHref}>{SITE.phone}</a></li>
            <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li>{SITE.locations}</li>
          </ul>
        </div>
      </div>
      <div className="ftr-word" aria-hidden="true">TAYYAB</div>
      <div className="wrap ftr-bot">
        <span>© {SITE.year} Tayyab Construction Company. All rights reserved.</span>
        <span className="ftr-legal"><Link to="/privacy-policy/">Privacy Policy</Link><Link to="/terms-and-conditions/">Terms and Conditions</Link><Link to="/license-and-certificates/">License and Certificates</Link></span>
      </div>
    </footer>
  );
}
