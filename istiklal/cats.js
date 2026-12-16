// Misa (long-haired) and Hera (short-haired), two calico cats. They stroll
// along the pavement, sit for a while, and when you stop near them they come
// over with their tails straight up and rub against you to be petted.
import * as THREE from 'three';

const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 });
const WHITE = M('#f7f2ea'), ORANGE = M('#df8a3e'), BLACK = M('#2e2724'), CREAM = M('#f0dcc2'), PINK = M('#eea0a6');
const EYE = new THREE.MeshStandardMaterial({ color: '#9cc24e', roughness: 0.2, emissive: '#2a3a10', emissiveIntensity: 0.35 });
const PUPIL = new THREE.MeshBasicMaterial({ color: '#111' });
const SPH = new THREE.SphereGeometry(1, 18, 12);
const LEG = new THREE.CylinderGeometry(1, 0.85, 1, 8);

function ball(r, mat, x, y, z, parent, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(SPH, mat);
  m.position.set(x, y, z); m.scale.set(r * sx, r * sy, r * sz); m.castShadow = true; parent.add(m); return m;
}

let heartTex = null;
export function heart() {
  if (!heartTex) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); g.fillStyle = '#ff7a9a';
    g.beginPath(); g.moveTo(32, 54); g.bezierCurveTo(4, 34, 10, 8, 32, 22); g.bezierCurveTo(54, 8, 60, 34, 32, 54); g.fill();
    heartTex = new THREE.CanvasTexture(c); heartTex.colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false, opacity: 0 }));
}

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// long: Misa, fluffy with a bushy tail and a ruff; otherwise Hera, sleek and slim
export function makeCat(long, opts = {}) {
  const root = new THREE.Group();
  const f = long ? 1.15 : 1;
  const body = new THREE.Group(); body.position.y = 0.2; root.add(body);
  // torso: white base with calico patches sitting on top of it
  ball(0.12 * f, WHITE, 0, 0.06, 0, body, 1.0, 0.92, 1.85);
  ball(0.11 * f, WHITE, 0, 0.07, 0.12, body, 1.0, 1.0, 1.1);              // chest
  ball(0.09 * f, ORANGE, 0.05, 0.12, -0.1, body, 1.0, 0.6, 1.3);         // patches on the back
  ball(0.075 * f, BLACK, -0.05, 0.12, 0.05, body, 1.0, 0.55, 1.2);
  ball(0.05 * f, long ? ORANGE : BLACK, 0.0, 0.13, -0.2, body, 1.2, 0.5, 1);
  if (long) { // Misa's fluffy ruff and britches
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; ball(0.06, i % 3 ? WHITE : CREAM, Math.sin(a) * 0.1, 0.03 + Math.cos(a) * 0.03, 0.2, body); }
    for (const e of [-1, 1]) ball(0.07, WHITE, e * 0.08, -0.01, -0.17, body, 0.8, 1, 1.1);
  }
  // legs: pivots at shoulders and hips; front pair then back pair
  const legs = [];
  for (const [x, z] of [[-0.06, 0.15], [0.06, 0.15], [-0.065, -0.16], [0.065, -0.16]]) {
    const p = new THREE.Group(); p.position.set(x * f, 0.02, z * f); body.add(p);
    const l = new THREE.Mesh(LEG, WHITE); l.scale.set(0.03 * f, 0.2, 0.03 * f); l.position.y = -0.1; l.castShadow = true; p.add(l);
    ball(0.033 * f, WHITE, 0, -0.2, 0.012, p, 1, 0.65, 1.3);
    legs.push(p);
  }
  // head
  const head = new THREE.Group(); head.position.set(0, 0.17, 0.25 * f); body.add(head);
  ball(0.11 * f, WHITE, 0, 0, 0, head, 1.12, 0.95, 1);
  ball(0.065 * f, long ? ORANGE : BLACK, 0.055, 0.05, -0.02, head, 1.2, 0.85, 1);
  ball(0.06 * f, long ? BLACK : ORANGE, -0.06, 0.055, -0.01, head, 1.1, 0.85, 1);
  ball(0.045, WHITE, 0, -0.035, 0.08 * f, head, 1.25, 0.8, 0.9);         // muzzle
  if (long) for (const e of [-1, 1]) ball(0.05, WHITE, e * 0.1, -0.02, 0.0, head, 0.7, 1, 0.8); // cheek fluff
  const eyes = [];
  for (const e of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.042 * f, 0.085 * f, 4), e < 0 ? (long ? BLACK : ORANGE) : (long ? ORANGE : BLACK));
    ear.position.set(e * 0.065 * f, 0.1 * f, -0.01); ear.rotation.z = -e * 0.28; ear.castShadow = true; head.add(ear);
    if (long) { const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.05, 4), CREAM); tuft.position.set(e * 0.065 * f, 0.09 * f, 0.008); tuft.rotation.z = -e * 0.28; head.add(tuft); }
    eyes.push(ball(0.022, EYE, e * 0.045, 0.02, 0.095 * f, head, 1, 1.15, 0.6), ball(0.011, PUPIL, e * 0.045, 0.02, 0.106 * f, head, 0.55, 1.3, 0.5));
  }
  ball(0.013, PINK, 0, -0.012, 0.118 * f, head, 1.2, 0.8, 0.8);
  // tail: a chain of segments; Misa's is a bushy plume
  const tail = new THREE.Group(); tail.position.set(0, 0.08, -0.21 * f); body.add(tail);
  const segs = []; let parent = tail;
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Group(); if (i) g.position.z = -0.055; parent.add(g);
    const r = (long ? 0.05 : 0.026) * (1 - i * (long ? 0.04 : 0.06));
    ball(r, i > 4 ? (long ? ORANGE : BLACK) : (i === 2 && long ? CREAM : WHITE), 0, 0, -0.028, g, 1, 1, 1.25);
    segs.push(g); parent = g;
  }
  const love = heart(); love.scale.setScalar(0.16); root.add(love);

  // ---------- behaviour ----------
  const home = opts.home || { x: 8, z: 30 }, range = opts.range || 22, xMin = opts.xMin ?? 6.8, xMax = opts.xMax ?? 9.0;
  let state = 'sit', timer = 2 + Math.random() * 3, tx = home.x, tz = home.z, speed = 0;
  let t = Math.random() * 10, ph = 0, blink = 2, sitK = 1, tailUp = 0, purr = 0, heartT = 0;
  // wander: mostly short hops in any direction, now and then a longer stroll,
  // always pulled back inside the home stretch so they stay findable
  const pick = () => {
    const far = Math.random() < 0.3, a = Math.random() * Math.PI * 2, len = far ? 6 + Math.random() * 12 : 1 + Math.random() * 4;
    tz = root.position.z + Math.cos(a) * len; tx = root.position.x + Math.sin(a) * len * 0.5;
    tz = Math.max(home.z - range, Math.min(home.z + range, tz)); tx = Math.max(xMin, Math.min(xMax, tx));
  };

  root.userData.update = (dt, player, colliders) => {
    t += dt;
    const dx = player.x - root.position.x, dz = player.z - root.position.z, dp = Math.hypot(dx, dz);
    // you stopped close by: come over and ask to be petted
    if (dp < 3.2 && player.speed < 1.2) state = 'greet';
    else if (state === 'greet' && (dp > 5 || player.speed > 2.2)) { state = 'sit'; timer = 1.5 + Math.random() * 2; }
    let goal = 0;
    if (state === 'greet') {
      const side = opts.side || 1; // each cat takes its own side of your legs
      const ux = dp > 1e-3 ? dx / dp : 0, uz = dp > 1e-3 ? dz / dp : 1;
      tx = player.x - ux * 0.45 - uz * 0.35 * side; tz = player.z - uz * 0.45 + ux * 0.35 * side;
      const dg = Math.hypot(tx - root.position.x, tz - root.position.z);
      if (dg > 0.15) goal = dg > 1 ? 0.9 : 0.35;
    } else if (state === 'walk') {
      goal = 0.55;
      if (Math.hypot(tx - root.position.x, tz - root.position.z) < 0.3) { if (Math.random() < 0.45) { state = 'sit'; timer = 2 + Math.random() * 5; } else pick(); }
    } else if ((timer -= dt) < 0) { state = 'walk'; pick(); }
    speed += (goal - speed) * Math.min(1, dt * 4);
    if (speed > 0.05) {
      const want = Math.atan2(tx - root.position.x, tz - root.position.z);
      root.rotation.y += wrap(want - root.rotation.y) * Math.min(1, dt * 5);
      root.position.x += Math.sin(root.rotation.y) * speed * dt;
      root.position.z += Math.cos(root.rotation.y) * speed * dt;
    } else if (state === 'greet' && dp > 0.05) {
      root.rotation.y += wrap(Math.atan2(dx, dz) - root.rotation.y) * Math.min(1, dt * 3);
    }
    if (colliders) for (const c of colliders) if (c.type === 'c' && c !== root.userData.col && c.r < 1) {
      const ex = root.position.x - c.x, ez = root.position.z - c.z, d = Math.hypot(ex, ez), r = c.r + 0.15;
      if (d < r && d > 1e-4) { root.position.x = c.x + ex / d * r; root.position.z = c.z + ez / d * r; }
    }
    root.position.x = Math.max(-9.1, Math.min(9.1, root.position.x));
    if (root.userData.col) { root.userData.col.x = root.position.x; root.userData.col.z = root.position.z; }

    // pose: sitting folds the hind legs and lifts the chest
    const moving = Math.min(1, speed / 0.4);
    sitK += ((state === 'sit' && speed < 0.1 ? 1 : 0) - sitK) * Math.min(1, dt * 3);
    ph += dt * speed * 14;
    const sw = Math.sin(ph) * 0.55 * moving;
    legs[0].rotation.x = sw; legs[3].rotation.x = sw; legs[1].rotation.x = -sw; legs[2].rotation.x = -sw;
    legs[2].rotation.x += -1.3 * sitK; legs[3].rotation.x += -1.3 * sitK;
    legs[0].rotation.x += 0.35 * sitK; legs[1].rotation.x += 0.35 * sitK;
    body.rotation.x = -0.55 * sitK;
    body.position.y = 0.2 - 0.06 * sitK + Math.abs(Math.cos(ph)) * 0.008 * moving;
    head.rotation.x = 0.5 * sitK;

    // tail: low and swaying while walking, curled round when sitting, straight up to greet
    const greet = state === 'greet' && dp < 1.0 ? 1 : 0;
    tailUp += ((state === 'greet' ? 1 : 0) - tailUp) * Math.min(1, dt * 3);
    segs.forEach((g, i) => {
      const down = i === 0 ? -0.5 - 0.6 * sitK : 0.12 + 0.05 * sitK;
      const up = i === 0 ? 1.45 : i > 4 ? 0.38 : 0.04;
      g.rotation.x = THREE.MathUtils.lerp(down, up, tailUp);
      g.rotation.y = Math.sin(t * (tailUp > 0.5 ? 3 : 1.6) - i * 0.6) * (tailUp > 0.5 ? 0.06 : 0.28);
    });

    // greeting: rub against your legs, eyes half shut, little hearts
    purr += (greet - purr) * Math.min(1, dt * 3);
    body.rotation.z = Math.sin(t * 3.2) * 0.14 * purr;
    root.position.x += Math.cos(root.rotation.y) * Math.sin(t * 3.2) * 0.12 * purr * dt;
    const lookYaw = dp < 6 ? wrap(Math.atan2(dx, dz) - root.rotation.y) : Math.sin(t * 0.4) * 0.5;
    head.rotation.y += (Math.max(-1, Math.min(1, lookYaw)) * (1 - purr) - head.rotation.y) * Math.min(1, dt * 4);
    head.rotation.z = Math.sin(t * 0.9) * 0.08 + Math.sin(t * 3.2) * 0.25 * purr;
    blink -= dt; const closed = blink < 0.12;
    const open = closed ? 0.15 : 1 - 0.7 * purr;
    eyes.forEach((e, i) => { e.scale.y = (i % 2 ? 0.0143 : 0.0253) * open; });
    if (blink < 0) blink = 2 + Math.random() * 4;
    heartT += dt;
    const hk = (heartT % 1.4) / 1.4;
    love.position.set(Math.sin(heartT * 2) * 0.06, 0.55 + hk * 0.45, 0.1);
    love.material.opacity = purr * Math.sin(hk * Math.PI);
    root.userData.love = purr;
  };
  return root;
}
