# Tayyab Construction Company website

Vite + React + Three.js + GSAP. Open this folder in VS Code.

```
npm install
npm run dev        # http://localhost:5173
npm run build      # sitemap.xml, robots.txt, production build, per-route HTML in dist/
npm run preview    # serve dist/
```

- `src/hero/buildScene.js` – scroll-driven 3D construction (ground broken → structure → envelope → handover)
- `src/data/site.js` – nav, stats, projects, FAQs, service images
- `src/data/services.json` – all 35 service pages, crawled from tayyabconstructioncompany.com
- `src/pages/` – Home, Services (index + one data-driven template), About, Projects, Careers, Contact, Blogs, FAQs, legal
- Contact form: opens the visitor's email app by default. Set `VITE_FORM_ENDPOINT` (e.g. a Formspree URL) in `.env` to POST instead.
- `npm run build` writes `dist/<route>/index.html` for every URL. Host `dist/` on any static host (Netlify, Vercel, Cloudflare Pages, cPanel) with a fallback to `index.html`/`404.html`.
