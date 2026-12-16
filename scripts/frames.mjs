import puppeteer from 'puppeteer-core'; import fs from 'fs'; import path from 'path';
const file = path.resolve('video/Screen Recording 2026-12-16 192804.mp4');
const b = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', args: ['--no-sandbox','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage();
await p.goto('file:///' + file.replace(/\\/g,'/'));
await p.waitForSelector('video');
const meta = await p.evaluate(async()=>{const v=document.querySelector('video');v.pause();await new Promise(r=>{if(v.readyState>=1)r();else v.onloadedmetadata=r});return {d:v.duration,w:v.videoWidth,h:v.videoHeight}});
console.log(JSON.stringify(meta));
const n = +(process.argv[2]||24); const W=+(process.argv[3]||1100);
for (let i=0;i<n;i++){
  const t = meta.d*(i+0.5)/n;
  const data = await p.evaluate(async(t,W)=>{const v=document.querySelector('video');v.currentTime=t;await new Promise(r=>v.onseeked=r);await new Promise(r=>setTimeout(r,150));
    const c=document.createElement('canvas');c.width=W;c.height=Math.round(W*v.videoHeight/v.videoWidth);c.getContext('2d').drawImage(v,0,0,c.width,c.height);return c.toDataURL('image/jpeg',0.8).split(',')[1]},t,W);
  fs.writeFileSync(`../_frames/f${String(i).padStart(2,'0')}_${t.toFixed(1)}s.jpg`,Buffer.from(data,'base64'));
}
await b.close();
