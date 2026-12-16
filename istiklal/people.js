// Stylized people: the player and the passers-by share one rig. Every part
// shares geometry and a small material cache, so a crowd stays cheap.
import * as THREE from 'three';

const G = {
  torso: new THREE.CapsuleGeometry(0.2, 0.34, 4, 10),
  hips: new THREE.CapsuleGeometry(0.17, 0.08, 4, 10),
  head: new THREE.SphereGeometry(0.14, 16, 12),
  hair: new THREE.SphereGeometry(0.152, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
  neck: new THREE.CylinderGeometry(0.055, 0.06, 0.12, 8),
  arm: new THREE.CapsuleGeometry(0.052, 0.46, 4, 8),
  hand: new THREE.SphereGeometry(0.05, 8, 6),
  leg: new THREE.CapsuleGeometry(0.075, 0.62, 4, 8),
  shoe: new THREE.BoxGeometry(0.12, 0.08, 0.24),
  skirt: new THREE.CylinderGeometry(0.17, 0.3, 0.5, 12, 1, true),
  hat: new THREE.CylinderGeometry(0.13, 0.15, 0.12, 14),
  brim: new THREE.CylinderGeometry(0.24, 0.24, 0.02, 16),
  bag: new THREE.BoxGeometry(0.26, 0.32, 0.12),
  scarf: new THREE.TorusGeometry(0.11, 0.045, 6, 14),
  eye: new THREE.SphereGeometry(0.016, 6, 4),
};
const cache = new Map();
function mat(c, rough = 0.8) {
  const k = c + rough;
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: rough }));
  return cache.get(k);
}
function part(geo, color, x, y, z, parent, rough) {
  const m = new THREE.Mesh(geo, mat(color, rough));
  m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
}

const SKIN = ['#f1c9a5', '#e2b48f', '#c99470', '#a8754f', '#7d5438', '#f5d6bc'];
const HAIR = ['#1c1410', '#3b2617', '#5a3b22', '#8a6a46', '#c7a36a', '#9a9a9a', '#2a1e18', '#6b2f1e'];
const TOPS = ['#b3202a', '#2f4f6f', '#3f6b4f', '#d9a441', '#6b4c8a', '#e8e0cf', '#30343f', '#a65b3a', '#5f7f8f', '#8a2d4a', '#c66f4a', '#2b5a5a'];
const BOTTOMS = ['#2b3242', '#3a3a3a', '#5a4a3a', '#1f2a44', '#6b6658', '#433528', '#26262c'];

// look = { skin, hair, top, bottom, shoes, skirt, hat, bag, scarf, h }
export function makePerson(look) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const s = look.h || 1; body.scale.setScalar(s);
  part(G.hips, look.bottom, 0, 0.98, 0, body).scale.set(1.05, 1, 0.8);
  const torso = part(G.torso, look.top, 0, 1.3, 0, body); torso.scale.set(1.12, 1, 0.78);
  part(G.neck, look.skin, 0, 1.6, 0, body);
  const head = new THREE.Group(); head.position.set(0, 1.74, 0); body.add(head);
  part(G.head, look.skin, 0, 0, 0, head);
  const hair = part(G.hair, look.hair, 0, 0.012, -0.012, head); hair.rotation.x = -0.25;
  if (look.longHair) { const h2 = part(G.torso, look.hair, 0, -0.1, -0.08, head); h2.scale.set(0.72, 0.42, 0.45); }
  for (const e of [-1, 1]) { const ey = part(G.eye, '#1a1a1a', e * 0.05, 0.02, 0.128, head); ey.castShadow = false; }
  if (look.hat) { part(G.hat, look.hat, 0, 0.13, 0, head); part(G.brim, look.hat, 0, 0.08, 0, head); }
  if (look.scarf) { const sc = part(G.scarf, look.scarf, 0, 1.56, 0.01, body); sc.rotation.x = Math.PI / 2; }
  if (look.skirt) part(G.skirt, look.skirt, 0, 0.82, 0, body).material.side = THREE.DoubleSide;
  if (look.bag) { const b = part(G.bag, look.bag, 0, 1.3, -0.2, body); b.scale.set(1.1, 1.05, 1); }

  const limb = (x, y, geo, color, len, handColor) => {
    const p = new THREE.Group(); p.position.set(x, y, 0); body.add(p);
    part(geo, color, 0, -len / 2, 0, p);
    if (handColor) part(G.hand, handColor, 0, -len - 0.02, 0, p);
    return p;
  };
  const armL = limb(-0.27, 1.5, G.arm, look.top, 0.56, look.skin);
  const armR = limb(0.27, 1.5, G.arm, look.top, 0.56, look.skin);
  armL.rotation.z = 0.08; armR.rotation.z = -0.08;
  const legL = limb(-0.1, 0.98, G.leg, look.bottom, 0.82);
  const legR = limb(0.1, 0.98, G.leg, look.bottom, 0.82);
  for (const l of [legL, legR]) { const sh = part(G.shoe, look.shoes || '#2a2a2a', 0, -0.86, 0.05, l); sh.castShadow = true; }

  let phase = Math.random() * 6, idleT = Math.random() * 10;
  // speed in m/s; the stride follows it, so feet don't slide
  root.userData.animate = (dt, speed) => {
    const walk = Math.min(1, speed / 1.2);
    phase += dt * (2.2 + speed * 2.6);
    idleT += dt;
    const sw = Math.sin(phase) * 0.62 * walk;
    legL.rotation.x = sw; legR.rotation.x = -sw;
    armL.rotation.x = -sw * 0.8; armR.rotation.x = sw * 0.8;
    body.position.y = Math.abs(Math.cos(phase)) * 0.05 * walk;
    body.rotation.z = Math.sin(phase) * 0.025 * walk;
    // breathing and a slow look around when standing
    const idle = 1 - walk;
    torso.scale.y = 1 + Math.sin(idleT * 2.1) * 0.012 * idle;
    head.rotation.y = Math.sin(idleT * 0.6) * 0.35 * idle;
    armL.rotation.x += Math.sin(idleT * 2.1) * 0.03 * idle;
  };
  return root;
}

export function randomLook(r) {
  const pick = a => a[(r() * a.length) | 0];
  const skirt = r() < 0.22 ? pick(['#7a2b3a', '#2f4f6f', '#3a3a3a', '#8a6a3a', '#4f6b4f']) : null;
  return {
    skin: pick(SKIN), hair: pick(HAIR), top: pick(TOPS), bottom: skirt ? '#2a2a2e' : pick(BOTTOMS),
    shoes: pick(['#2a2a2a', '#5a3b22', '#e8e4dc', '#1a1a1a']), skirt, longHair: r() < 0.35,
    hat: r() < 0.12 ? pick(['#2a2a2a', '#6b5a3a', '#8a2d2d']) : null,
    bag: r() < 0.3 ? pick(['#5a3b22', '#2a2a2a', '#8a6a46', '#3f4f6b']) : null,
    scarf: r() < 0.15 ? pick(['#b3202a', '#d9a441', '#e8e0cf']) : null,
    h: 0.92 + r() * 0.14,
  };
}

// The player: navy jacket, peach scarf and a camera bag, after the story's hero.
export const PLAYER_LOOK = { skin: '#e2b48f', hair: '#2a1d14', top: '#2d3a5c', bottom: '#30384a', shoes: '#efe9de', scarf: '#f7a072', bag: '#7a5232', h: 1.0 };

export class Crowd {
  constructor(scene, count, colliders, seed = 9) {
    let s = seed; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    this.r = r; this.people = [];
    for (let i = 0; i < count; i++) {
      const p = makePerson(randomLook(r));
      const side = r() < 0.5 ? -1 : 1;
      const st = {
        obj: p, x: side * (2.2 + r() * 5.2), z: -95 + r() * 190, dir: r() < 0.5 ? -1 : 1,
        speed: 0.8 + r() * 0.8, cur: 0, pause: 0, laneX: 0, shop: r() < 0.18,
      };
      st.laneX = st.x;
      if (st.shop) { st.x = side * 8.6; st.laneX = st.x; st.speed = 0; st.dir = 0; p.rotation.y = side < 0 ? -Math.PI / 2 : Math.PI / 2; }
      p.position.set(st.x, 0, st.z);
      scene.add(p); this.people.push(st);
    }
    this.colliders = colliders;
  }
  update(dt, player, tram, cam) {
    for (const st of this.people) {
      const p = st.obj;
      // skip animating people far behind the camera's view
      const far = Math.abs(st.z - cam.z) > 70;
      if (st.shop) {
        if ((st.pause -= dt) < 0) { st.pause = 4 + this.r() * 8; }
        if (!far) p.userData.animate(dt, 0);
        continue;
      }
      if (st.pause > 0) { st.pause -= dt; st.cur = Math.max(0, st.cur - dt * 2); }
      else { st.cur += (st.speed - st.cur) * Math.min(1, dt * 2); if (this.r() < dt * 0.02) st.pause = 1 + this.r() * 3; }
      st.z += st.dir * st.cur * dt;
      if (st.z < -100) { st.z = 100; } else if (st.z > 100) { st.z = -100; }
      // make room for the player and the tram
      let tx = st.laneX;
      const dz = st.z - player.z, dx = st.x - player.x;
      if (Math.abs(dz) < 3 && Math.abs(dx) < 1.3) tx = player.x + (dx >= 0 ? 1 : -1) * 1.6;
      if (tram && Math.abs(st.z - tram.z) < 7 && Math.abs(st.x) < 2.2) tx = Math.sign(st.x || 1) * 2.4;
      for (const c of this.colliders) if (c.type === 'c' && Math.abs(c.z - st.z) < 1.4 && Math.abs(c.x - st.x) < c.r + 0.4) tx = st.x + (st.x > c.x ? 0.6 : -0.6);
      tx = THREE.MathUtils.clamp(tx, -8.9, 8.9);
      const vx = (tx - st.x) * Math.min(1, dt * 1.5);
      st.x += vx;
      p.position.set(st.x, 0, st.z);
      const want = Math.atan2(vx / Math.max(dt, 1e-3), st.dir * st.cur + 1e-4);
      p.rotation.y += (want - p.rotation.y) * Math.min(1, dt * 6);
      if (!far) p.userData.animate(dt, st.cur);
    }
  }
}
