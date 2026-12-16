import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ACCENT_INT } from '../theme';

/**
 * Night-time construction site, driven by scroll progress (0..1).
 *   0.00-0.22 Ground broken: excavation, dirt mounds, footings + first slab
 *   0.12-0.72 Structure: columns + slabs rise floor by floor (10 levels)
 *   0.30-0.78 Envelope: curtain wall closes the building, panel by panel
 *   0.76-1.00 Handover: cladding fins + warm lighting, crane removed, landscape grows in
 * Workers, excavator, vehicles, crane load and lamps are live, time-based animation.
 */
export const LEVELS = 10;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const seg = (p, a, b) => clamp((p - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
let _s = 1337; // deterministic randomness: the site is identical on every load
const rnd = () => ((_s = (_s * 16807) % 2147483647) / 2147483647);
const rr = (a, b) => a + rnd() * (b - a);

const FH = 2.0, SW = 12.6, SD = 9.4; // storey height, slab width/depth
const MAST_TOP = LEVELS * FH + 10;

export function createBuildScene(canvas, { lowPower = false, auto = false } = {}) {
  _s = 1337;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;
  renderer.shadowMap.enabled = !lowPower;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x2c2420, 70, 340);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 900);

  let composer = null, bloom = null;
  if (!lowPower) {
    const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.32, 0.6, 0.9);
    composer.addPass(bloom); composer.addPass(new OutputPass());
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.16;

  // ---------- sky ----------
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(600, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(0x12141d) }, mid: { value: new THREE.Color(0x2b2a38) }, hor: { value: new THREE.Color(0x85624a) } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
      fragmentShader: 'varying vec3 vP; uniform vec3 top; uniform vec3 mid; uniform vec3 hor; void main(){ float h = clamp(vP.y,0.0,1.0); vec3 c = mix(hor, mid, smoothstep(0.0,0.2,h)); c = mix(c, top, smoothstep(0.16,0.8,h)); gl_FragColor = vec4(c,1.0);} ',
    }),
  );
  scene.add(sky);

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight(0x5a6a9a, 0x3a2e24, 0.5));
  const moon = new THREE.DirectionalLight(0x8fa8ff, 0.75);
  moon.position.set(-40, 60, 35);
  moon.castShadow = !lowPower;
  moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -58, right: 58, top: 58, bottom: -58, near: 5, far: 170 });
  moon.shadow.bias = -0.0005; moon.shadow.normalBias = 0.05;
  scene.add(moon);
  const warmLights = [[-26, 10, 22], [26, 10, 22], [-26, 10, -22], [26, 10, -22]].slice(0, lowPower ? 2 : 4).map(([x, y, z]) => {
    const l = new THREE.PointLight(0xffc98a, 380, 60, 1.6); l.position.set(x, y, z); scene.add(l); return l;
  });

  // ---------- helpers ----------
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.02, flatShaded: true, ...o });
  const box = (w, h, d, mat, cast = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.castShadow = cast && !lowPower; m.receiveShadow = !lowPower; return m; };
  const cyl = (rt, rb, h, mat, sg = 8) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, sg), mat); m.castShadow = !lowPower; m.receiveShadow = !lowPower; return m; };
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const mkGlow = (color, size, op = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op, fog: false })); s.scale.set(size, size, 1); return s; };
  const glow = (color, size, x, y, z, op = 1) => { const s = mkGlow(color, size, op); s.position.set(x, y, z); scene.add(s); return s; };

  const grain = (rep, base = 190, spread = 55, blots = 60, size = 256) => {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
    g.fillStyle = 'rgb(' + base + ',' + base + ',' + base + ')'; g.fillRect(0, 0, size, size);
    for (let i = 0; i < blots; i++) { const v = base + (rnd() - 0.5) * spread * 1.6; g.fillStyle = 'rgba(' + (v | 0) + ',' + (v | 0) + ',' + (v | 0) + ',.35)'; g.beginPath(); g.arc(rnd() * size, rnd() * size, rr(6, 40), 0, 7); g.fill(); }
    const im = g.getImageData(0, 0, size, size); for (let i = 0; i < im.data.length; i += 4) { const n = (rnd() - 0.5) * spread; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; } g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const gSand = grain([14, 10], 195, 70, 90), gRoad = grain([20, 60], 175, 40, 40), gGrass = grain([40, 30], 185, 60, 70), gConc = grain([1, 1], 200, 34, 25);
  const poolTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,200,130,.28)'); gr.addColorStop(1, 'rgba(255,200,130,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

  const ACC = ACCENT_INT;
  const mAcc = M(ACC, { roughness: 0.55 });
  const mWhite = M(0xb9b4a8);
  const mConc = M(0xb7b4ac, { roughness: 0.95, map: gConc, bumpMap: gConc, bumpScale: 1 });
  const mConcDk = M(0x8d8b86);
  const mSteel = M(0x2b2e34, { metalness: 0.7, roughness: 0.4 });
  const mDark = M(0x16181d, { roughness: 0.6 });
  const mTimber = M(0x8a5a34, { roughness: 1 });
  const mDirt = M(0x5e3820, { roughness: 1 });
  const dm = new THREE.Matrix4(), dq = new THREE.Quaternion(), ds = new THREE.Vector3(1, 1, 1), dp = new THREE.Vector3();
  const Y = new THREE.Vector3(0, 1, 0);

  // ---------- ground ----------
  const far = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ color: 0x2a3322, roughness: 1, map: gGrass, bumpMap: gGrass, bumpScale: 1.5 }));
  far.rotation.x = -Math.PI / 2; far.position.y = -0.05; far.receiveShadow = !lowPower; scene.add(far);
  const SX = 30, SZ = 22; // site half extents
  const verge = new THREE.Mesh(new THREE.PlaneGeometry(SX * 2 + 7, SZ * 2 + 7), new THREE.MeshStandardMaterial({ color: 0x30502a, roughness: 1, map: gGrass, bumpMap: gGrass, bumpScale: 1.5 }));
  verge.rotation.x = -Math.PI / 2; verge.position.y = 0.01; verge.receiveShadow = !lowPower; scene.add(verge);
  const sandMat = new THREE.MeshStandardMaterial({ color: 0x8e7452, roughness: 1, map: gSand, bumpMap: gSand, bumpScale: 3 });
  const sandA = new THREE.Color(0x8e7452), sandB = new THREE.Color(0x3d3326), tmpC = new THREE.Color();
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(SX * 2, SZ * 2), sandMat);
  sand.rotation.x = -Math.PI / 2; sand.position.y = 0.03; sand.receiveShadow = !lowPower; scene.add(sand);
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x2a5224, roughness: 1, transparent: true, opacity: 0 });
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(SX * 2 + 4, SZ * 2 + 4), lawnMat);
  lawn.rotation.x = -Math.PI / 2; lawn.position.y = 0.05; lawn.receiveShadow = !lowPower; scene.add(lawn);

  // roads: ring + four long roads to the horizon
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x2b2d33, roughness: 0.75, map: gRoad, bumpMap: gRoad, bumpScale: 1.2 });
  const RW = 8, RO = SX + 3.5 + RW / 2, RZ = SZ + 3.5 + RW / 2;
  const roadStrip = (w, d, x, z) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), roadMat); r.rotation.x = -Math.PI / 2; r.position.set(x, 0.02, z); r.receiveShadow = !lowPower; scene.add(r); };
  roadStrip(RW, RZ * 2 + RW, -RO, 0); roadStrip(RW, RZ * 2 + RW, RO, 0); roadStrip(RO * 2 + RW, RW, 0, -RZ); roadStrip(RO * 2 + RW, RW, 0, RZ);
  roadStrip(RW, 900, -RO, 0); roadStrip(RW, 900, RO, 0); roadStrip(900, RW, 0, -RZ); roadStrip(900, RW, 0, RZ);
  const dash = [];
  for (let t = -440; t <= 440; t += 6) { dash.push([t, RZ, 0], [t, -RZ, 0], [RO, t, 1], [-RO, t, 1]); }
  const dashes = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 0.02, 0.22), new THREE.MeshBasicMaterial({ color: 0xc9c2a4 }), dash.length);
  dash.forEach(([a, b, rot], i) => { dq.setFromAxisAngle(Y, rot ? Math.PI / 2 : 0); dp.set(a, 0.04, b); dm.compose(dp, dq, ds); dashes.setMatrixAt(i, dm); });
  scene.add(dashes);

  // ---------- hoarding ----------
  const panelW = 3, panelH = 1.9;
  const hs = [];
  for (let x = -SX + panelW / 2; x < SX; x += panelW) hs.push([x, SZ, 0], [x, -SZ, 0]);
  for (let z = -SZ + panelW / 2; z < SZ; z += panelW) hs.push([SX, z, 1], [-SX, z, 1]);
  const hoard = new THREE.InstancedMesh(new THREE.BoxGeometry(panelW - 0.06, panelH, 0.18), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, flatShaded: true, map: gConc, bumpMap: gConc, bumpScale: 1 }), hs.length);
  hoard.castShadow = !lowPower; hoard.receiveShadow = !lowPower;
  const cWhite = new THREE.Color(0xbfb9ab), cAcc = new THREE.Color(ACC);
  hs.forEach(([a, b, rot], i) => { dq.setFromAxisAngle(Y, rot ? Math.PI / 2 : 0); dp.set(a, panelH / 2, b); dm.compose(dp, dq, ds); hoard.setMatrixAt(i, dm); hoard.setColorAt(i, (i % 7 === 3 || i % 11 === 5) ? cAcc : cWhite); });
  scene.add(hoard);

  // ---------- street lamps ----------
  const lampGlows = [];
  const lampSpots = [];
  for (let x = -SX - 6; x <= SX + 6; x += 14) lampSpots.push([x, SZ + 3.2], [x, -SZ - 3.2]);
  for (let z = -SZ; z <= SZ; z += 14) lampSpots.push([SX + 3.2, z], [-SX - 3.2, z]);
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.13, 8.4, 6), mSteel, lampSpots.length); poles.castShadow = !lowPower;
  lampSpots.forEach(([x, z], i) => { dm.makeTranslation(x, 4.2, z); poles.setMatrixAt(i, dm); });
  scene.add(poles);
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff1d0 });
  lampSpots.forEach(([x, z]) => {
    const head = box(1.3, 0.14, 0.5, headMat, false); head.position.set(x, 8.5, z); scene.add(head);
    lampGlows.push(glow(0xffd9a0, 3.2, x, 8.4, z, 0.7));
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: poolTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.07, z); scene.add(pool);
  });
  const farPts = [];
  [[-RO - 4, 'z'], [RO + 4, 'z'], [-RZ - 4, 'x'], [RZ + 4, 'x']].forEach(([c, ax]) => { for (let t = 70; t < 420; t += 16) [t, -t].forEach((tt) => farPts.push(...(ax === 'z' ? [c, 7, tt] : [tt, 7, c]))); });
  const fpGeo = new THREE.BufferGeometry(); fpGeo.setAttribute('position', new THREE.Float32BufferAttribute(farPts, 3));
  scene.add(new THREE.Points(fpGeo, new THREE.PointsMaterial({ map: glowTex, color: 0xffd9a0, size: 4.5, sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })));

  // ---------- trees ----------
  const streetTrees = [];
  const palmMat = M(0x234428, { roughness: 1 });
  const trunkMat = M(0x4b3a2a, { roughness: 1 });
  const nFar = lowPower ? 60 : 140;
  const tc = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.7, 0), palmMat, nFar);
  const tt2 = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.18, 4.4, 5), trunkMat, nFar);
  for (let placed = 0; placed < nFar;) {
    const x = rr(-280, 280), z = rr(-280, 280);
    if (Math.abs(Math.abs(x) - RO) < RW / 2 + 5 || Math.abs(Math.abs(z) - RZ) < RW / 2 + 5 || (Math.abs(x) < RO + 8 && Math.abs(z) < RZ + 8)) continue;
    const s = rr(0.8, 1.6);
    dq.identity();
    dm.compose(new THREE.Vector3(x, 2.2 * s, z), dq, new THREE.Vector3(s, s, s)); tt2.setMatrixAt(placed, dm);
    dm.compose(new THREE.Vector3(x, 4.7 * s, z), dq, new THREE.Vector3(s * 1.1, s * 0.55, s * 1.1)); tc.setMatrixAt(placed, dm);
    placed++;
  }
  scene.add(tc, tt2);
  [[-RO + 5, -34], [-RO + 5, 38], [RO - 5, -40], [RO - 5, 30], [-60, RZ + 6], [48, RZ + 6], [-52, -RZ - 6], [58, -RZ - 6], [RO + 8, 6], [-RO - 8, -8]].forEach(([x, z]) => {
    const g = new THREE.Group(); streetTrees.push(g); const tr = cyl(0.12, 0.2, 4.6, trunkMat, 6); tr.position.y = 2.3; g.add(tr);
    const cr = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 0), palmMat); cr.scale.y = 0.6; cr.position.y = 5.1; cr.castShadow = !lowPower; g.add(cr);
    g.position.set(x, 0, z); scene.add(g);
  });

  // ---------- site props ----------
  const props = new THREE.Group(); scene.add(props);
  const mounds = [];
  [[-12, 12, 4.2, 1.7], [-3, 15, 5.4, 2.1], [-20, 5, 3.6, 1.3], [17, 14, 3.4, 1.2]].forEach(([x, z, r, h]) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), mDirt); m.scale.set(r, h, r * 0.78); m.position.set(x, 0.1, z); m.castShadow = !lowPower; m.receiveShadow = !lowPower; props.add(m); mounds.push({ m, h });
  });
  const cabin = new THREE.Group();
  const cb = box(7, 2.6, 2.8, mWhite); cb.position.y = 1.5; cabin.add(cb);
  for (let k = 0; k < 3; k++) { const w = box(1.2, 0.8, 0.05, new THREE.MeshBasicMaterial({ color: 0xffe4a8 }), false); w.position.set(-2 + k * 2, 1.7, 1.43); cabin.add(w); }
  cabin.position.set(-25, 0, -15.5); props.add(cabin);
  const pipes = new THREE.Group(); const mPipe = M(0x6b6e74);
  for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < 5 - r; c2++) { const p = cyl(0.32, 0.32, 5, mPipe, 10); p.rotation.z = Math.PI / 2; p.position.set(0, 0.35 + r * 0.55, (c2 - (4 - r) / 2) * 0.66); pipes.add(p); }
  pipes.position.set(-20, 0, 14); props.add(pipes);
  for (let k = 0; k < 4; k++) { const b = box(6, 0.22, 0.5, mSteel); b.position.set(18, 0.2 + k * 0.24, -16 + (k % 2) * 0.3); props.add(b); }
  const skip = box(2.6, 1.3, 2.6, M(0xd9602a)); skip.position.set(12, 0.65, 13); props.add(skip);
  const skipDirt = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 6), mDirt); skipDirt.scale.y = 0.35; skipDirt.position.set(12, 1.3, 13); props.add(skipDirt);
  const mCone = M(0xd8442a);
  for (let k = 0; k < 8; k++) { const c = cyl(0.01, 0.28, 0.7, mCone, 8); c.position.set(24, 0.35, -2 + k * 1.6); props.add(c); }
  const mBarrel = M(0x2e57a8);
  for (let k = 0; k < 4; k++) { const b = cyl(0.4, 0.4, 0.9, mBarrel, 10); b.position.set(-8 + k * 0.9, 0.45, -17); props.add(b); }

  // excavator (crawler, yellow like real plant)
  const mYel = M(0xf0b400, { roughness: 0.5, metalness: 0.15 });
  const mGlassE = new THREE.MeshStandardMaterial({ color: 0x8fb4d8, roughness: 0.15, metalness: 0.6, emissive: 0x223344, flatShaded: true });
  const exc = new THREE.Group(); exc.position.set(-14, 0, 8); props.add(exc);
  [-1.05, 1.05].forEach((z) => {
    const tb = box(3.4, 0.62, 0.72, mDark); tb.position.set(0, 0.4, z); exc.add(tb);
    [-1.7, 1.7].forEach((x) => { const e = cyl(0.36, 0.36, 0.72, mDark, 12); e.rotation.x = Math.PI / 2; e.position.set(x, 0.4, z); exc.add(e); });
    for (let k = -2; k <= 2; k++) { const r = cyl(0.2, 0.2, 0.78, mSteel, 8); r.rotation.x = Math.PI / 2; r.position.set(k * 0.62, 0.22, z); exc.add(r); }
  });
  const under = box(2.4, 0.4, 1.6, mYel); under.position.set(0, 0.72, 0); exc.add(under);
  const upper = new THREE.Group(); upper.position.y = 0.95; exc.add(upper);
  const turn = cyl(0.9, 0.9, 0.12, mDark, 14); turn.position.y = 0; upper.add(turn);
  const body = box(2.6, 0.85, 2.0, mYel); body.position.set(-0.3, 0.5, 0); upper.add(body);
  const eng = box(1.3, 0.35, 1.8, mYel); eng.position.set(-0.9, 1.1, 0); upper.add(eng);
  const cabE = box(1.15, 1.35, 1.0, mYel); cabE.position.set(0.55, 1.25, -0.5); upper.add(cabE);
  const cglass = box(0.06, 0.85, 0.8, mGlassE, false); cglass.position.set(1.14, 1.4, -0.5); upper.add(cglass);
  const cside = box(0.8, 0.85, 0.06, mGlassE, false); cside.position.set(0.55, 1.4, -1.01); upper.add(cside);
  const croof = box(1.25, 0.1, 1.1, mDark); croof.position.set(0.55, 1.97, -0.5); upper.add(croof);
  const cw2 = box(0.9, 0.95, 2.0, mDark); cw2.position.set(-2.0, 0.55, 0); upper.add(cw2);
  const exh = cyl(0.07, 0.07, 0.7, mDark, 6); exh.position.set(-1.3, 1.6, 0.6); upper.add(exh);
  const boom = new THREE.Group(); boom.position.set(1.0, 0.6, 0.55); upper.add(boom);
  const b1 = box(3.4, 0.42, 0.42, mYel); b1.position.set(1.4, 1.0, 0); b1.rotation.z = 0.65; boom.add(b1);
  const cyl1 = box(1.9, 0.13, 0.13, mSteel); cyl1.position.set(0.9, 1.35, 0.3); cyl1.rotation.z = 0.8; boom.add(cyl1);
  const stick = new THREE.Group(); stick.position.set(2.7, 2.05, 0); boom.add(stick);
  const b2 = box(2.3, 0.32, 0.34, mYel); b2.position.set(0.7, -0.9, 0); b2.rotation.z = -0.9; stick.add(b2);
  const bucket = box(0.95, 0.62, 0.95, mSteel); bucket.position.set(1.5, -1.85, 0); bucket.rotation.z = -0.35; stick.add(bucket);
  for (let k = -1; k <= 1; k++) { const th = box(0.12, 0.22, 0.12, mSteel); th.position.set(1.85, -2.2, k * 0.32); th.rotation.z = -0.35; stick.add(th); }

  // trucks (front = +x)
  const mkTruck = (col) => {
    const g = new THREE.Group(); const mb = M(col, { roughness: 0.5 });
    const cab = box(1.8, 1.7, 2.3, M(0xe9e6df, { roughness: 0.5 })); cab.position.set(2.4, 1.5, 0); g.add(cab);
    const win = box(0.05, 0.7, 1.9, new THREE.MeshBasicMaterial({ color: 0x9fc4e8 }), false); win.position.set(3.32, 1.9, 0); g.add(win);
    const bed = box(4.2, 1.3, 2.5, mb); bed.position.set(-0.6, 1.6, 0); g.add(bed);
    const ch = box(6.8, 0.4, 1.8, mDark); ch.position.set(0.4, 0.75, 0); g.add(ch);
    [-1.9, 0, 2.4].forEach((x) => [-1, 1].forEach((s) => { const w = cyl(0.55, 0.55, 0.4, mDark, 10); w.rotation.x = Math.PI / 2; w.position.set(x, 0.55, s * 1.1); g.add(w); }));
    [0.8, -0.8].forEach((z) => { const h = mkGlow(0xfff0c0, 3.2, 0.9); h.position.set(3.5, 0.9, z); g.add(h); });
    return g;
  };
  const siteTruck = mkTruck(0x2f6fb5); siteTruck.position.set(19, 0, 12); siteTruck.rotation.y = -2.4; props.add(siteTruck);
  const roadTruck = mkTruck(0x2f6fb5); scene.add(roadTruck);
  const roadCar = new THREE.Group();
  { const b = box(3.6, 0.9, 1.7, M(0xcfd2d8)); b.position.y = 0.7; roadCar.add(b); const t = box(2, 0.7, 1.5, M(0x222630)); t.position.set(-0.2, 1.4, 0); roadCar.add(t); [0.6, -0.6].forEach((z) => { const h = mkGlow(0xfff0c0, 2.6, 0.9); h.position.set(1.9, 0.8, z); roadCar.add(h); }); }
  scene.add(roadCar);

  // ---------- workers ----------
  const hiviz = [0xff6a1a, 0xe8e24a, 0xff8a2a, 0xd7e84a];
  const wVest = hiviz.map((c) => M(c, { roughness: 0.6, emissive: c, emissiveIntensity: 0.12 }));
  const wPants = M(0x1f2430), wSleeve = M(0x2a3040), wSkin = M(0xc9966c), wBoot = M(0x15161a), wRefl = new THREE.MeshBasicMaterial({ color: 0xdfe6df });
  const wHat = [M(0xf4f1e6), M(0xf6c400), M(0xf4f1e6), M(ACC)];
  const mkWorker = (i) => {
    const g = new THREE.Group();
    const mk = (w, h, d, mat, x, y, z, p = g) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = !lowPower; p.add(m); return m; };
    const torso = mk(0.44, 0.62, 0.26, wVest[i % 4], 0, 1.22, 0);
    mk(0.46, 0.06, 0.28, wRefl, 0, 1.12, 0); mk(0.46, 0.06, 0.28, wRefl, 0, 1.32, 0);
    mk(0.3, 0.1, 0.2, wPants, 0, 0.88, 0);
    const mkLimb = (x, y, len, w, mat, tipMat) => { const p = new THREE.Group(); p.position.set(x, y, 0); g.add(p); mk(w, len, w + 0.02, mat, 0, -len / 2, 0, p); if (tipMat) mk(w + 0.02, 0.14, w + 0.1, tipMat, 0, -len + 0.05, 0.03, p); return p; };
    const legL = mkLimb(-0.11, 0.88, 0.88, 0.17, wPants, wBoot), legR = mkLimb(0.11, 0.88, 0.88, 0.17, wPants, wBoot);
    const armL = mkLimb(-0.29, 1.5, 0.58, 0.11, wSleeve, wSkin), armR = mkLimb(0.29, 1.5, 0.58, 0.11, wSleeve, wSkin);
    mk(0.12, 0.1, 0.12, wSkin, 0, 1.58, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), wSkin); head.position.y = 1.72; head.castShadow = !lowPower; g.add(head);
    const hat = new THREE.Mesh(new THREE.SphereGeometry(0.175, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), wHat[i % 4]); hat.position.y = 1.76; g.add(hat);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 12), wHat[i % 4]); brim.position.set(0, 1.77, 0.03); g.add(brim);
    g.userData = { legL, legR, armL, armR };
    scene.add(g); return g;
  };
  const pickWp = () => { let x, z; do { x = rr(-SX + 4, SX - 4); z = rr(-SZ + 4, SZ - 4); } while (Math.abs(x) < 9 && Math.abs(z) < 7); return new THREE.Vector3(x, 0.05, z); };
  const workers = [];
  for (let i = 0; i < (lowPower ? 9 : 18); i++) { const g = mkWorker(i); g.position.copy(pickWp()); workers.push({ g, to: pickWp(), speed: rr(0.9, 1.5), ph: rr(0, 6), wait: 0 }); }
  const roofWorkers = [0, 1, 2, 3].map((i) => ({ g: mkWorker(i + 5), ph: i * 1.7, ax: rr(-3.5, 3.5), az: rr(-2.2, 2.2) }));

  // ---------- tower crane ----------
  const crane = new THREE.Group(); crane.position.set(14, 0, -8); scene.add(crane);
  const mastMat = M(ACC, { roughness: 0.5 });
  const mast = new THREE.Group(); crane.add(mast);
  const legGeo = new THREE.BoxGeometry(0.16, MAST_TOP, 0.16);
  [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]].forEach(([x, z]) => { const l = new THREE.Mesh(legGeo, mastMat); l.position.set(x, MAST_TOP / 2, z); l.castShadow = !lowPower; mast.add(l); });
  const brH = new THREE.BoxGeometry(1.2, 0.08, 0.08), brV = new THREE.BoxGeometry(0.08, 0.08, 1.2);
  for (let y = 0.7, n = 0; y < MAST_TOP; y += 1.4, n++) {
    const a = n % 2 ? 0.7 : -0.7;
    [0.6, -0.6].forEach((z) => { const b = new THREE.Mesh(brH, mastMat); b.position.set(0, y, z); b.rotation.z = a; mast.add(b); });
    [0.6, -0.6].forEach((x) => { const b = new THREE.Mesh(brV, mastMat); b.position.set(x, y, 0); b.rotation.x = a; mast.add(b); });
  }
  const cbase = box(3, 0.6, 3, mConcDk); cbase.position.y = 0.3; crane.add(cbase);
  const slew = new THREE.Group(); slew.position.y = MAST_TOP; crane.add(slew);
  const jib = box(32, 0.5, 0.8, mastMat); jib.position.set(11, 0.6, 0); slew.add(jib);
  const jibTop = box(32, 0.08, 0.08, mastMat); jibTop.position.set(11, 1.6, 0); slew.add(jibTop);
  const cjib = box(9, 0.5, 0.8, mastMat); cjib.position.set(-6.5, 0.6, 0); slew.add(cjib);
  const cwt = box(2.4, 1.6, 1.5, mConcDk); cwt.position.set(-10, 0.2, 0); slew.add(cwt);
  const cabC = box(1.3, 1.2, 1.2, M(0x23262c)); cabC.position.set(0.3, 0.2, 1.1); slew.add(cabC);
  const apex = box(0.2, 5, 0.2, mastMat); apex.position.set(0, 3.4, 0); slew.add(apex);
  const warn = mkGlow(0xff3a2a, 3.5, 1); warn.position.set(0, 6.2, 0); slew.add(warn);
  const trolley = new THREE.Group(); trolley.position.y = 0.2; slew.add(trolley);
  trolley.add(box(0.8, 0.3, 0.9, mSteel));
  const cable = cyl(0.03, 0.03, 1, mSteel, 4); trolley.add(cable);
  const hook = new THREE.Group(); trolley.add(hook); hook.add(box(0.5, 0.4, 0.5, mAcc));
  const load = new THREE.Group(); hook.add(load);
  load.add(box(5.2, 0.28, 0.4, M(0x8f3a22, { roughness: 0.7 })));
  [-1.8, 1.8].forEach((x) => { const s = cyl(0.015, 0.015, 1.4, mSteel, 3); s.position.set(x, 0.7, 0); s.rotation.z = x > 0 ? 0.6 : -0.6; load.add(s); });

  // ---------- building ----------
  const bld = new THREE.Group(); scene.add(bld);
  const COLS_X = [-5.4, -1.8, 1.8, 5.4], COLS_Z = [-3.6, 0, 3.6];
  const pad = box(SW + 2, 0.5, SD + 2, mConcDk); pad.position.y = 0.25; pad.scale.set(1, 0.001, 1); bld.add(pad);
  const footings = [];
  COLS_X.forEach((x) => COLS_Z.forEach((z) => { const f = box(1.5, 0.4, 1.5, mConcDk); f.position.set(x, 0.2, z); f.scale.setScalar(0.001); bld.add(f); footings.push(f); }));
  const rebarPts = [];
  for (let x = -SW / 2; x <= SW / 2; x += 0.6) rebarPts.push(x, 0.55, -SD / 2, x, 0.55, SD / 2);
  for (let z = -SD / 2; z <= SD / 2; z += 0.6) rebarPts.push(-SW / 2, 0.58, z, SW / 2, 0.58, z);
  const rbGeo = new THREE.BufferGeometry(); rbGeo.setAttribute('position', new THREE.Float32BufferAttribute(rebarPts, 3));
  const rebar = new THREE.LineSegments(rbGeo, new THREE.LineBasicMaterial({ color: 0xc57a4a, transparent: true })); bld.add(rebar);
  const core = box(3.4, 1, 3.4, mConcDk); core.geometry.translate(0, 0.5, 0); core.position.set(0.2, 0.5, 0); core.scale.y = 0.001; bld.add(core);

  const mGlass = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.45, flatShaded: true, envMapIntensity: 1.6 });
  const mBand = M(0x16181d, { roughness: 0.5 });
  const litMat = new THREE.MeshBasicMaterial({ color: 0xffd08a, transparent: true, opacity: 0 });
  const mFin = new THREE.MeshStandardMaterial({ color: 0xd2b894, roughness: 0.8, flatShaded: true, emissive: 0xff9a4a, emissiveIntensity: 0 });
  const PW = 1.4;
  const spots = (w) => { const n = Math.round(w / PW); return Array.from({ length: n }, (_, k) => -w / 2 + PW / 2 + (k * (w - PW)) / Math.max(1, n - 1)); };
  const gX = spots(SW - 0.1), gZ = spots(SD - 0.1);
  const palette = [new THREE.Color(0x6a7ba8), new THREE.Color(0x7d90be), new THREE.Color(0x56668f)];
  const floors = [];
  for (let i = 0; i < LEVELS; i++) {
    const g = new THREE.Group(); g.position.y = 0.5 + i * FH; bld.add(g);
    const cols = [];
    COLS_X.forEach((x) => COLS_Z.forEach((z) => { const c = box(0.46, FH, 0.46, mConc); c.geometry.translate(0, FH / 2, 0); c.position.set(x, 0, z); c.scale.y = 0.001; g.add(c); cols.push(c); }));
    const slab = box(SW, 0.3, SD, mConc); slab.position.y = FH; slab.scale.set(1, 0.001, 1); g.add(slab);
    const form = new THREE.Group(); form.position.y = FH + 0.2;
    [SD / 2, -SD / 2].forEach((z) => { const f = box(SW + 0.1, 0.42, 0.07, mTimber, false); f.position.set(0, 0, z); form.add(f); });
    [SW / 2, -SW / 2].forEach((x) => { const f = box(0.07, 0.42, SD + 0.1, mTimber, false); f.position.set(x, 0, 0); form.add(f); });
    g.add(form);
    const env = new THREE.Group(); env.scale.y = 0.001; g.add(env);
    const nP = (gX.length + gZ.length) * 2;
    const glass = new THREE.InstancedMesh(new THREE.BoxGeometry(PW - 0.06, FH - 0.5, 0.08), mGlass, nP); glass.castShadow = !lowPower;
    const lit = new THREE.InstancedMesh(new THREE.BoxGeometry(PW - 0.22, FH - 0.72, 0.04), litMat, nP);
    let k2 = 0;
    const put = (x, z, ry) => {
      dq.setFromAxisAngle(Y, ry);
      dm.compose(dp.set(x, FH / 2 - 0.05, z), dq, ds); glass.setMatrixAt(k2, dm); glass.setColorAt(k2, palette[(i * 3 + k2) % 3]);
      const off = new THREE.Vector3(0, 0, 0.07).applyQuaternion(dq); // inward
      const on = ((i * 7 + k2 * 5) % 4) < 2 || i === 0;
      dm.compose(new THREE.Vector3(x - off.x, FH / 2 - 0.05, z - off.z), dq, on ? ds : new THREE.Vector3(0.0001, 0.0001, 0.0001)); lit.setMatrixAt(k2, dm);
      k2++;
    };
    gX.forEach((x) => { put(x, SD / 2 - 0.04, 0); put(x, -SD / 2 + 0.04, Math.PI); });
    gZ.forEach((z) => { put(SW / 2 - 0.04, z, Math.PI / 2); put(-SW / 2 + 0.04, z, -Math.PI / 2); });
    env.add(glass, lit);
    const band = box(SW + 0.14, 0.34, SD + 0.14, mBand, false); band.position.y = FH - 0.02; env.add(band);
    floors.push({ g, cols, slab, form, env });
  }
  const fins = new THREE.Group(); bld.add(fins);
  const BH = LEVELS * FH + 0.6;
  [[-SW / 2, SD / 2], [SW / 2, SD / 2], [-SW / 2, -SD / 2], [SW / 2, -SD / 2], [-SW / 6 - 0.2, SD / 2 + 0.1], [SW / 6 + 0.2, SD / 2 + 0.1], [-SW / 6 - 0.2, -SD / 2 - 0.1], [SW / 6 + 0.2, -SD / 2 - 0.1]].forEach(([x, z], i) => {
    const w = i < 4 ? 0.7 : 0.4; const f = box(w, BH, w, mFin); f.geometry.translate(0, BH / 2, 0); f.position.set(x, 0.5, z); f.scale.y = 0.001; fins.add(f);
  });
  const parapet = new THREE.Group(); parapet.position.y = 0.5 + LEVELS * FH + 0.3; bld.add(parapet);
  [SD / 2 + 0.2, -SD / 2 - 0.2].forEach((z) => { const p = box(SW + 1, 0.5, 0.3, mFin); p.position.set(0, 0.25, z); parapet.add(p); });
  [SW / 2 + 0.3, -SW / 2 - 0.3].forEach((x) => { const p = box(0.3, 0.5, SD + 0.8, mFin); p.position.set(x, 0.25, 0); parapet.add(p); });
  const ledMat = new THREE.MeshBasicMaterial({ color: 0xfff3d6, transparent: true, opacity: 0 });
  for (let x = -SW / 2; x < SW / 2; x += 0.5) { const d = box(0.28, 0.06, 0.06, ledMat, false); d.position.set(x, 0.56, SD / 2 + 0.4); parapet.add(d); const d2 = d.clone(); d2.position.z = -SD / 2 - 0.4; parapet.add(d2); }
  parapet.scale.setScalar(0.001);
  const cornerGlows = [[-SW / 2, SD / 2], [SW / 2, SD / 2], [-SW / 2, -SD / 2], [SW / 2, -SD / 2]].map(([x, z]) => glow(0xff9a3a, 8, x, 0.5 + LEVELS * FH + 0.8, z, 0));
  const upGlows = [];
  for (let k = -2; k <= 2; k++) upGlows.push(glow(0xffb870, 6, k * 2.6, 0.7, SD / 2 + 0.8, 0), glow(0xffb870, 6, SW / 2 + 0.8, 0.7, k * 1.8, 0), glow(0xffb870, 6, -SW / 2 - 0.8, 0.7, k * 1.8, 0));

  const landTrees = [];
  [[-11, 9], [-8, 13], [9, 13], [12, 8], [-13, 0], [13, -2], [-6, -12], [7, -12], [-15, 14], [16, 14], [0, 15.5]].forEach(([x, z], i) => {
    const g = new THREE.Group(); const trunk = cyl(0.18, 0.26, 2.2, trunkMat, 6); trunk.position.y = 1.1; g.add(trunk);
    for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(rr(1.4, 2.1), 1), M(0x2f6a2a + (k % 2) * 0x0a1406, { roughness: 1 })); c.position.set(rr(-0.9, 0.9), 3 + rr(0, 1.4), rr(-0.9, 0.9)); c.castShadow = !lowPower; g.add(c); }
    g.position.set(x, 0, z); g.scale.setScalar(0.001); scene.add(g); landTrees.push({ g, d: i * 0.05 });
  });

  // ---------- state ----------
  const keys = [[0.0, 70, 15, 13], [0.12, 50, 10, 5], [0.3, 42, 16, 7], [0.55, 38, 21, 10], [0.78, 42, 18, 11], [0.9, 48, 10, 10], [1.0, 44, 6, 11]];
  const camAt = (p) => { for (let i = 0; i < keys.length - 1; i++) { const a = keys[i], b = keys[i + 1]; if (p <= b[0]) { const t = ease(seg(p, a[0], b[0])); return [lerp(a[1], b[1], t), lerp(a[2], b[2], t), lerp(a[3], b[3], t)]; } } return keys[keys.length - 1].slice(1); };
  let progress = 0, shown = -1, aspect = 1;
  let info = { level: 0, angle: 0, stage: 0, label: 'Level 00 / 10' };
  const camP = new THREE.Vector3(), camT = new THREE.Vector3(), tmpV = new THREE.Vector3();

  function updateScene(p, t, dt) {
    const fo = seg(p, 0.02, 0.1);
    footings.forEach((f, i) => { const v = ease(clamp(fo * 1.8 - (i / footings.length) * 0.8)); f.scale.setScalar(Math.max(0.001, v)); f.visible = v > 0.01; });
    rebar.material.opacity = clamp(seg(p, 0.06, 0.1) - seg(p, 0.15, 0.19)); rebar.visible = rebar.material.opacity > 0.01;
    const ps = easeOut(seg(p, 0.12, 0.2)); pad.scale.y = Math.max(0.001, ps); pad.visible = ps > 0.01;

    const level = seg(p, 0.12, 0.72) * LEVELS;
    core.scale.y = Math.max(0.001, clamp(level / LEVELS) * (LEVELS * FH)); core.visible = level > 0.3;
    let topY = 0.5, standY = -1;
    floors.forEach((f, i) => {
      const tt = clamp(level - i), c = ease(clamp(tt * 2));
      f.cols.forEach((col, k) => { const v = clamp(c * 1.2 - (k % 4) * 0.04); col.scale.y = Math.max(0.001, v); col.visible = v > 0.01; });
      const s = easeOut(clamp(tt * 2 - 1)); f.slab.scale.y = Math.max(0.001, s); f.slab.visible = tt > 0.5;
      if (f.slab.scale.y > 0.95) standY = 0.5 + i * FH + FH + 0.15;
      if (tt > 0) topY = 0.5 + i * FH + c * FH + (tt > 0.5 ? 0.3 : 0);
    });
    const fl = seg(p, 0.3, 0.78) * (LEVELS + 1.5);
    floors.forEach((f, i) => { const e = ease(clamp((fl - i) / 1.5)); f.env.scale.y = Math.max(0.001, e); f.env.visible = e > 0.005; f.form.visible = e < 0.3 && f.slab.visible; });
    litMat.opacity = 0.85 * seg(p, 0.35, 0.9);

    const fn = easeOut(seg(p, 0.76, 0.9));
    fins.children.forEach((f, i) => { const v = clamp(fn * 1.4 - (i % 4) * 0.05); f.scale.y = Math.max(0.001, v); f.visible = v > 0.01; });
    const pr = easeOut(seg(p, 0.8, 0.88)); parapet.scale.setScalar(Math.max(0.001, pr)); parapet.visible = pr > 0.01;
    const lights = ease(seg(p, 0.86, 1));
    mFin.emissiveIntensity = lights * 0.28; ledMat.opacity = lights;
    cornerGlows.forEach((s) => (s.material.opacity = lights * 0.9)); upGlows.forEach((s) => (s.material.opacity = lights * 0.85));
    const dis = ease(seg(p, 0.8, 0.92));
    crane.position.y = -dis * (MAST_TOP + 8); crane.visible = dis < 0.99;
    const site = 1 - ease(seg(p, 0.8, 0.9));
    hoard.visible = site > 0.02; hoard.scale.y = Math.max(0.02, site);
    props.visible = site > 0.02; props.scale.y = Math.max(0.02, site);
    sandMat.color.copy(tmpC.copy(sandA).lerp(sandB, 1 - site));
    lawnMat.opacity = ease(seg(p, 0.86, 0.98)); lawn.visible = lawnMat.opacity > 0.01;
    landTrees.forEach(({ g, d }) => { const v = easeOut(clamp(seg(p, 0.88, 1) * 1.5 - d)); g.scale.setScalar(Math.max(0.001, v)); g.visible = v > 0.01; });
    warmLights.forEach((l) => (l.intensity = 380 * (0.55 + 0.45 * site)));

    // ----- live animation
    slew.rotation.y = 0.5 + Math.sin(t * 0.12) * 0.6 + p * 2.0;
    trolley.position.x = 11 + Math.sin(t * 0.35) * 7;
    const drop = Math.max(3, MAST_TOP - topY - 3 + Math.sin(t * 0.5) * 2.5) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.25)));
    cable.scale.y = drop; cable.position.y = -drop / 2; hook.position.y = -drop - 0.2;
    load.position.y = -1.4; load.rotation.y = Math.sin(t * 0.3) * 0.2; load.visible = p < 0.9;
    warn.material.opacity = 0.5 + 0.5 * Math.sin(t * 4);
    upper.rotation.y = Math.sin(t * 0.4) * 0.7;
    boom.rotation.z = -0.15 + Math.sin(t * 0.8) * 0.18;
    stick.rotation.z = 0.2 + Math.sin(t * 0.8 + 1.2) * 0.45;
    const mShrink = 1 - 0.35 * seg(p, 0.05, 0.5);
    mounds.forEach(({ m, h }) => { m.scale.y = h * mShrink; });
    workers.forEach((w) => {
      w.g.visible = site > 0.05 && p < 0.88;
      if (w.wait > 0) { w.wait -= dt; const u = w.g.userData; u.legL.rotation.x = u.legR.rotation.x = 0; u.armL.rotation.x = -0.9 + Math.sin(t * 5 + w.ph) * 0.35; u.armR.rotation.x = -0.9 - Math.sin(t * 5 + w.ph) * 0.35; return; }
      tmpV.copy(w.to).sub(w.g.position); tmpV.y = 0; const len = tmpV.length();
      if (len < 0.4) { w.to = pickWp(); w.wait = rr(0.5, 3.5); return; }
      tmpV.normalize(); w.g.position.addScaledVector(tmpV, w.speed * dt); w.g.rotation.y = Math.atan2(tmpV.x, tmpV.z);
      const sw = Math.sin(t * 7 + w.ph), u = w.g.userData; w.g.position.y = 0.05 + Math.abs(sw) * 0.04;
      u.legL.rotation.x = sw * 0.6; u.legR.rotation.x = -sw * 0.6; u.armL.rotation.x = -sw * 0.5; u.armR.rotation.x = sw * 0.5;
    });
    roofWorkers.forEach((w) => {
      const show = standY > 0 && p < 0.84; w.g.visible = show;
      if (show) { const px = Math.sin(t * 0.4 + w.ph), pz = Math.cos(t * 0.3 + w.ph), u = w.g.userData; w.g.position.set(w.ax * 0.9 + px * 1.8, standY, w.az * 0.9 + pz * 1.4); w.g.rotation.y = Math.cos(t * 0.4 + w.ph) > 0 ? 1.57 : -1.57; const sw = Math.sin(t * 6 + w.ph); u.legL.rotation.x = sw * 0.5; u.legR.rotation.x = -sw * 0.5; u.armL.rotation.x = -sw * 0.4; u.armR.rotation.x = sw * 0.4; }
    });
    roadTruck.position.set(RO, 0.05, ((t * 5 + 40) % 400) - 200); roadTruck.rotation.y = -Math.PI / 2;
    roadCar.position.set(((t * 8 + 120) % 520) - 260, 0.05, RZ + 2); roadCar.rotation.y = 0;
    lampGlows.forEach((g, i) => { g.material.opacity = 0.62 + 0.06 * Math.sin(t * 2 + i); });

    // ----- camera orbit
    const ang = THREE.MathUtils.degToRad(215 + p * 349);
    const [R, Hh, Ty] = camAt(p); const rad = aspect < 0.8 ? R * 1.35 : R;
    camP.set(Math.sin(ang) * rad, Hh, Math.cos(ang) * rad); camera.position.copy(camP);
    camT.set(0, Ty, 0); camera.lookAt(camT);
    streetTrees.forEach((g) => { g.visible = g.position.distanceTo(camP) > 34; });
    const fov = aspect < 0.8 ? 52 : 42; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }

    const stage = p < 0.22 ? 0 : p < 0.5 ? 1 : p < 0.8 ? 2 : 3;
    const lv = Math.round(clamp(level, 0, LEVELS));
    info = { level: lv, angle: Math.round(p * 349), stage, label: p > 0.93 ? 'Complete' : `Level ${String(lv).padStart(2, '0')} / ${LEVELS}` };
  }

  const dprMax = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75); let dpr = dprMax, fAcc = 0, fN = 0;
  renderer.setPixelRatio(dpr);
  let onChange = null, raf = 0, running = true, tPrev = performance.now(), clock = 0;
  const frame = (now = performance.now()) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - tPrev) / 1000); tPrev = now;
    if (!running) { fAcc = 0; fN = 0; return; }
    clock += dt;
    if (auto) { const c = (clock / 40) % 1; shown = 0.05 + ease(c < 0.5 ? c * 2 : (1 - c) * 2) * 0.88; }
    else if (shown < 0) shown = progress;
    else { shown += (progress - shown) * (1 - Math.exp(-dt * 4.2)); if (Math.abs(progress - shown) < 0.00005) shown = progress; }
    // adaptive resolution: keep the frame rate smooth on any GPU
    fAcc += dt; fN++;
    if (fN >= 40) {
      const avg = fAcc / fN; fAcc = 0; fN = 0;
      let nr = dpr;
      if (avg > 0.024) nr = Math.max(0.75, dpr - 0.25); else if (avg < 0.0145) nr = Math.min(dprMax, dpr + 0.25);
      if (nr !== dpr) { dpr = nr; renderer.setPixelRatio(dpr); if (composer) composer.setPixelRatio(dpr); resize(); }
    }
    updateScene(shown, clock, dt);
    if (composer) composer.render(); else renderer.render(scene, camera);
    onChange && onChange(info, shown);
  };

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); if (composer) composer.setSize(w, h); aspect = w / h; camera.aspect = aspect; camera.updateProjectionMatrix();
  }
  resize(); frame();
  return {
    setProgress: (p) => { progress = clamp(p); },
    setOnChange: (fn) => { onChange = fn; },
    setRunning: (v) => { running = v; if (v) tPrev = performance.now(); },
    resize,
    dispose: () => { cancelAnimationFrame(raf); scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); envTex.dispose(); pmrem.dispose(); glowTex.dispose(); renderer.dispose(); },
  };
}
