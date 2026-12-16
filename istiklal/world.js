// The avenue: paving, rails, facades, shops, lamps, wires and string lights.
// Everything is generated from code; nothing here is a copy of a real
// building, only the general look of late-Ottoman Pera facades.
import * as THREE from 'three';
import { Batch } from './build.js';
import { cobbles, slabs, signTexture, emblem, glow, shopInterior, plaster } from './textures.js';

export const STREET = { half: 10, len: 210, zMin: -100, zMax: 100, walk: 9.2 };

function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// soft Pera pastels: peach, butter, mint, sky, rose, lavender, cream, pistachio
const WALLS = ['#f2b8a2', '#f3d38c', '#a9d6c3', '#a3c8e6', '#eaa9ba', '#cbb8e6', '#f4e3c1', '#e8c27a', '#b9d79e', '#f1a985', '#d5e3ee', '#efc6a0'];
const SHUTTERS = ['#3f7d6b', '#2f5f8f', '#b2453f', '#6b8f3a', '#7a5aa0', '#d08a2e', '#3a6f8a'];
const PETALS = ['#e2394a', '#ff7a9a', '#ffffff', '#f6b93b', '#d6336c', '#ff9f43'];
const ACCENT = { projects: '#7bd3c7', blog: '#f7a072', cv: '#9ab8ff', contact: '#f6d988' };
const TRIM = '#efe6d3', IRON = '#1f2124', STONE = '#9a9286';
const GENERIC = ['Simitçi', 'Plak Evi', 'Pastane', 'Çiçekçi', 'Kahve Evi', 'Sahaf', 'Lokanta', 'Optik', 'Şekerci', 'Kırtasiye', 'Terzi', 'Fotoğrafçı', 'Saatçi', 'Muhallebici', 'Börekçi', 'Antika', 'Lokumcu', 'Kunduracı', 'Şapkacı', 'Kitapçı'];
const GENERIC_EN = ['Simit Bakery', 'Record Shop', 'Patisserie', 'Florist', 'Coffee House', 'Old Books', 'Diner', 'Optician', 'Sweet Shop', 'Stationery', 'Tailor', 'Photo Studio', 'Watchmaker', 'Pudding Shop', 'Börek Bakery', 'Antiques', 'Turkish Delight', 'Cobbler', 'Hatter', 'Bookshop'];
// canvas size that matches a sign plane, so letters keep their shape
const fit = (pw, ph, h) => ({ w: Math.min(4096, Math.round(h * pw / ph)), h });
const SIGN_BG = ['#1d2a24', '#3a1d1d', '#1e2638', '#2c2418', '#16302f', '#3b2c14', '#25233a'];

export function buildWorld(scene, opt) {
  const { quality, shops: shopDefs } = opt;
  const NAMES = opt.lang === 'en' ? GENERIC_EN : GENERIC;
  const r = rnd(20241216);
  const aniso = quality.aniso;
  const glowTex = glow();
  const mm0 = new THREE.Matrix4();
  const out = { colliders: [], shops: [], lamps: [], update: null, clickables: [] };

  // ---------- materials ----------
  const mWall = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0.02, map: plaster() });
  const mIron = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.55 });
  const mGlass = new THREE.MeshStandardMaterial({ color: 0x27313f, roughness: 0.12, metalness: 0.7 });
  const mLit = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0x39404a, roughness: 0.25, metalness: 0.3, emissive: 0xffc27a, emissiveIntensity: 0 });
  mLit.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;'); };
  const shopTex = shopInterior();
  const mShop = new THREE.MeshStandardMaterial({ vertexColors: true, map: shopTex, emissiveMap: shopTex, roughness: 0.25, metalness: 0.15, emissive: 0xffffff, emissiveIntensity: 0.3 });
  mShop.onBeforeCompile = mLit.onBeforeCompile;
  const mLamp = new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffd58a, emissiveIntensity: 0.2, roughness: 0.3 });
  const mBulb = new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc46b, emissiveIntensity: 0.2 });
  const mPaint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
  const mFlag = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });

  // ---------- ground ----------
  const cob = cobbles(aniso);
  const L = STREET.len + 40;
  cob.map.repeat.set(STREET.half * 2 / 2.6, L / 2.6); cob.bump.repeat.copy(cob.map.repeat);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(STREET.half * 2, L), new THREE.MeshStandardMaterial({ map: cob.map, bumpMap: cob.bump, bumpScale: 2.2, roughness: 0.82, color: 0xffffff }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);
  const sl = slabs(aniso); sl.repeat.set(1, L / 1.6);
  for (const s of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(1.6, L), new THREE.MeshStandardMaterial({ map: sl, roughness: 0.75 }));
    strip.rotation.x = -Math.PI / 2; strip.position.set(s * (STREET.half - 0.8), 0.012, 0); strip.receiveShadow = true;
    scene.add(strip);
  }
  // rails
  const rails = new Batch();
  for (const x of [-0.72, 0.72]) {
    rails.box(0.2, 0.01, L, x, 0.006, 0, '#3a3633');
    rails.box(0.07, 0.03, L, x, 0.018, 0, '#a9aeb3');
  }
  scene.add(rails.mesh(mIron, { cast: false }));

  // ---------- facades ----------
  const walls = new Batch(), iron = new Batch(), glass = new Batch(), lit = new Batch(), shopGlass = new Batch(), paint = new Batch();
  let shutterCol = null, flowerChance = 0;
  const P = (s, n) => s * STREET.half - s * n; // world x of a point n metres out from a facade
  const B = (b, s, dn, h, wa, n, y, a, col, rot) => b.box(dn, h, wa, P(s, n), y, a, col, rot);

  function windowAt(s, a, y, w, h, wallCol, lightChance, deep) {
    const n0 = deep || 0;
    B(walls, s, 0.14, h + 0.36, w + 0.36, n0 + 0.03, y, a, TRIM);               // surround
    B(walls, s, 0.22, 0.22, w + 0.7, n0 + 0.1, y + h / 2 + 0.3, a, TRIM);        // lintel
    B(walls, s, 0.2, 0.1, w + 0.5, n0 + 0.09, y - h / 2 - 0.2, a, TRIM);        // sill
    B(walls, s, 0.1, 0.18, w * 0.5, n0 + 0.1, y + h / 2 + 0.52, a, TRIM);         // keystone
    const isLit = r() < lightChance;
    const tint = isLit ? new THREE.Color().setHSL(0.09 + r() * 0.05, 0.6 + r() * 0.3, 0.45 + r() * 0.2) : null;
    B(isLit ? lit : glass, s, 0.06, h, w, n0 + 0.06, y, a, isLit ? tint : '#ffffff');
    B(iron, s, 0.05, h, 0.05, n0 + 0.1, y, a, '#e9e2d0');                          // mullion
    B(iron, s, 0.05, 0.05, w, n0 + 0.1, y + h * 0.18, a, '#e9e2d0');
    if (shutterCol && !deep) for (const e of [-1, 1]) {           // painted shutters, folded open
      B(paint, s, 0.07, h + 0.1, w * 0.48, 0.08, y, a + e * (w / 2 + 0.2 + w * 0.24), shutterCol);
      for (let k = 0; k < 4; k++) B(paint, s, 0.03, 0.04, w * 0.4, 0.13, y - h / 2 + 0.25 + k * (h - 0.4) / 3, a + e * (w / 2 + 0.2 + w * 0.24), new THREE.Color(shutterCol).offsetHSL(0, 0, -0.08));
    }
    if (!deep && r() < flowerChance) {                             // window box with geraniums
      B(paint, s, 0.34, 0.24, w + 0.2, 0.28, y - h / 2 - 0.36, a, '#8a5a3c');
      const n = quality.detail > 1 ? 7 : 4, pc = PETALS[(r() * PETALS.length) | 0];
      for (let k = 0; k < n; k++) {
        const z = a - (w + 0.05) / 2 + (w + 0.05) * (k + 0.5) / n;
        paint.sphere(0.13, P(s, 0.3), y - h / 2 - 0.17, z, k % 2 ? '#4f8a3c' : '#5f9a44', 6, 0.8);
        paint.sphere(0.08, P(s, 0.36), y - h / 2 - 0.06 + (r() - 0.5) * 0.06, z + (r() - 0.5) * 0.1, r() < 0.8 ? pc : '#ffffff', 6);
      }
    }
  }

  function storefront(s, a, W, frame, generic, name) {
    const gw = W - 1.6;
    const pier = (W - gw) / 2;                                                       // painted wooden front, open in the middle
    for (const e of [-1, 1]) B(walls, s, 0.3, 4.6, pier, 0.06, 2.3, a + e * (W - pier) / 2, frame);
    B(walls, s, 0.3, 1.3, gw, 0.06, 3.95, a, frame);
    B(walls, s, 0.36, 0.7, W - 0.4, 0.16, 3.95, a, frame);                            // fascia
    if (generic) {
      const tint = new THREE.Color().setHSL(0.08 + r() * 0.06, 0.2 + r() * 0.25, 0.72 + r() * 0.2);
      const v = (r() * 4) | 0;
      shopGlass.boxUV(0.05, 2.7, gw, P(s, 0.24), 1.95, a, tint, v / 4, 1 / 4);
    }
    for (let i = 0; i <= 3; i++) B(walls, s, 0.12, 2.8, 0.1, 0.3, 1.95, a - gw / 2 + (gw / 3) * i, frame);
    B(walls, s, 0.14, 0.12, gw, 0.3, 3.3, a, frame);
    B(walls, s, 0.4, 0.3, gw + 0.3, 0.2, 0.45, a, STONE);                             // stall riser
    if (generic && name) {
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(W - 1.2, 0.52), new THREE.MeshStandardMaterial({ map: signTexture(name, { ...fit(W - 1.2, 0.52, 160), scale: 0.62, bg: SIGN_BG[(r() * SIGN_BG.length) | 0] }), roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0 }));
      sign.position.set(P(s, 0.36), 3.95, a); sign.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2;
      sign.material.emissiveMap = sign.material.map;
      scene.add(sign); signs.push(sign.material);
      if (r() < 0.85) { // striped awning
        const aw = new THREE.Group(); const cols = [r() < 0.5 ? frame : SHUTTERS[(r() * SHUTTERS.length) | 0], '#fbf3e2'];
        const ab = new Batch();
        const steps = Math.max(4, Math.round(gw / 0.6));
        for (let i = 0; i < steps; i++) {
          ab.box(1.3, 0.06, gw / steps, 0, 0, -gw / 2 + gw / steps * (i + 0.5), cols[i % 2]);
          ab.cyl(gw / steps / 2, gw / steps / 2, 0.06, -s * 0.65, -0.02, -gw / 2 + gw / steps * (i + 0.5), cols[i % 2], 10, [0, 0, 0]); // scalloped edge
        }
        const m = ab.mesh(mWall); aw.add(m);
        aw.position.set(P(s, 0.75), 3.35, a); aw.rotation.z = s < 0 ? -0.35 : 0.35;
        scene.add(aw);
      }
    }
  }

  function building(s, a, W, wallCol, shop) {
    const floors = 3 + ((r() * 3) | 0);
    const fh = 3.3, gh = 4.6, H = gh + floors * fh + 0.4;
    const open = shop && !shop.generic; // portfolio shops keep their ground floor hollow
    shutterCol = r() < 0.6 ? SHUTTERS[(r() * SHUTTERS.length) | 0] : null;
    flowerChance = r() < 0.7 ? 0.35 + r() * 0.45 : 0;
    if (open) { B(walls, s, 12, H - gh, W, -6, gh + (H - gh) / 2, a, wallCol); B(walls, s, 7.6, gh, W, -8.2, gh / 2, a, wallCol); }
    else B(walls, s, 12, H, W, -6, H / 2, a, wallCol);
    // pilasters
    for (const e of [-1, 1]) B(walls, s, 0.22, H - gh, 0.55, 0.1, gh + (H - gh) / 2, a + e * (W / 2 - 0.28), TRIM);
    // cornices
    B(walls, s, 0.5, 0.32, W + 0.1, 0.24, gh + 0.05, a, TRIM);
    for (let f = 1; f < floors; f++) B(walls, s, 0.24, 0.14, W, 0.12, gh + f * fh, a, TRIM);
    B(walls, s, 0.9, 0.45, W + 0.3, 0.42, H - 0.3, a, TRIM);
    B(walls, s, 0.5, 0.18, W + 0.2, 0.22, H - 0.62, a, new THREE.Color(TRIM).multiplyScalar(0.85));
    if (quality.detail > 1) for (let x = -W / 2 + 0.3; x < W / 2 - 0.2; x += 0.45) B(walls, s, 0.3, 0.16, 0.18, 0.28, H - 0.86, a + x, TRIM); // dentils
    B(walls, s, 0.4, 0.9, W, -0.2, H + 0.45, a, new THREE.Color(wallCol).multiplyScalar(0.92)); // parapet
    for (let c = 0; c < 1 + (r() * 2 | 0); c++) {                    // chimneys peeking over the roof
      const cz = a + (r() - 0.5) * (W - 2), cn = -1.5 - r() * 3;
      B(walls, s, 0.6, 1.4, 0.6, cn, H + 0.8, cz, '#b0705a'); B(walls, s, 0.75, 0.14, 0.75, cn, H + 1.55, cz, TRIM);
    }
    // potted plants on top of the parapet
    if (r() < 0.4) for (let k = 0; k < 3; k++) { const z = a + (k - 1) * W * 0.28; B(paint, s, 0.4, 0.35, 0.4, 0.0, H + 1.07, z, '#b4653f'); paint.sphere(0.32, P(s, 0.0), H + 1.45, z, '#5f9a44', 8, 0.9); }

    // bay window (cumba) on some buildings
    const cumba = W > 8 && r() < 0.45;
    const cw = 3.4;
    if (cumba) {
      const top = gh + (floors - 0.15) * fh, bot = gh + fh * 0.12;
      B(walls, s, 1.15, top - bot, cw, 0.58, (top + bot) / 2, a, new THREE.Color(wallCol).offsetHSL(0, 0, -0.04));
      B(walls, s, 1.35, 0.25, cw + 0.3, 0.62, top + 0.1, a, TRIM);
      B(walls, s, 1.3, 0.3, cw + 0.2, 0.6, bot - 0.1, a, TRIM);
      for (let k = 0; k < 6; k++) B(walls, s, 0.5, 0.35, 0.18, 0.5, bot - 0.45, a - cw / 2 + 0.3 + k * (cw - 0.6) / 5, TRIM, [0, 0, 0]); // brackets
    }
    // windows
    const k = Math.max(2, Math.floor((W - 1.4) / 2.25));
    const step = (W - 1.4) / k;
    const lightChance = 0.4 + r() * 0.3;
    const balcony = r() < 0.55 ? 1 + ((r() * (floors - 1)) | 0) : -1;
    for (let f = 0; f < floors; f++) {
      const y = gh + f * fh + fh * 0.52;
      for (let i = 0; i < k; i++) {
        const x = -(W - 1.4) / 2 + step * (i + 0.5);
        if (cumba && Math.abs(x) < cw / 2 + 0.2) continue;
        windowAt(s, a + x, y, 1.05, 1.95, wallCol, lightChance);
      }
      if (cumba) for (const x of [-1.05, 0, 1.05]) {
        const isLit = r() < lightChance;
        const tint = isLit ? new THREE.Color().setHSL(0.1, 0.7, 0.5 + r() * 0.15) : null;
        B(isLit ? lit : glass, s, 0.06, 1.9, 0.8, 1.17, y, a + x, isLit ? tint : '#ffffff');
        B(walls, s, 0.1, 2.1, 0.16, 1.2, y, a + x + 0.48, TRIM);
      }
      if (f === balcony) { // wrought-iron balcony
        const bw = cumba ? (W - cw) / 2 - 0.6 : W * 0.7;
        const centres = cumba ? [-(cw / 2 + bw / 2 + 0.2), cw / 2 + bw / 2 + 0.2] : [0];
        for (const c of centres) {
          const y0 = gh + f * fh + 0.05;
          B(walls, s, 1.0, 0.16, bw, 0.5, y0, a + c, TRIM);
          B(iron, s, 0.05, 0.05, bw, 0.98, y0 + 0.95, a + c, IRON);
          B(iron, s, 0.05, 0.05, bw, 0.98, y0 + 0.2, a + c, IRON);
          const nb = Math.round(bw / (quality.detail > 1 ? 0.16 : 0.32));
          for (let j = 0; j <= nb; j++) B(iron, s, 0.03, 0.75, 0.03, 0.98, y0 + 0.57, a + c - bw / 2 + (bw / nb) * j, IRON);
          for (const e of [-1, 1]) B(iron, s, 0.95, 0.05, 0.05, 0.5, y0 + 0.95, a + c + e * bw / 2, IRON);
          for (const e of [-0.36, 0.36]) if (r() < 0.7) { const z = a + c + e * bw; B(paint, s, 0.34, 0.34, 0.34, 0.5, y0 + 0.25, z, '#b4653f'); paint.sphere(0.3, P(s, 0.5), y0 + 0.62, z, '#4f8a3c', 8); paint.sphere(0.08, P(s, 0.7), y0 + 0.75, z + 0.1, PETALS[(r() * PETALS.length) | 0], 6); }
        }
      }
    }
    if (shop) storefront(s, a, W, shop.frame, shop.generic, shop.name);
    return H;
  }

  // lots along each side; portfolio shops get fixed slots
  const fixed = { '-1': [], '1': [] };
  for (const d of shopDefs) fixed[d.side].push(d);
  const signs = [];
  for (const s of [-1, 1]) {
    const slots = fixed[s].map(d => ({ a: d.z, w: d.width, def: d })).sort((p, q) => q.a - p.a);
    let z = STREET.zMax + 14;
    const end = STREET.zMin - 14;
    const lots = [];
    const fill = (from, to) => { // fill [to, from] (from > to) with random widths
      let span = from - to; const ws = [];
      while (span > 0.01) { let w = 7 + r() * 4; if (span - w < 7) w = span; ws.push(w); span -= w; }
      let c = from; for (const w of ws) { lots.push({ a: c - w / 2, w }); c -= w; }
    };
    for (const sl of slots) { fill(z, sl.a + sl.w / 2); lots.push(sl); z = sl.a - sl.w / 2; }
    fill(z, end);
    for (const lot of lots) {
      const col = WALLS[(r() * WALLS.length) | 0];
      if (lot.def) {
        building(s, lot.a, lot.w, lot.def.wall || col, { frame: lot.def.frame });
        out.shops.push(portfolioShop(s, lot.a, lot.w, lot.def));
      } else {
        building(s, lot.a, lot.w, col, { frame: new THREE.Color().setHSL(r(), 0.35, 0.18 + r() * 0.12), generic: true, name: NAMES[(r() * NAMES.length) | 0] });
      }
    }
  }

  // ---------- portfolio shops ----------
  function portfolioShop(s, a, W, d) {
    const gw = W - 1.6;
    const grp = new THREE.Group(); scene.add(grp);
    // clear glass, so the lit interior shows through
    const g = new THREE.Mesh(new THREE.PlaneGeometry(gw, 2.7), new THREE.MeshStandardMaterial({ color: 0xa8c4d4, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.9, depthWrite: false }));
    g.position.set(P(s, 0.25), 1.95, a); g.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; grp.add(g);
    // interior room
    const room = new Batch(); const back = 4.2;
    const n0 = -0.05;
    room.box(back, 0.05, gw, P(s, n0 - back / 2), 0.6, a, '#6b4e36');                // floor
    room.box(0.1, 3.0, gw, P(s, n0 - back), 2.1, a, d.inside);                         // back wall
    room.box(back, 3.0, 0.1, P(s, n0 - back / 2), 2.1, a - gw / 2, d.inside);
    room.box(back, 3.0, 0.1, P(s, n0 - back / 2), 2.1, a + gw / 2, d.inside);
    room.box(back, 0.05, gw, P(s, n0 - back / 2), 3.55, a, '#f4e6c8');                // ceiling
    const roomMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, emissive: 0xfff0d8, emissiveIntensity: 0.25 });
    roomMat.onBeforeCompile = mLit.onBeforeCompile;
    const props = new Batch(), glowProps = new Batch();
    const IN = (n, y, z, sx, sy, sz, col, b = props) => b.box(sx, sy, sz, P(s, n0 - n), y, a + z, col);
    if (d.id === 'projects') {
      IN(1.6, 1.25, 0, 1.0, 0.08, gw * 0.7, '#7a5236'); IN(1.6, 0.92, -gw * 0.3, 0.9, 0.65, 0.08, '#5a3c28'); IN(1.6, 0.92, gw * 0.3, 0.9, 0.65, 0.08, '#5a3c28');
      for (const z of [-1.4, 0, 1.4]) { IN(1.75, 1.75, z, 0.06, 0.62, 1.0, '#1a1d26'); IN(1.72, 1.75, z, 0.02, 0.54, 0.92, ['#7bd3c7', '#f7a072', '#9ab8ff'][(z + 1.4) / 1.4 | 0], glowProps); IN(1.75, 1.35, z, 0.2, 0.25, 0.08, '#222'); }
      const poster = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: signTexture('Kloda', { w: 1024, h: 512, bg: '#2f6f6a', fg: '#fbf0da', sub: 'Android · iOS · macOS · Windows', scale: 0.42, edge: '#7bd3c7' }) }));
      poster.position.set(P(s, n0 - 3.94), 2.45, a); poster.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; grp.add(poster);
    } else if (d.id === 'blog') {
      const bc = ['#8d2b2b', '#2b4a6d', '#d6a33b', '#3d6b4a', '#6b3d6b', '#c9c0a8', '#2a2a2a'];
      for (const z of [-gw / 2 + 0.6, gw / 2 - 0.6]) for (let row = 0; row < 5; row++) {
        IN(2.2, 0.85 + row * 0.5, z, 3.2, 0.05, 0.7, '#5b3a22');
        for (let b = 0; b < 16; b++) { const h = 0.3 + r() * 0.12; IN(0.8 + b * 0.18, 0.88 + row * 0.5 + h / 2, z + (r() - 0.5) * 0.1, 0.12, h, 0.42, bc[(r() * bc.length) | 0]); }
      }
      IN(1.4, 1.1, 0, 1.2, 0.06, 1.8, '#6b4a30'); IN(1.4, 0.85, 0, 1.0, 0.5, 1.6, '#4b3322');
      for (let i = 0; i < 6; i++) IN(1.2 + (i % 2) * 0.4, 1.18, -0.6 + (i / 2 | 0) * 0.6, 0.35, 0.06, 0.26, bc[i]);
    } else if (d.id === 'cv') {
      IN(2.4, 1.2, 0.3, 1.1, 0.07, 2.2, '#3b2a1f'); IN(2.4, 0.85, 0.3, 1.0, 0.6, 2.0, '#2c2019');
      IN(2.9, 1.0, 0.3, 0.5, 0.9, 0.6, '#7a2f2f');
      for (const [y, z] of [[2.3, -1.2], [2.3, 0], [2.3, 1.2], [1.6, -1.2]]) { IN(3.95, y, z, 0.05, 0.55, 0.75, '#c9a54a'); IN(3.92, y, z, 0.02, 0.45, 0.62, '#fff5de', glowProps); }
      IN(1.0, 1.0, -gw / 2 + 0.6, 0.1, 2.0, 0.1, '#2a1d14'); IN(1.0, 1.95, -gw / 2 + 0.6, 0.6, 0.5, 0.35, '#2f3d63');
    } else {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) IN(3.9, 1.2 + j * 0.42, -1.4 + i * 0.56, 0.3, 0.36, 0.5, ['#b98a3c', '#8a5a14', '#a8792c'][(i + j) % 3]);
      IN(1.6, 1.15, 0, 0.9, 0.07, 1.8, '#5b3a22'); IN(1.6, 0.85, 0, 0.8, 0.55, 1.6, '#3f2818');
      IN(1.5, 1.26, -0.3, 0.3, 0.12, 0.4, '#1b1b1b'); IN(1.5, 1.4, -0.3, 0.12, 0.2, 0.08, '#1b1b1b');
      for (let i = 0; i < 4; i++) IN(1.4 + (i % 2) * 0.2, 1.2, 0.3 + i * 0.18, 0.26, 0.02, 0.36, '#fbf3e2');
    }
    grp.add(room.mesh(roomMat, { cast: false }));
    const pm = props.mesh(mWall); if (pm) grp.add(pm);
    const gm = glowProps.mesh(new THREE.MeshBasicMaterial({ vertexColors: true })); if (gm) grp.add(gm);
    const light = new THREE.PointLight(0xffd7a0, 0, 9, 1.6); light.position.set(P(s, -1.8), 3.0, a); grp.add(light);

    // main sign (lit) and a hanging blade sign that glows when you're close
    const signMat = new THREE.MeshStandardMaterial({ map: signTexture(d.label, { ...fit(W - 1.0, 0.62, 256), scale: 0.5, bg: d.signBg, fg: '#f6d988', sub: d.sub }), roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.15 });
    signMat.emissiveMap = signMat.map;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(W - 1.0, 0.62), signMat);
    sign.position.set(P(s, 0.38), 3.95, a); sign.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; grp.add(sign);
    const em = emblem(d.id, d.signBg, '#f6d988');
    const bladeMat = new THREE.MeshStandardMaterial({ map: em, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 0.2, side: THREE.DoubleSide });
    const blade = new THREE.Mesh(new THREE.CircleGeometry(0.62, 40), bladeMat);
    blade.position.set(P(s, 1.55), 5.6, a + W * 0.32); grp.add(blade);
    const arm = new Batch();
    arm.box(1.7, 0.06, 0.06, P(s, 0.85), 6.3, a + W * 0.32, IRON);
    arm.cyl(0.012, 0.012, 0.25, P(s, 1.55), 6.2, a + W * 0.32, IRON, 4);
    grp.add(arm.mesh(mIron));
    // a soft halo that pulses when the shop is in reach
    const haloMat = new THREE.SpriteMaterial({ map: glowTex, color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const halo = new THREE.Sprite(haloMat); halo.scale.set(3.2, 3.2, 1); halo.position.copy(blade.position); grp.add(halo);

    // what makes a portfolio shop stand out: a floating gem, a chasing bulb frame
    // around the sign and a glowing welcome ring on the pavement
    const acc = new THREE.Color(ACCENT[d.id] || '#f6d988');
    const gemMat = new THREE.MeshStandardMaterial({ color: acc, emissive: acc, emissiveIntensity: 0.6, roughness: 0.25, metalness: 0.1, flatShading: true });
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), gemMat); gem.scale.y = 1.45;
    gem.position.set(P(s, 2.2), 5.4, a); grp.add(gem);
    const gemHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: acc, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
    gemHalo.scale.set(2.6, 2.6, 1); gemHalo.position.copy(gem.position); grp.add(gemHalo);
    const bulbsA = [], bulbsB = [];
    const sw = W - 1.0, sh0 = 0.62, nb = Math.round(sw / 0.32);
    for (let i = 0; i <= nb; i++) for (const yy of [3.95 + sh0 / 2 + 0.1, 3.95 - sh0 / 2 - 0.1]) (i % 2 ? bulbsA : bulbsB).push(new THREE.Vector3(P(s, 0.44), yy, a - sw / 2 + (sw / nb) * i));
    for (const yy of [3.95]) for (const e of [-1, 1]) bulbsA.push(new THREE.Vector3(P(s, 0.44), yy, a + e * (sw / 2 + 0.12)));
    const bulbMats = [bulbsA, bulbsB].map(list => {
      const m = new THREE.MeshStandardMaterial({ color: 0xfff1c9, emissive: 0xffd27a, emissiveIntensity: 1 });
      const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 8, 6), m, list.length);
      list.forEach((p, i) => { mm0.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, mm0); }); grp.add(im); return m;
    });
    const ringMat = new THREE.MeshBasicMaterial({ color: acc, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.15, 40), ringMat);
    ring.rotation.x = -Math.PI / 2; ring.position.set(P(s, 2.1), 0.035, a); grp.add(ring);
    const rugB = new Batch(); rugB.box(1.4, 0.02, 2.2, P(s, 1.0), 0.02, a, d.signBg); rugB.box(1.2, 0.025, 2.0, P(s, 1.0), 0.022, a, acc);
    grp.add(rugB.mesh(mPaint, { cast: false }));

    sign.userData.shop = d.id; blade.userData.shop = d.id; gem.userData.shop = d.id;
    out.clickables.push(sign, blade, gem);
    const door = new THREE.Vector3(P(s, 2.1), 0, a);
    const look = new THREE.Vector3(P(s, -0.6), 2.2, a);
    return { id: d.id, side: s, z: a, width: W, door, look, signMat, bladeMat, haloMat, light, roomMat, gem, gemMat, gemHalo, bulbMats, ring, ringMat, label: new THREE.Vector3(P(s, 2.2), 6.3, a), focus: 0 };
  }

  scene.add(walls.mesh(mWall), iron.mesh(mIron, { receive: false }), glass.mesh(mGlass, { cast: false }), lit.mesh(mLit, { cast: false }), shopGlass.mesh(mShop, { cast: false }));
  const pm0 = paint.mesh(mPaint); if (pm0) scene.add(pm0);
  // walls along the street edge for the player
  out.colliders.push({ type: 'x', min: -STREET.walk, max: STREET.walk });

  // ---------- lamps ----------
  const posts = new Batch(), heads = new Batch();
  const lampPos = [];
  for (let z = STREET.zMax - 6, i = 0; z > STREET.zMin; z -= 13, i++) {
    for (const s of [-1, 1]) {
      const x = s * 8.15, zz = z + (s > 0 ? 6.5 : 0);
      lampPos.push(new THREE.Vector3(x, 4.55, zz));
      posts.cyl(0.22, 0.3, 0.5, x, 0.25, zz, IRON, 10);
      posts.cyl(0.09, 0.13, 3.9, x, 2.4, zz, IRON, 10);
      posts.cyl(0.14, 0.14, 0.12, x, 1.2, zz, IRON, 10);
      posts.cyl(0.12, 0.08, 0.2, x, 4.25, zz, IRON, 8);
      posts.cyl(0.3, 0.02, 0.32, x, 4.98, zz, IRON, 6);
      posts.sphere(0.05, x, 5.2, zz, IRON, 6);
      for (const e of [[1, 0], [-1, 0], [0, 1], [0, -1]]) posts.box(0.03, 0.55, 0.03, x + e[0] * 0.2, 4.6, zz + e[1] * 0.2, IRON);
      heads.cyl(0.2, 0.13, 0.5, x, 4.6, zz, '#fff', 6);
      out.colliders.push({ type: 'c', x, z: zz, r: 0.35 });
    }
  }
  scene.add(posts.mesh(mIron));
  scene.add(heads.mesh(mLamp, { cast: false }));
  out.lamps = lampPos;

  // glows: haloes around lanterns and light pools on the paving
  const gp = new Float32Array(lampPos.length * 3); lampPos.forEach((p, i) => p.toArray(gp, i * 3));
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(gp, 3));
  const haloMat = new THREE.PointsMaterial({ map: glowTex, color: 0xffcf80, size: 2.6, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: true });
  scene.add(new THREE.Points(pg, haloMat));
  const pools = [];
  for (const p of lampPos) { const q = new THREE.PlaneGeometry(7, 7); q.rotateX(-Math.PI / 2); q.translate(p.x - Math.sign(p.x) * 0.8, 0.02, p.z); pools.push(q); }
  const poolMat = new THREE.MeshBasicMaterial({ map: glowTex, color: 0xffb860, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const poolB = new Batch(); pools.forEach(q => poolB.geo(q, '#ffffff'));
  scene.add(poolB.mesh(poolMat, { cast: false, receive: false }));

  // ---------- tram wire and string lights ----------
  const wires = new Batch();
  wires.cyl(0.012, 0.012, L, 0, 5.85, 0, '#222', 4, [Math.PI / 2, 0, 0]);
  for (let z = STREET.zMax; z > STREET.zMin; z -= 24) {
    wires.cyl(0.01, 0.01, STREET.half * 2, 0, 6.05, z, '#222', 4, [0, 0, Math.PI / 2]);
    wires.box(0.05, 0.25, 0.05, 0, 5.95, z, '#333');
  }
  const bulbPos = [];
  for (let z = STREET.zMax - 10; z > STREET.zMin + 4; z -= 16) {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-STREET.half + 0.3, 8.2, z), new THREE.Vector3(0, 6.6, z + 1.5), new THREE.Vector3(STREET.half - 0.3, 8.2, z));
    wires.geo(new THREE.TubeGeometry(curve, 24, 0.012, 4), '#2a2a2a');
    const n = quality.detail > 1 ? 26 : 16;
    for (let i = 1; i < n; i++) bulbPos.push(curve.getPoint(i / n).add(new THREE.Vector3(0, -0.12, 0)));
  }
  // festive bunting between the rows of lights
  const flags = new Batch(); const FC = ['#e2394a', '#f6b93b', '#3fa7a0', '#ffffff', '#5f7fd6', '#ff8fab'];
  for (let z = STREET.zMax - 18; z > STREET.zMin + 4; z -= 32) {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-STREET.half + 0.3, 9.4, z), new THREE.Vector3(0, 7.6, z - 1), new THREE.Vector3(STREET.half - 0.3, 9.4, z));
    wires.geo(new THREE.TubeGeometry(curve, 20, 0.01, 3), '#2a2a2a');
    const n = 22;
    for (let i = 1; i < n; i++) {
      const p0 = curve.getPoint((i - 0.35) / n), p1 = curve.getPoint((i + 0.35) / n), m = curve.getPoint(i / n);
      const g = new THREE.BufferGeometry().setFromPoints([p0, p1, new THREE.Vector3(m.x, m.y - 0.55, m.z)]);
      g.computeVertexNormals(); flags.geo(g, FC[i % FC.length]);
    }
  }
  const fm = flags.mesh(mFlag, { receive: false }); if (fm) scene.add(fm);
  scene.add(wires.mesh(mIron, { receive: false }));
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), mBulb, bulbPos.length);
  const mm = new THREE.Matrix4(); bulbPos.forEach((p, i) => { mm.makeTranslation(p.x, p.y, p.z); bulbs.setMatrixAt(i, mm); });
  scene.add(bulbs);
  const bp = new Float32Array(bulbPos.length * 3); bulbPos.forEach((p, i) => p.toArray(bp, i * 3));
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  const bulbGlow = new THREE.PointsMaterial({ map: glowTex, color: 0xffc070, size: 0.7, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: true });
  scene.add(new THREE.Points(bg, bulbGlow));

  // ---------- small props: benches and planters ----------
  const props = new Batch();
  for (let z = STREET.zMax - 20; z > STREET.zMin + 10; z -= 26) {
    for (const s of [-1, 1]) {
      const x = s * 7.2, zz = z + s * 4 + (r() - 0.5) * 3;
      if (out.shops.some(sh => sh.side === s && Math.abs(sh.z - zz) < sh.width / 2 + 2)) continue;
      if (r() < 0.5) { // bench
        props.box(0.5, 0.06, 1.8, x, 0.48, zz, '#7a5232'); props.box(0.08, 0.5, 1.8, x + s * 0.25, 0.75, zz, '#7a5232');
        for (const e of [-0.75, 0.75]) props.box(0.5, 0.48, 0.07, x, 0.24, zz + e, IRON);
        out.colliders.push({ type: 'c', x, z: zz, r: 0.9 });
      } else { // planter with a shrub
        props.box(0.9, 0.6, 0.9, x, 0.3, zz, '#8b6a4c');
        props.sphere(0.6, x, 0.95, zz, '#4f6f3a', 10, 0.8); props.sphere(0.38, x + 0.25, 1.3, zz - 0.15, '#5e8244', 8);
        out.colliders.push({ type: 'c', x, z: zz, r: 0.65 });
      }
    }
  }
  scene.add(props.mesh(mWall));

  // ---------- update per frame ----------
  const lights = [];
  for (let i = 0; i < quality.lampLights; i++) { const l = new THREE.PointLight(0xffc98a, 0, 16, 1.7); scene.add(l); lights.push(l); }
  out.update = (night, focus, time) => {
    const n = night;
    mLit.emissiveIntensity = 1.6 * n;
    mShop.emissiveIntensity = 0.3 + 0.55 * n;
    mLamp.emissiveIntensity = 0.2 + 3.2 * n;
    mBulb.emissiveIntensity = 0.1 + 3.0 * n;
    haloMat.opacity = 0.75 * n; bulbGlow.opacity = 0.9 * n; poolMat.opacity = 0.42 * n;
    for (const m of signs) m.emissiveIntensity = 0.7 * n;
    for (const sh of out.shops) {
      const f = sh.focus;
      sh.signMat.emissiveIntensity = 0.15 + 0.7 * n + 0.5 * f;
      sh.bladeMat.emissiveIntensity = 0.2 + 0.6 * n + (0.6 + 0.4 * Math.sin(time * 5)) * f;
      sh.haloMat.opacity = f * (0.55 + 0.25 * Math.sin(time * 5)) + 0.15 * n;
      sh.light.intensity = (0.5 + 1.1 * n) * 4;
      sh.roomMat.emissiveIntensity = 0.12 + 0.12 * n;
      sh.gem.rotation.y = time * 1.4; sh.gem.position.y = 5.4 + Math.sin(time * 2 + sh.z) * 0.18;
      sh.gemHalo.position.y = sh.gem.position.y; sh.gemHalo.material.opacity = 0.35 + 0.35 * n + 0.3 * f;
      sh.gemMat.emissiveIntensity = 0.5 + 0.9 * n + 0.6 * f;
      const chase = Math.floor(time * 3) % 2;
      sh.bulbMats[0].emissiveIntensity = (chase ? 2.4 : 0.5) * (0.5 + n);
      sh.bulbMats[1].emissiveIntensity = (chase ? 0.5 : 2.4) * (0.5 + n);
      const pr = (time * 0.7 + sh.z * 0.1) % 1;
      sh.ring.scale.setScalar(0.8 + pr * 0.7 + 0.4 * f); sh.ringMat.opacity = (1 - pr) * (0.35 + 0.25 * n) + 0.25 * f;
    }
    // move the few real lights to the lamps nearest the player
    if (lights.length) {
      const near = lampPos.map(p => [p, Math.abs(p.z - focus.z) + Math.abs(p.x - focus.x) * 0.3]).sort((p, q) => p[1] - q[1]);
      lights.forEach((l, i) => { const p = near[i][0]; l.position.set(p.x - Math.sign(p.x) * 0.4, p.y - 0.3, p.z); l.intensity = 9 * n; });
    }
  };
  return out;
}
