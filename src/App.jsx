import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import { ScrollTrigger } from './components/hooks';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import ServiceDetail, { ServicesIndex } from './pages/Services';
import { About, Projects, Careers, Contact, Blogs, Faqs, Privacy, Terms, Licenses } from './pages/Pages';
import { SERVICES } from './data/site';

function Scroller() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
    const t = setTimeout(() => ScrollTrigger.refresh(), 250);
    return () => clearTimeout(t);
  }, [pathname]);
  // layout shifts (webfont, lazy images, route content) move pinned sections: re-measure
  useEffect(() => {
    let timer;
    const refresh = () => { clearTimeout(timer); timer = setTimeout(() => ScrollTrigger.refresh(), 150); };
    const ro = new ResizeObserver(refresh);
    ro.observe(document.getElementById('main'));
    document.fonts && document.fonts.ready.then(refresh);
    window.addEventListener('load', refresh);
    return () => { ro.disconnect(); clearTimeout(timer); window.removeEventListener('load', refresh); };
  }, []);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <Scroller />
      <main id="main" key={pathname} className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about-us/" element={<About />} />
          <Route path="/our-services/" element={<ServicesIndex />} />
          {SERVICES.filter((s) => s.path !== '/our-services/').map((s) => <Route key={s.path} path={s.path} element={<ServiceDetail />} />)}
          <Route path="/projects/" element={<Projects />} />
          <Route path="/careers/" element={<Careers />} />
          <Route path="/contact-us/" element={<Contact />} />
          <Route path="/blogs/" element={<Blogs />} />
          <Route path="/faqs/" element={<Faqs />} />
          <Route path="/privacy-policy/" element={<Privacy />} />
          <Route path="/terms-and-conditions/" element={<Terms />} />
          <Route path="/license-and-certificates/" element={<Licenses />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
