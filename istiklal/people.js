// Stylized people: the player and the passers-by share one rig. Every part
// shares geometry and a small material cache, so a crowd stays cheap.
import * as THREE from 'three';
import { heart } from './cats.js';

const G = {
  torso: new THREE.CapsuleGeometry(0.2, 0.2, 6, 14),
  hips: new THREE.CapsuleGeometry(0.17, 0.04, 6, 12),
  head: new THREE.SphereGeometry(0.27, 32, 24),
  hair: new THREE.SphereGeometry(0.296, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.56),
  fringe: new THREE.SphereGeometry(0.3, 32, 8, Math.PI * 0.2, Math.PI * 0.6, Math.PI * 0.2, Math.PI * 0.15),
  bun: new THREE.SphereGeometry(0.12, 18, 14),
  curl: new THREE.SphereGeometry(0.075, 12, 9),
  beard: new THREE.SphereGeometry(0.26, 32, 12, Math.PI * 0.1, Math.PI * 0.8, Math.PI * 0.6, Math.PI * 0.27),
  lens: new THREE.SphereGeometry(0.06, 14, 8),
  arm: new THREE.CapsuleGeometry(0.06, 0.26, 4, 10),
  hand: new THREE.SphereGeometry(0.07, 10, 8),
  leg: new THREE.CapsuleGeometry(0.08, 0.32, 4, 10),
  shoe: new THREE.SphereGeometry(0.1, 12, 8),
  skirt: new THREE.CylinderGeometry(0.18, 0.3, 0.32, 16, 1, true),
  hat: new THREE.CylinderGeometry(0.2, 0.24, 0.16, 18),
  brim: new THREE.CylinderGeometry(0.38, 0.38, 0.025, 20),
  bag: new THREE.BoxGeometry(0.24, 0.26, 0.1),
  scarf: new THREE.TorusGeometry(0.15, 0.06, 8, 18),
  eye: new THREE.SphereGeometry(0.042, 12, 10),
  shine: new THREE.SphereGeometry(0.014, 6, 4),
  cheek: new THREE.CircleGeometry(0.05, 14),
  smile: new THREE.TorusGeometry(0.045, 0.011, 6, 12, Math.PI),
};
const cache = new Map();
const SHINE = new THREE.MeshBasicMaterial({ color: 0xffffff });
const CHEEK = new THREE.MeshBasicMaterial({ color: 0xf2a39a, transparent: true, opacity: 0.18, depthWrite: false });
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
  const s = look.h || 1; body.scale.setScalar(s * 1.08);
  part(G.hips, look.bottom, 0, 0.6, 0, body).scale.set(1.05, 1, 0.85);
  const torso = part(G.torso, look.top, 0, 0.86, 0, body); torso.scale.set(1.08, 1, 0.86);
  const head = new THREE.Group(); head.position.set(0, 1.33, 0); body.add(head);
  part(G.head, look.skin, 0, 0, 0, head, 0.65).scale.set(1, 0.94, 0.96);
  const hair = part(G.hair, look.hair, 0, 0.02, -0.02, head); hair.rotation.x = -0.3; hair.scale.set(1.02, 0.96, 1.0);
  { const f = part(G.fringe, look.hair, 0, 0.0, 0.004, head); f.rotation.x = -0.05; f.scale.set(1, 0.94, 0.97); f.castShadow = false; }
  if (look.longHair) { const h2 = part(G.torso, look.hair, 0, -0.16, -0.12, head); h2.scale.set(1.15, 0.6, 0.6); }
  if (look.bun) part(G.bun, look.hair, 0, 0.27, -0.12, head);
  // short curly hair: a crown of little curls over the cap
  if (look.curly) for (let i = 0; i < 16; i++) {
    const a = i * 2.4, rr = 0.1 + (i % 4) * 0.045, y = 0.25 - rr * 0.55;
    const c = part(G.curl, look.hair, Math.sin(a) * rr, y, Math.cos(a) * rr - 0.03, head); c.castShadow = false;
  }
  // a full beard along the jaw, and a moustache
  if (look.beard) {
    const b = part(G.beard, look.beard, 0, 0.0, 0.0, head); b.scale.set(1.08, 1.0, 1.05); b.castShadow = false;
    const mo = part(G.curl, look.beard, 0, -0.04, 0.245, head); mo.scale.set(1.25, 0.32, 0.4); mo.castShadow = false;
  }
  // sunglasses pushed up on the head
  if (look.shades) for (const e of [-1, 1]) {
    const l = part(G.lens, '#1c1a1e', e * 0.075, 0.22, 0.13, head, 0.2); l.scale.set(1, 0.7, 0.35); l.rotation.x = -0.9; l.castShadow = false;
  }
  // a long bead necklace
  if (look.beads) for (let i = 0; i < 9; i++) {
    const a = -1.0 + i * 0.25;
    const bd = part(G.shine, look.beads, Math.sin(a) * 0.17, 1.12 - Math.cos(a) * 0.12, 0.15 + Math.cos(a) * 0.02, body); bd.scale.setScalar(1.6);
  }
  // big shiny eyes, rosy cheeks and a small smile
  for (const e of [-1, 1]) {
    const ey = part(G.eye, '#1d1a22', e * 0.095, 0.005, 0.235, head, 0.3); ey.scale.set(0.85, 1.15, 0.55); ey.castShadow = false;
    const sh = new THREE.Mesh(G.shine, SHINE); sh.position.set(e * 0.095 + 0.014, 0.03, 0.262); head.add(sh);
    const ck = new THREE.Mesh(G.cheek, CHEEK); ck.position.set(e * 0.155, -0.065, 0.215); ck.rotation.y = e * 0.62; ck.scale.setScalar(0.8); head.add(ck);
  }
  const sm = part(G.smile, '#7a3b2e', 0, -0.075, 0.255, head); sm.rotation.z = Math.PI; sm.castShadow = false;
  if (look.hat) { part(G.hat, look.hat, 0, 0.24, -0.01, head); part(G.brim, look.hat, 0, 0.17, 0, head); }
  if (look.scarf) { const sc = part(G.scarf, look.scarf, 0, 1.07, 0.01, body); sc.rotation.x = Math.PI / 2; }
  if (look.skirt) part(G.skirt, look.skirt, 0, 0.6, 0, body).material.side = THREE.DoubleSide;
  if (look.bag) { const b = part(G.bag, look.bag, 0, 0.88, -0.22, body); b.rotation.x = 0.1; }

  const limb = (x, y, geo, color, len, handColor) => {
    const p = new THREE.Group(); p.position.set(x, y, 0); body.add(p);
    part(geo, color, 0, -len / 2, 0, p);
    if (handColor) part(G.hand, handColor, 0, -len - 0.03, 0, p, 0.65);
    return p;
  };
  const armL = limb(-0.25, 1.02, G.arm, look.top, 0.36, look.skin);
  const armR = limb(0.25, 1.02, G.arm, look.top, 0.36, look.skin);
  armL.rotation.z = 0.22; armR.rotation.z = -0.22;
  // a rounded shoulder, shown while waving so the lifted arm meets the body
  const shoulderR = part(G.hand, look.top, 0, 0, 0, armR); shoulderR.scale.setScalar(1.25); shoulderR.visible = false;
  const legL = limb(-0.1, 0.58, G.leg, look.bottom, 0.46);
  const legR = limb(0.1, 0.58, G.leg, look.bottom, 0.46);
  for (const l of [legL, legR]) { const sh = part(G.shoe, look.shoes || '#2a2a2a', 0, -0.52, 0.04, l); sh.scale.set(1, 0.7, 1.35); }

  let phase = Math.random() * 6, idleT = Math.random() * 10, walkS = 0;
  // speed in m/s; the stride follows it, so feet don't slide. A real gait:
  // the body is highest when the legs pass each other and lowest when both
  // feet are down, hips and shoulders twist against each other, the head
  // stays level and the body leans a little into the walk.
  root.userData.animate = (dt, speed) => {
    walkS += (Math.min(1, speed / 1.2) - walkS) * Math.min(1, dt * 6); // ease in and out of walking
    const walk = walkS, run = Math.max(0, Math.min(1, (speed - 3.2) / 2));
    phase += dt * (1.6 + speed * 2.1);
    idleT += dt;
    const amp = (0.42 + run * 0.3) * walk, sn = Math.sin(phase);
    legL.rotation.x = sn * amp; legR.rotation.x = -sn * amp;
    armL.rotation.x = -sn * amp * 0.75; armR.rotation.x = sn * amp * 0.75;
    armL.rotation.z = 0.22 + 0.05 * walk; armR.rotation.z = -0.22 - 0.05 * walk;
    body.position.y = (Math.cos(phase * 2) * 0.5 + 0.5) * (0.03 + run * 0.03) * walk;
    body.rotation.x = (0.04 + run * 0.08) * walk;
    body.rotation.z = Math.cos(phase) * 0.025 * walk;            // weight shifts over the standing foot
    torso.rotation.y = -sn * 0.12 * walk;                       // shoulders against the hips
    head.rotation.z = -Math.cos(phase) * 0.02 * walk + Math.sin(idleT * 1.3) * 0.05 * (1 - walk);
    head.rotation.x = -body.rotation.x * 0.8;                   // eyes stay on the road
    // breathing and a slow look around when standing
    const idle = 1 - walk;
    torso.scale.y = 1 + Math.sin(idleT * 2.1) * 0.012 * idle;
    head.rotation.y = Math.sin(idleT * 0.6) * 0.35 * idle;
    armL.rotation.x += Math.sin(idleT * 2.1) * 0.03 * idle;
    // a friendly wave, raised from outside (0..1)
    const wv = root.userData.wave || 0;
    // the arm goes up and out to the side, a little forward, so the hand stays clear of the head
    // and the shoulder moves in onto the body so the raised arm stays joined to it
    armR.position.set(0.25 - 0.06 * wv, 1.02 + 0.05 * wv, 0);
    shoulderR.visible = wv > 0.01;
    if (wv > 0.01) { armR.rotation.z = THREE.MathUtils.lerp(armR.rotation.z, 2.55 + Math.sin(idleT * 9) * 0.25, wv); armR.rotation.x = THREE.MathUtils.lerp(armR.rotation.x, -0.2, wv); }
  };
  return root;
}

export function randomLook(r) {
  const pick = a => a[(r() * a.length) | 0];
  const skirt = r() < 0.22 ? pick(['#7a2b3a', '#2f4f6f', '#3a3a3a', '#8a6a3a', '#4f6b4f']) : null;
  return {
    skin: pick(SKIN), hair: pick(HAIR), top: pick(TOPS), bottom: skirt ? '#2a2a2e' : pick(BOTTOMS),
    shoes: pick(['#2a2a2a', '#5a3b22', '#e8e4dc', '#1a1a1a']), skirt, longHair: r() < 0.35, bun: r() < 0.12,
    hat: r() < 0.12 ? pick(['#2a2a2a', '#6b5a3a', '#8a2d2d']) : null,
    bag: r() < 0.3 ? pick(['#5a3b22', '#2a2a2a', '#8a6a46', '#3f4f6b']) : null,
    scarf: r() < 0.15 ? pick(['#b3202a', '#d9a441', '#e8e0cf']) : null,
    h: 0.92 + r() * 0.14,
  };
}

// The player: short dark curls and a blue shirt.
export const PLAYER_LOOK = { skin: '#e2b48f', hair: '#1f1612', curly: true, top: '#33479a', bottom: '#30384a', shoes: '#efe9de', h: 1.0 };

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
  // Someone special who walks the street like anyone else, with no name over
  // her head. Pass close by and she turns to you, waves and hearts float up;
  // walk on and she carries on her own way. She strolls a stretch of the
  // avenue back and forth so you meet her.
  addSpecial(scene, look, { x, z, zMin, zMax, dir = 1 }) {
    const p = makePerson(look);
    const love = heart(); love.scale.setScalar(0.28); p.add(love);
    const st = { obj: p, x, z, dir, speed: 0.95, cur: 0, pause: 0, laneX: x, special: { zMin, zMax, love, k: 0, meet: false, t: 0 } };
    p.position.set(x, 0, z); scene.add(p); this.people.push(st);
    return st;
  }
  update(dt, player, tram, cam) {
    for (const st of this.people) {
      const p = st.obj;
      const sp = st.special;
      if (sp) {
        const dx = player.x - st.x, dz = player.z - st.z, d = Math.hypot(dx, dz);
        if (d < 2.6) sp.meet = true; else if (d > 4) sp.meet = false;
        sp.k += ((sp.meet ? 1 : 0) - sp.k) * Math.min(1, dt * (sp.meet ? 4 : 2));
        sp.t += dt;
        const hk = (sp.t % 1.3) / 1.3;
        sp.love.position.set(Math.sin(sp.t * 2) * 0.15, 2.05 + hk * 0.6, 0);
        sp.love.material.opacity = sp.k * Math.sin(hk * Math.PI);
        p.userData.wave = Math.max(0, sp.k * 1.4 - 0.4);
        if (st.z < sp.zMin) st.dir = 1; else if (st.z > sp.zMax) st.dir = -1;
        if (sp.k > 0.05) {
          st.cur *= Math.pow(0.01, dt * sp.k);
          st.z += st.dir * st.cur * dt;
          const want = Math.atan2(dx, dz);
          let a = want - p.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a));
          p.rotation.y += a * Math.min(1, dt * 5 * sp.k);
          p.position.set(st.x, 0, st.z);
          p.userData.animate(dt, st.cur);
          continue;
        }
      }
      // skip animating people far behind the camera's view
      const far = Math.abs(st.z - cam.z) > 70;
      if (st.shop) {
        if ((st.pause -= dt) < 0) { st.pause = 4 + this.r() * 8; }
        if (!far) p.userData.animate(dt, 0);
        continue;
      }
      if (st.pause > 0) { st.pause -= dt; st.cur = Math.max(0, st.cur - dt * 2); }
      else { st.cur += (st.speed - st.cur) * Math.min(1, dt * 2); if (!sp && this.r() < dt * 0.02) st.pause = 1 + this.r() * 3; }
      st.z += st.dir * st.cur * dt;
      if (!sp) { if (st.z < -100) st.z = 100; else if (st.z > 100) st.z = -100; }
      // make room for the player and the tram, smoothly: a sticky side and a
      // weight that fades in, so nobody flips left and right near the player
      const dz = st.z - player.z, dx = st.x - player.x;
      const ahead = st.dir * -dz;                         // > 0 when walking toward the player
      const w = Math.abs(dx) < 1.8 ? THREE.MathUtils.smoothstep(4, 1.2, Math.abs(dz)) : 0;
      if (w > 0.01) { if (!st.side) st.side = dx >= 0 ? 1 : -1; } else st.side = 0;
      let tx = st.laneX;
      if (st.side) tx = THREE.MathUtils.lerp(st.laneX, player.x + st.side * 1.5, w);
      if (w > 0.6 && ahead > 0 && Math.abs(dx) < 0.9) st.cur *= Math.pow(0.2, dt); // slow down instead of bumping
      if (tram && Math.abs(st.z - tram.z) < 7 && Math.abs(st.x) < 2.2) tx = Math.sign(st.x || 1) * 2.4;
      for (const c of this.colliders) if (c.type === 'c' && Math.abs(c.z - st.z) < 1.4 && Math.abs(c.x - st.x) < c.r + 0.4) tx = st.laneX + (st.laneX > c.x ? 0.6 : -0.6);
      tx = THREE.MathUtils.clamp(tx, -8.9, 8.9);
      st.vx = (st.vx || 0) + ((tx - st.x) * 1.5 - (st.vx || 0)) * Math.min(1, dt * 4);
      st.vx = THREE.MathUtils.clamp(st.vx, -1.2, 1.2);
      st.x += st.vx * dt;
      p.position.set(st.x, 0, st.z);
      const fwd = st.dir * st.cur;
      if (Math.abs(fwd) + Math.abs(st.vx) > 0.08) {
        const want = Math.atan2(st.vx, fwd);
        let d = want - p.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
        p.rotation.y += d * Math.min(1, dt * 5);
      }
      if (!far) p.userData.animate(dt, st.cur);
    }
  }
}
