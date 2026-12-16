import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { NAV, IMG } from '../data/site';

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
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>{n.label}</NavLink>
          ))}
        </nav>
        <Link to="/contact-us/" className="btn btn-accent hdr-cta">Get a Quote</Link>
        <button className="burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /></button>
      </div>
      <div className="mnav" aria-hidden={!open}>
        {[...NAV, { label: 'Get a Quote', to: '/contact-us/' }].map((n, i) => (
          <Link key={n.to} to={n.to} style={{ '--i': i }} tabIndex={open ? 0 : -1}>{n.label}<span>→</span></Link>
        ))}
        <div className="mnav-foot"><a href="tel:+923218889004">+92 321 8889004</a><a href="mailto:info@tayyabconstruction.com">info@tayyabconstruction.com</a></div>
      </div>
    </header>
  );
}
