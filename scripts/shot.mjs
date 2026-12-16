import puppeteer from 'puppeteer-core';
const [,, url='/', out='shot', w='1440', h='900', ...scrolls] = process.argv;
const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'] });
const p = await b.newPage();
await p.setViewport({ width: +w, height: +h });
const errs = []; p.on('console', m => { if (['error','warning'].includes(m.type())) errs.push(m.type()+': '+m.text().slice(0,200)); }); p.on('pageerror', e => errs.push('PAGEERR '+e.message));
await p.goto('http://localhost:4173'+url, { waitUntil: 'networkidle0' });
await new Promise(r=>setTimeout(r,1500));
let i=0;
for (const s of (scrolls.length?scrolls:['0'])) {
  { const cur = await p.evaluate(()=>scrollY); const tgt=+s; const n=Math.max(1,Math.ceil(Math.abs(tgt-cur)/500)); for(let k=1;k<=n;k++){ await p.evaluate(y=>window.scrollTo(0,y), cur+(tgt-cur)*k/n); await new Promise(r=>setTimeout(r,70)); } }
  await new Promise(r=>setTimeout(r,+(process.env.WAIT||2600)));
  await p.screenshot({ path: `../_src/${out}-${i++}.png` });
}
const ov = await p.evaluate(()=>document.documentElement.scrollWidth - innerWidth);
console.log('overflowX', ov, 'height', await p.evaluate(()=>document.documentElement.scrollHeight));
console.log(errs.slice(0,8).join('\n'));
await b.close();
