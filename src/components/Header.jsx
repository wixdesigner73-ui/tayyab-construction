import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { NAV, IMG, categories, childrenOf, CATEGORY_ORDER } from '../data/site';

const CATS = [...categories].sort((a, b) => CATEGORY_ORDER.indexOf(a.path) - CATEGORY_ORDER.indexOf(b.path));

export function Logo({ className = '' }) {
  return (
    <Link to="/" className={`logo ${className}`} aria-label="Tayyab Construction Company home">
      <img src={IMG('logo-transparent.png')} alt="Tayyab Construction Company logo" width="34" height="41" />
      <span className="logo-word">TAYYAB<small>CONSTRUCTION CO.</small></span>
    </Link>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 40);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  useEffect(() => { document.body.classList.toggle('lock', open); }, [open]);
  return (
    <header className={`hdr ${solid ? 'solid' : ''} ${open ? 'open' : ''}`}>
      <div className="hdr-in">
        <Logo />
        <nav className="nav" aria-label="Primary">
          {NAV.map((n) => n.to === '/our-services/' ? (
            <div key={n.to} className="nav-item has-mega">
              <NavLink to={n.to} className={({ isActive }) => (isActive || pathname.startsWith('/our-services/') ? 'active' : '')} aria-haspopup="true">{n.label}<svg width="9" height="6" viewBox="0 0 9 6" aria-hidden="true"><path d="M1 1l3.5 3.5L8 1" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg></NavLink>
              <div className="mega" role="menu" aria-label="Services">
                <div className="mega-in">
                  {CATS.map((c) => (
                    <div key={c.path} className="mega-col">
                      <Link to={c.path} className="mega-h" role="menuitem">{c.name}</Link>
                      {childrenOf(c.path).map((k) => <Link key={k.path} to={k.path} role="menuitem">{k.name}</Link>)}
                    </div>
                  ))}
                </div>
                <Link to="/our-services/" className="mega-all" role="menuitem">View all services →</Link>
              </div>
            </div>
          ) : (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>{n.label}</NavLink>
          ))}
        </nav>
        <Link to="/contact-us/" className="btn btn-accent hdr-cta">Get a Quote</Link>
        <button className="burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /></button>
      </div>
      <div className="mnav" aria-hidden={!open}>
        {[...NAV, { label: 'Get a Quote', to: '/contact-us/' }].map((n, i) => (
          <div key={n.to} className="mnav-item">
            <Link to={n.to} style={{ '--i': i }} tabIndex={open ? 0 : -1}>{n.label}<span>→</span></Link>
            {n.to === '/our-services/' && <div className="mnav-sub">{CATS.map((c) => <Link key={c.path} className="x" to={c.path} tabIndex={open ? 0 : -1}>{c.name}</Link>)}</div>}
          </div>
        ))}
        <div className="mnav-foot"><a href="tel:+923218889004">+92 321 8889004</a><a href="mailto:info@tayyabconstruction.com">info@tayyabconstruction.com</a></div>
      </div>
    </header>
  );
}
