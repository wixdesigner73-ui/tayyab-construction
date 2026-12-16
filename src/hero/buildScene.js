import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Scroll-driven construction scene.
 * setProgress(0..1): 0-0.22 ground broken, 0.22-0.58 structure, 0.58-0.82 envelope, 0.82-1 handover.
 */
export const LEVELS = 10;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const seg = (p, a, b) => clamp((p - a) / (b - a));

const GREEN = 0x5cc83c;

export function createBuildScene(canvas, { lowPower = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, alpha: false, powerPreference: 'high-performance' });
  const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 2);
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !lowPower;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const bg = new THREE.Color('#0f1012');
  scene.background = bg;
  scene.fog = new THREE.Fog(bg, 38, 95);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(32, 1, 2, 260);

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight(0xcfd8e6, 0x1a1c20, 0.55);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.6);
  sun.position.set(-18, 30, 16);
  sun.castShadow = !lowPower;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x7fa6ff, 0.5);
  rim.position.set(20, 12, -22);
  scene.add(rim);

  // ---------- materials ----------
  const concrete = new THREE.MeshStandardMaterial({ color: 0x9a9b9d, roughness: 0.92, metalness: 0.02 });
  const concreteDark = new THREE.MeshStandardMaterial({ color: 0x6f7073, roughness: 0.95 });
  const earthMat = new THREE.MeshStandardMaterial({ color: 0x4a4339, roughness: 1, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.98, metalness: 0 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.45, metalness: 0.85 });
  const craneMat = new THREE.MeshStandardMaterial({ color: GREEN, roughness: 0.55, metalness: 0.2 });
  const rebarMat = new THREE.LineBasicMaterial({ color: 0xb87a4a, transparent: true });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x9fc4d6, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.0, envMapIntensity: 1.6, clearcoat: 1, side: THREE.DoubleSide });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.4, metalness: 0.8 });
  const panelMat = new THREE.MeshStandardMaterial({ color: 0xb9b8b2, roughness: 0.7 });
  const accentMat = new THREE.MeshStandardMaterial({ color: GREEN, emissive: GREEN, emissiveIntensity: 0, roughness: 0.4 });
  const fenceBase = 0.28;
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x3a3c40, roughness: 0.8, transparent: true, opacity: fenceBase });
  const warnMat = new THREE.MeshStandardMaterial({ color: GREEN, roughness: 0.7, transparent: true });
  const treeMat = new THREE.MeshStandardMaterial({ color: 0x2f6b2a, roughness: 0.9 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 1 });
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x1f3a1c, roughness: 1, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const pathMat = new THREE.MeshStandardMaterial({ color: 0x5a5b5e, roughness: 0.9, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const litMat = new THREE.MeshStandardMaterial({ color: 0x222428, emissive: 0xffd89a, emissiveIntensity: 0, roughness: 0.3 });

  const box = (w, h, d, mat, cast = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.castShadow = cast && !lowPower;
    m.receiveShadow = !lowPower;
    return m;
  };

  // ---------- ground ----------
  const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 64), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = !lowPower;
  scene.add(ground);
  
  // ---------- layout ----------
  const COLS_X = [-4.5, -1.5, 1.5, 4.5];
  const COLS_Z = [-3, 0, 3];
  const FH = 1.6; // floor height
  const SW = 10.6, SD = 7.6; // slab size
  const building = new THREE.Group();
  scene.add(building);

  // excavation / earth patch
  const earth = new THREE.Mesh(new THREE.PlaneGeometry(SW + 5, SD + 5), earthMat);
  earth.rotation.x = -Math.PI / 2;
  earth.position.y = 0.02;
  earth.receiveShadow = !lowPower;
  scene.add(earth);

  // pit walls (dark inset to suggest excavation)
  const pit = box(SW + 1.6, 0.5, SD + 1.6, new THREE.MeshStandardMaterial({ color: 0x2b261f, roughness: 1 }), false);
  pit.position.y = -0.26;
  scene.add(pit);

  // footings
  const footings = [];
  COLS_X.forEach((x) => COLS_Z.forEach((z) => {
    const f = box(1.3, 0.5, 1.3, concreteDark);
    f.position.set(x, -0.25, z);
    f.scale.setScalar(0.001);
    scene.add(f);
    footings.push(f);
  }));

  // rebar mat
  const rebarPts = [];
  for (let x = -SW / 2 + 0.3; x <= SW / 2 - 0.3; x += 0.5) rebarPts.push(x, 0.08, -SD / 2 + 0.3, x, 0.08, SD / 2 - 0.3);
  for (let z = -SD / 2 + 0.3; z <= SD / 2 - 0.3; z += 0.5) rebarPts.push(-SW / 2 + 0.3, 0.1, z, SW / 2 - 0.3, 0.1, z);
  const rebarGeo = new THREE.BufferGeometry();
  rebarGeo.setAttribute('position', new THREE.Float32BufferAttribute(rebarPts, 3));
  const rebar = new THREE.LineSegments(rebarGeo, rebarMat);
  scene.add(rebar);

  // raft slab
  const raft = box(SW, 0.4, SD, concrete);
  raft.position.y = -0.2;
  scene.add(raft);
  raft.scale.set(1, 0.001, 1);

  // core
  const core = box(2.6, 1, 2.6, concreteDark);
  core.geometry.translate(0, 0.5, 0);
  core.position.set(0.1, 0, 0);
  core.scale.y = 0.001;
  building.add(core);

  // floors
  const floors = [];
  for (let i = 0; i < LEVELS; i++) {
    const g = new THREE.Group();
    g.position.y = i * FH;
    building.add(g);

    const cols = [];
    COLS_X.forEach((x) => COLS_Z.forEach((z) => {
      const c = box(0.5, FH, 0.5, concrete);
      c.geometry.translate(0, FH / 2, 0);
      c.position.set(x, 0, z);
      c.scale.y = 0.001;
      g.add(c);
      cols.push(c);
    }));

    const slab = box(SW, 0.24, SD, concrete);
    slab.position.y = FH;
    slab.scale.set(1, 0.001, 1);
    g.add(slab);

    // envelope for this level
    const env = new THREE.Group();
    env.position.y = 0.02;
    env.scale.y = 0.001;
    g.add(env);
    const H = FH - 0.26;
    const addFace = (w, nx, nz, ry, ox, oz) => {
      const fg = new THREE.Group();
      fg.position.set(ox, 0, oz);
      fg.rotation.y = ry;
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, H * 0.78), glassMat);
      glass.position.set(0, H * 0.44, 0);
      fg.add(glass);
      const spandrel = box(w, H * 0.22, 0.06, panelMat, false);
      spandrel.position.set(0, H * 0.89, 0);
      fg.add(spandrel);
      const sill = box(w, 0.1, 0.08, frameMat, false);
      sill.position.set(0, 0.05, 0);
      fg.add(sill);
      const n = Math.round(w / 1.5);
      for (let k = 0; k <= n; k++) {
        const m = box(0.06, H * 0.8, 0.1, frameMat, false);
        m.position.set(-w / 2 + (k * w) / n, H * 0.44, 0);
        fg.add(m);
      }
      env.add(fg);
    };
    addFace(SW - 0.1, 0, 1, 0, 0, SD / 2 - 0.05);
    addFace(SW - 0.1, 0, -1, Math.PI, 0, -SD / 2 + 0.05);
    addFace(SD - 0.1, 1, 0, Math.PI / 2, SW / 2 - 0.05, 0);
    addFace(SD - 0.1, -1, 0, -Math.PI / 2, -SW / 2 + 0.05, 0);

    // lit windows (handover) - a few emissive tiles
    const lit = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      if ((i * 7 + k * 3) % 5 < 2) continue;
      const w = box(1.3, H * 0.6, 0.02, litMat, false);
      w.position.set(-3.9 + k * 2.6, H * 0.44, SD / 2 - 0.02);
      lit.add(w);
    }
    g.add(lit);
    floors.push({ g, cols, slab, env, lit });
  }

  // roof parapet + accent strip + rooftop plant
  const roof = new THREE.Group();
  roof.position.y = LEVELS * FH + 0.12;
  const pw = 0.18;
  const par = [
    [SW, pw, 0, SD / 2 - pw / 2],
    [SW, pw, 0, -SD / 2 + pw / 2],
  ];
  par.forEach(([w, d, x, z]) => { const p = box(w, 0.5, d, concrete); p.position.set(x, 0.25, z); roof.add(p); });
  [[SW / 2 - pw / 2], [-SW / 2 + pw / 2]].forEach(([x]) => { const p = box(pw, 0.5, SD, concrete); p.position.set(x, 0.25, 0); roof.add(p); });
  const strip = box(SW + 0.3, 0.12, 0.12, accentMat, false);
  strip.position.set(0, 0.56, SD / 2);
  roof.add(strip);
  const plant = box(3, 1.1, 2, steelMat);
  plant.position.set(-2, 0.6, -0.5);
  roof.add(plant);
  roof.scale.setScalar(0.001);
  building.add(roof);

  // ---------- tower crane ----------
  const crane = new THREE.Group();
  crane.position.set(-8.6, 0, -2);
  scene.add(crane);
  const MAST_H = 21;
  const mast = new THREE.Group();
  const legGeo = new THREE.BoxGeometry(0.12, MAST_H, 0.12);
  [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].forEach(([x, z]) => {
    const l = new THREE.Mesh(legGeo, craneMat); l.position.set(x, MAST_H / 2, z); l.castShadow = !lowPower; mast.add(l);
  });
  for (let y = 0.6; y < MAST_H; y += 1.2) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.06, 0.06), craneMat); b.position.set(0, y, 0.5); mast.add(b);
    const b2 = b.clone(); b2.position.z = -0.5; mast.add(b2);
    const b3 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.06), craneMat); b3.position.set(0.5, y, 0); mast.add(b3);
    const b4 = b3.clone(); b4.position.x = -0.5; mast.add(b4);
  }
  mast.scale.y = 0.001;
  crane.add(mast);
  const slew = new THREE.Group();
  slew.position.y = MAST_H;
  crane.add(slew);
  const jib = new THREE.Mesh(new THREE.BoxGeometry(22, 0.5, 0.7), craneMat);
  jib.position.set(7, 0.5, 0); jib.castShadow = !lowPower; slew.add(jib);
  const cj = new THREE.Mesh(new THREE.BoxGeometry(6, 0.5, 0.7), craneMat);
  cj.position.set(-6, 0.5, 0); slew.add(cj);
  const cw = box(1.6, 1.3, 1.3, concreteDark); cw.position.set(-8.4, 0.2, 0); slew.add(cw);
  const cab = box(1.2, 1.1, 1.1, steelMat); cab.position.set(0.2, 1.4, 0.9); slew.add(cab);
  const apex = new THREE.Mesh(new THREE.BoxGeometry(0.2, 4, 0.2), craneMat); apex.position.set(0, 2.9, 0); slew.add(apex);
  const hookGroup = new THREE.Group();
  hookGroup.position.set(11, 0.2, 0);
  slew.add(hookGroup);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 6), steelMat);
  hookGroup.add(cable);
  const block = box(0.5, 0.4, 0.5, steelMat); hookGroup.add(block);
  const load = box(1.6, 0.9, 1.6, concrete); hookGroup.add(load);

  // ---------- site props ----------
  const props = new THREE.Group();
  scene.add(props);
  const fenceMeshes = [];
  const addFence = (x, z, len, ry) => {
    const g = new THREE.Group();
    const panel = box(len, 0.9, 0.04, fenceMat, false);
    panel.position.y = 0.5; g.add(panel);
    const stripe = box(len, 0.05, 0.06, warnMat, false); stripe.position.y = 0.95; g.add(stripe);
    for (let x = -len / 2; x <= len / 2; x += 4) { const post = box(0.07, 1.0, 0.07, steelMat, false); post.position.set(x, 0.5, 0); g.add(post); }
    g.position.set(x, 0, z); g.rotation.y = ry; props.add(g); fenceMeshes.push(g);
  };
  const FX = SW / 2 + 6.5, FZ = SD / 2 + 6;
  addFence(0, FZ, FX * 2, 0); addFence(0, -FZ, FX * 2, 0);
  addFence(FX, 0, FZ * 2, Math.PI / 2); addFence(-FX, 0, FZ * 2, Math.PI / 2);

  // material stacks
  const stacks = new THREE.Group();
  for (let k = 0; k < 5; k++) {
    const s = box(2.2, 0.35 + (k % 3) * 0.22, 0.8, k % 2 ? steelMat : concreteDark);
    s.position.set(7.8 + (k % 2) * 0.1, 0.2 + (k % 3) * 0.1, -4 + k * 1.1);
    stacks.add(s);
  }
  const container = box(3.6, 1.4, 1.4, new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.6, metalness: 0.4 }));
  container.position.set(8.5, 0.7, 4.5); stacks.add(container);
  props.add(stacks);

  // landscape (handover)
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(SW + 14, SD + 12), lawnMat);
  lawn.rotation.x = -Math.PI / 2; lawn.position.y = 0.03; lawn.receiveShadow = !lowPower; scene.add(lawn);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(3, 8), pathMat);
  path.rotation.x = -Math.PI / 2; path.position.set(0, 0.04, SD / 2 + 4.5); scene.add(path);
  const trees = [];
  const tpos = [[-9, 7], [-6.5, 8.5], [6.5, 8.5], [9, 6.5], [-10, -6], [10, -7], [-3, -8.5], [4, -9], [-10.5, 1], [11, 0.5]];
  tpos.forEach(([x, z], i) => {
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.1, 6), trunkMat); trunk.position.y = 0.55; trunk.castShadow = !lowPower; t.add(trunk);
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + (i % 3) * 0.15, 1), treeMat); crown.position.y = 1.7; crown.castShadow = !lowPower; t.add(crown);
    t.position.set(x, 0, z); t.scale.setScalar(0.001); scene.add(t); trees.push(t);
  });

  // ---------- progress state ----------
  let progress = 0;
  let info = { level: 0, angle: 0, stage: 0 };
  const lookAt = new THREE.Vector3();
  let aspect = 1;

  function apply(p) {
    // --- ground broken 0 - 0.22
    const fo = seg(p, 0.03, 0.12);
    footings.forEach((f, i) => { const v = ease(clamp(fo * 1.6 - (i / footings.length) * 0.6)); f.scale.setScalar(Math.max(0.001, v)); f.visible = v > 0.01; });
    rebar.material.opacity = clamp(seg(p, 0.06, 0.1) - seg(p, 0.17, 0.2));
    rebar.visible = rebar.material.opacity > 0.01;
    const rs = easeOut(seg(p, 0.15, 0.21));
    raft.scale.y = Math.max(0.001, rs);
    raft.position.y = -0.2 + (1 - rs) * -0.05;
    raft.visible = rs > 0.01;
    earth.material.opacity = 1 - seg(p, 0.14, 0.24);
    earth.visible = earth.material.opacity > 0.01;
    pit.visible = p < 0.2;

    // --- structure 0.22 - 0.58
    const sp = seg(p, 0.22, 0.58) * LEVELS;
    const coreH = clamp(sp / LEVELS) * (LEVELS * FH);
    core.scale.y = Math.max(0.001, coreH);
    core.visible = coreH > 0.05;
    let topY = 0;
    floors.forEach((f, i) => {
      const t = clamp(sp - i);
      const c = ease(clamp(t * 2));
      f.cols.forEach((col, k) => { const v = clamp(c * 1.15 - (k % 4) * 0.03); col.scale.y = Math.max(0.001, v); col.visible = v > 0.01; });
      const s = easeOut(clamp(t * 2 - 1));
      f.slab.scale.y = Math.max(0.001, s);
      f.slab.visible = t > 0.5;
      if (t > 0) topY = i * FH + c * FH;
    });

    // --- envelope 0.58 - 0.82
    const ep = seg(p, 0.58, 0.82) * (LEVELS + 2.5);
    floors.forEach((f, i) => {
      const t = ease(clamp(ep - i * 0.9, 0, 2.5) / 2.5);
      f.env.scale.y = Math.max(0.001, t);
      f.env.visible = t > 0.002;
    });
    glassMat.opacity = 0.42 * seg(p, 0.6, 0.82);
    // roof
    const rp = easeOut(seg(p, 0.78, 0.86));
    roof.scale.setScalar(Math.max(0.001, rp));
    roof.visible = rp > 0.01;

    // --- handover 0.82 - 1
    const hp = seg(p, 0.82, 1);
    const dismantle = ease(seg(p, 0.84, 0.95));
    crane.scale.y = 1;
    crane.position.y = -dismantle * (MAST_H + 6);
    crane.visible = dismantle < 0.99;
    const fo2 = 1 - ease(seg(p, 0.86, 0.94));
    fenceMat.opacity = fenceBase * fo2;
    warnMat.opacity = fo2;
    fenceMeshes.forEach((g) => (g.visible = fo2 > 0.01));
    stacks.visible = p < 0.9;
    lawnMat.opacity = ease(seg(p, 0.88, 1)) * 0.95;
    lawn.visible = lawnMat.opacity > 0.01; path.visible = p > 0.9;
    pathMat.opacity = ease(seg(p, 0.9, 1));
    trees.forEach((t, i) => { const v = easeOut(clamp(seg(p, 0.9, 1) * 1.6 - i * 0.06)); t.scale.setScalar(Math.max(0.001, v)); t.visible = v > 0.01; });
    litMat.emissiveIntensity = ease(seg(p, 0.92, 1)) * 1.6;
    accentMat.emissiveIntensity = ease(seg(p, 0.9, 1)) * 2.2;
    floors.forEach((f) => (f.lit.visible = hp > 0));

    // crane mast grows with building, jib slews and hook works
    const mastH = clamp(0.25 + p * 3, 0.25, 1);
    mast.scale.y = Math.max(0.001, mastH * seg(p, 0.02, 0.1) + 0.001);
    slew.position.y = MAST_H * mast.scale.y;
    slew.rotation.y = 0.6 + p * 7.5;
    const reach = 7 + Math.sin(p * 18) * 3;
    hookGroup.position.x = reach;
    const drop = 5 + Math.sin(p * 24) * 2 + (1 - clamp(p * 3)) * 6;
    cable.scale.y = drop; cable.position.y = -drop / 2;
    block.position.y = -drop; load.position.y = -drop - 0.9;
    load.visible = p > 0.06 && p < 0.84;
    crane.visible = crane.visible && p > 0.02;

    // --- camera: orbit around site
    const ang = THREE.MathUtils.degToRad(40) + p * THREE.MathUtils.degToRad(250);
    const buildTop = Math.max(topY, 1.5);
    const finished = seg(p, 0.82, 1);
    const radius = (aspect < 0.8 ? 52 : 50) + Math.sin(p * Math.PI) * 3 + finished * 3;
    const camY = 9 + clamp(p * 1.8) * 9 + finished * -3;
    camera.position.set(Math.sin(ang) * radius, camY, Math.cos(ang) * radius);
    const targetY = 1.5 + Math.max(buildTop, finished * LEVELS * FH) * 0.5;
    lookAt.set(0, targetY, 0);
    camera.lookAt(lookAt);
    // lean the composition so the building sits right of the copy block on wide screens
    camera.setViewOffset(
      renderer.domElement.clientWidth || 1, renderer.domElement.clientHeight || 1,
      aspect > 1.2 ? -renderer.domElement.clientWidth * 0.2 : 0, aspect < 0.8 ? renderer.domElement.clientHeight * 0.2 : 0,
      renderer.domElement.clientWidth || 1, renderer.domElement.clientHeight || 1,
    );

    const stage = p < 0.22 ? 0 : p < 0.58 ? 1 : p < 0.82 ? 2 : 3;
    const level = Math.round(clamp(sp, 0, LEVELS));
    info = { level: stage >= 2 ? LEVELS : level, angle: Math.round(((p * 250) % 360)), stage };
  }

  function setProgress(p) { progress = clamp(p); }

  let shown = -1;
  let raf = 0, running = true;
  let tPrev = performance.now();
  const onFrame = (now = performance.now()) => {
    raf = requestAnimationFrame(onFrame);
    const dt = Math.min(0.25, (now - tPrev) / 1000); tPrev = now;
    if (!running) return;
    shown += (progress - shown) * (shown < 0 ? 1 : 1 - Math.exp(-dt * 8));
    if (Math.abs(progress - shown) < 0.00005) shown = progress;
    apply(shown);
    renderer.render(scene, camera);
    onChange && onChange(info, shown);
  };
  let onChange = null;
  function setOnChange(fn) { onChange = fn; }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    aspect = w / h;
    camera.aspect = aspect;
    camera.fov = aspect < 0.8 ? 36 : 30;
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  function setRunning(v) { running = v; }
  function dispose() {
    cancelAnimationFrame(raf);
    scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    envTex.dispose(); pmrem.dispose(); renderer.dispose();
  }
  resize();
  onFrame();
  return { setProgress, resize, dispose, setOnChange, setRunning };
}
