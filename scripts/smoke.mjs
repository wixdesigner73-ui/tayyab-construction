import puppeteer from 'puppeteer-core'; import fs from 'fs';
const services = JSON.parse(fs.readFileSync('src/data/services.json','utf8'));
const routes = ['/','/about-us/','/our-services/','/projects/','/careers/','/contact-us/','/blogs/','/faqs/','/privacy-policy/','/terms-and-conditions/','/license-and-certificates/','/nope/',...services.map(s=>s.path).filter(p=>p!=='/our-services/')];
const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'] });
const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 });
const errs=[]; p.on('pageerror',e=>errs.push('PAGEERR '+e.message)); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text().slice(0,160)); });
p.on('response',r=>{ if(r.status()>=400) errs.push(r.status()+' '+r.url()); });
let bad=0;
for (const r of routes) {
  await p.goto('http://localhost:4173'+r,{waitUntil:'load'}); await new Promise(x=>setTimeout(x,350));
  const o = await p.evaluate(()=>({h1:document.querySelectorAll('h1').length,t:document.title,ov:document.documentElement.scrollWidth-innerWidth,imgs:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).length}));
  if(o.h1!==1||o.ov>0||o.imgs) { bad++; console.log('ISSUE',r,JSON.stringify(o)); }
}
console.log('routes',routes.length,'issues',bad);
// form validation + success
await p.goto('http://localhost:4173/contact-us/',{waitUntil:'load'});
await p.click('.qf button.btn'); await new Promise(x=>setTimeout(x,200));
console.log('form errors shown:', await p.$$eval('.qf em',e=>e.length));
await p.type('.qf input[autocomplete=name]','Test User'); await p.type('.qf input[type=tel]','+92 300 1234567'); await p.type('.qf input[type=email]','test@example.com'); await p.type('.qf textarea','Need a quote for a 10 marla house in Lahore.');
await p.evaluate(()=>{ window.__nav=0; }); 
await p.click('.qf button.btn'); await new Promise(x=>setTimeout(x,600));
console.log('success shown:', !!(await p.$('.qf-ok')));
// FAQ
await p.goto('http://localhost:4173/faqs/',{waitUntil:'load'}); await new Promise(x=>setTimeout(x,300));
const btns = await p.$$('.acc-item button'); await btns[2].click(); await new Promise(x=>setTimeout(x,700));
console.log('faq open idx2:', await p.$$eval('.acc-item',e=>e.map(x=>x.classList.contains('open')?1:0).join('')));
// mobile menu
await p.setViewport({ width: 390, height: 800 }); await p.goto('http://localhost:4173/',{waitUntil:'load'});
await p.click('.burger'); await new Promise(x=>setTimeout(x,700));
console.log('menu open:', await p.$eval('.hdr',e=>e.classList.contains('open')));
await p.click('.mnav a[href="/our-services/"]'); await new Promise(x=>setTimeout(x,700));
console.log('nav->', await p.evaluate(()=>location.pathname), 'menu closed:', await p.$eval('.hdr',e=>!e.classList.contains('open')));
console.log([...new Set(errs)].slice(0,10).join('\n'));
await b.close();
