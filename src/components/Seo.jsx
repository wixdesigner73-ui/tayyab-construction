import { useEffect } from 'react';
import { BASE, BRAND } from '../data/meta.mjs';

function setMeta(sel, attr, key, val) {
  let el = document.head.querySelector(sel);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', val);
}

export default function Seo({ title, desc, path, image = '/img/project-villa.webp', jsonLd }) {
  useEffect(() => {
    document.title = title;
    setMeta('meta[name="description"]', 'name', 'description', desc);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    setMeta('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', BRAND);
    setMeta('meta[property="og:image"]', 'property', 'og:image', BASE + image.replace(import.meta.env.BASE_URL, '/'));
    setMeta('meta[property="og:url"]', 'property', 'og:url', BASE + path);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.appendChild(link); }
    link.href = BASE + path;
    document.head.querySelectorAll('script[data-seo]').forEach((n) => n.remove());
    (jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : []).forEach((j) => {
      const s = document.createElement('script'); s.type = 'application/ld+json'; s.dataset.seo = '1'; s.text = JSON.stringify(j); document.head.appendChild(s);
    });
  }, [title, desc, path, image, jsonLd]);
  return null;
}

export const orgLd = {
  '@context': 'https://schema.org',
  '@type': ['GeneralContractor', 'LocalBusiness'],
  name: BRAND,
  url: BASE,
  logo: BASE + '/img/logo.jpg',
  image: BASE + '/img/project-villa.webp',
  telephone: '+92 321 8889004',
  email: 'info@tayyabconstruction.com',
  areaServed: 'Pakistan',
  address: [
    { '@type': 'PostalAddress', addressLocality: 'Lahore', addressCountry: 'PK' },
    { '@type': 'PostalAddress', addressLocality: 'Islamabad', addressCountry: 'PK' },
  ],
};
