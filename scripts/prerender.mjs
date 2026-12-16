// Writes a static HTML entry per route with correct <title>, description, canonical and OG tags,
// so crawlers and link previews see real metadata before JS runs. Also emits 404.html for static hosts.
import fs from 'fs';
import path from 'path';
import { PAGES, BASE, BRAND } from '../src/data/meta.mjs';
const services = JSON.parse(fs.readFileSync('src/data/services.json', 'utf8'));
const tpl = fs.readFileSync('dist/index.html', 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const routes = { ...PAGES };
for (const s of services) if (s.path !== '/our-services/') routes[s.path] = { title: `${s.seoTitle.replace(/\s*[|–-]\s*Tayyab Construction Company.*$/i, '')} | ${BRAND}`, desc: s.desc };
let n = 0;
for (const [p, m] of Object.entries(routes)) {
  let h = tpl.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(m.title)}</title>`).replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(m.desc)}" />`);
  h = h.replace('</head>', `<link rel="canonical" href="${BASE}${p}" />\n<meta property="og:title" content="${esc(m.title)}" />\n<meta property="og:description" content="${esc(m.desc)}" />\n<meta property="og:type" content="website" />\n<meta property="og:url" content="${BASE}${p}" />\n<meta property="og:image" content="${BASE}/img/project-villa.webp" />\n</head>`);
  if (p !== '/') { const dir = path.join('dist', p); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), h); } else fs.writeFileSync('dist/index.html', h);
  n++;
}
fs.copyFileSync('dist/index.html', 'dist/404.html');
console.log('prerendered', n, 'routes');
