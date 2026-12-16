// İstiklal Caddesi: renderer, quality, player, camera, input and the loop.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld, STREET } from './world.js';
import { Sky } from './sky.js';
import { Tram } from './tram.js';
import { Crowd, makePerson, PLAYER_LOOK } from './people.js';
import { Sound } from './audio.js';
import { makeCat, heart } from './cats.js';
import { Panels } from './ui.js';

const D = JSON.parse(document.getElementById('data').textContent);
const S = D.s;
const body = document.body;
const $ = id => document.getElementById(id);

// ---------- quality ----------
const q = new URLSearchParams(location.search);
const coarse = matchMedia('(pointer: coarse)').matches;
const small = Math.min(innerWidth, innerHeight) < 600;
const mem = navigator.deviceMemory || 8;
let tier = q.get('q') || (coarse || small ? (mem <= 3 ? 'low' : 'mid') : 'high');
const Q = {
  high: { dpr: Math.min(devicePixelRatio, 2), shadows: true, bloom: 1, npc: 28, lampLights: 6, detail: 2, tramLight: true, aniso: 8 },
  mid: { dpr: Math.min(devicePixelRatio, 1.6), shadows: false, bloom: 0.5, npc: 14, lampLights: 3, detail: 1, tramLight: false, aniso: 4 },
  low: { dpr: Math.min(devicePixelRatio, 1.25), shadows: false, bloom: 0, npc: 8, lampLights: 0, detail: 1, tramLight: false, aniso: 2 },
}[tier] || null;

function fail() {
  body.classList.remove('gl', 'booting');
  const n = document.querySelector('.fb .nogl'); if (n) n.style.display = 'block';
}

let renderer;
try {
  if (!Q || q.has('lite')) throw new Error('lite');
  renderer = new THREE.WebGLRenderer({ antialias: tier !== 'low', powerPreference: 'high-performance' });
} catch (e) { fail(); throw e; }

renderer.setPixelRatio(Q.dpr);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = Q.shadows;
renderer.shadowMap.type = THREE.PCFShadowMap;
$('stage').appendChild(renderer.domElement);
renderer.domElement.setAttribute('tabindex', '-1');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 600);

// ---------- world ----------
const SHOPS = [
  { id: 'projects', side: -1, z: 52, width: 11, frame: '#24493f', signBg: '#1d3a33', inside: '#f2dfb8', wall: '#e3cfa6', label: S.shop_projects, sub: 'Kloda · AY-PI' },
  { id: 'blog', side: 1, z: 34, width: 11, frame: '#6b1f2a', signBg: '#4a1820', inside: '#f0d9b5', wall: '#cf9c86', label: S.shop_blog, sub: D.lang === 'tr' ? 'AI Günlükleri' : 'AI Field Notes' },
  { id: 'cv', side: -1, z: 14, width: 10.5, frame: '#1f2f55', signBg: '#18243f', inside: '#eadfc8', wall: '#b9c4c4', label: S.shop_cv, sub: 'CV' },
  { id: 'contact', side: 1, z: -4, width: 10.5, frame: '#7a4f12', signBg: '#4a3210', inside: '#f3dfb0', wall: '#e2c58a', label: S.shop_contact, sub: D.lang === 'tr' ? 'E-posta · LinkedIn · GitHub' : 'Email · LinkedIn · GitHub' },
];
performance.mark('w0');
const world = buildWorld(scene, { quality: Q, shops: SHOPS, lang: D.lang });
performance.measure('world','w0');performance.mark('s0');
const sky = new Sky(scene, Q);
const tram = new Tram(scene, Q);
const crowd = new Crowd(scene, Q.npc, world.colliders);
// someone special strolls between the bookstore and the square, no name over her head
const melike = crowd.addSpecial(scene, { skin: '#ecc5a4', hair: '#5b3d26', longHair: true, shades: true, beads: '#e6cfa6', top: '#b9a18d', skirt: '#a98f7b', bottom: '#2a2a2e', shoes: '#e8dcc8', bag: '#8a5530', h: 0.95 },
  { x: 2.9, z: 52, zMin: 14, zMax: 66, dir: 1 });
performance.measure('sky+tram+crowd','s0');
// Misa and Hera roam the pavement around the bookstore
const cats = [['Misa', true, 8.2, 31, 3.0, 9.0], ['Hera', false, 8.4, 28, 3.0, 9.0]].map(([name, long, x, z, xMin, xMax]) => {
  const obj = makeCat(long, { home: { x, z }, range: 34, xMin, xMax, side: long ? 1 : -1 }); obj.position.set(x, 0, z); obj.rotation.y = -1.6; scene.add(obj);
  return { name, obj, pos: new THREE.Vector3(x, 0.95, z) };
});

// floating name tags over the portfolio shops (and the cats, up close); a tap walks you in
const ICON = { projects: '🛠️', blog: '📚', cv: '💼', contact: '✉️' };
const tagBox = document.createElement('div'); tagBox.id = 'tags'; tagBox.setAttribute('aria-hidden', 'true'); document.body.appendChild(tagBox);
const tags = world.shops.map(sh => {
  const def = SHOPS.find(x => x.id === sh.id);
  const el = document.createElement('button'); el.type = 'button'; el.tabIndex = -1; el.className = 'tag';
  el.style.setProperty('--c', '#' + sh.gemMat.color.getHexString());
  el.innerHTML = `<i>${ICON[sh.id] || '★'}</i>${def.label}`;
  el.addEventListener('click', () => enter(sh.id, true));
  tagBox.appendChild(el); return { el, at: sh.label, sh };
});
for (const c of cats) { const el = document.createElement('span'); el.className = 'tag cat'; el.textContent = c.name; tagBox.appendChild(el); tags.push({ el, at: c.pos, cat: true }); }
const projV = new THREE.Vector3();
function placeTags() {
  const hide = panels.isOpen || body.classList.contains('guide-open');
  for (const t of tags) {
    const d = Math.hypot(t.at.x - P.x, t.at.z - P.z);
    projV.copy(t.at).project(camera);
    const vis = !hide && projV.z < 1 && Math.abs(projV.x) < 1.1 && Math.abs(projV.y) < 1.1 && (t.cat ? d < 4 : d < 70);
    if (!vis) { if (t.on) { t.el.style.opacity = 0; t.el.style.pointerEvents = 'none'; t.on = false; } continue; }
    const x = (projV.x * 0.5 + 0.5) * innerWidth, y = (-projV.y * 0.5 + 0.5) * innerHeight;
    const sc = t.cat ? 1 : THREE.MathUtils.clamp(1.15 - d / 70, 0.62, 1.05) * (t.sh && t.sh.focus > 0.5 ? 1.12 : 1);
    t.el.style.transform = `translate(${x | 0}px,${y | 0}px) translate(-50%,-100%) scale(${sc.toFixed(3)})`;
    t.el.style.opacity = t.cat ? 1 : THREE.MathUtils.clamp((70 - d) / 20, 0, 1);
    t.el.style.pointerEvents = t.cat ? 'none' : 'auto';
    t.on = true;
  }
}

const sound = new Sound();
tram.onBell = lvl => sound.bell(lvl);

const player = makePerson(PLAYER_LOOK);
scene.add(player);
// hearts over you too, while Melike or the cats are with you
const myLove = heart(); myLove.scale.setScalar(0.28); player.add(myLove); let myLoveT = 0;
const P = { x: 3.2, z: 70, vx: 0, vz: 0, head: Math.PI, speed: 0 };
player.position.set(P.x, 0, P.z); player.rotation.y = P.head;
// a soft blob shadow helps on phones without real shadows
const blob = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
blob.rotation.x = -Math.PI / 2; blob.position.y = 0.03; scene.add(blob);

// ---------- post-processing ----------
let composer = null, bloom = null;
if (Q.bloom) {
  // a multisampled target keeps the edges smooth: without it bloom bypasses the
  // renderer's antialias and every shop edge and hair line looks stepped
  const rt = new THREE.WebGLRenderTarget(innerWidth * Q.dpr, innerHeight * Q.dpr, { type: THREE.HalfFloatType, samples: tier === 'high' ? 4 : 2 });
  composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(Q.dpr);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth * Q.bloom, innerHeight * Q.bloom), 0.4, 0.55, 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
}

// ---------- input ----------
const keys = new Set();
const joy = { x: 0, y: 0, on: false };
let camYaw = 0, camYawT = 0, dragIdle = 9, camPitch = 0, camPitchT = 0, moveYaw = 0, hadInput = false, lastInAng = 0;
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
const panels = new Panels(D, { onClose: () => { focusShop = null; } });
let focusShop = null, nearShop = null;

addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  if (e.key === 'Escape') { if (!$('guide').hidden) closeGuide(); else panels.close(); return; }
  if (panels.isOpen || !$('guide').hidden) return;
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'].includes(k)) {
    if (k.startsWith('arrow') && document.activeElement && document.activeElement.closest && document.activeElement.closest('nav,.tools')) return;
    keys.add(k); e.preventDefault();
  }
  if ((k === 'e' || k === 'enter') && nearShop && !(document.activeElement && document.activeElement.matches('a,button'))) { e.preventDefault(); enter(nearShop.id); }
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());

// joystick
const stick = $('stick'), knob = stick.querySelector('i');
let stickId = null;
function stickMove(e) {
  const r = stick.getBoundingClientRect();
  let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const m = Math.hypot(dx, dy), R = r.width * 0.38;
  if (m > R) { dx *= R / m; dy *= R / m; }
  knob.style.transform = `translate(${dx}px,${dy}px)`;
  joy.x = dx / R; joy.y = dy / R; joy.on = true;
}
stick.addEventListener('pointerdown', e => { stickId = e.pointerId; stick.setPointerCapture(e.pointerId); stickMove(e); e.preventDefault(); });
stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) stickMove(e); });
const stickEnd = e => { if (e.pointerId !== stickId) return; stickId = null; joy.x = joy.y = 0; joy.on = false; knob.style.transform = ''; };
stick.addEventListener('pointerup', stickEnd); stick.addEventListener('pointercancel', stickEnd);
$('act').addEventListener('click', () => { if (nearShop) enter(nearShop.id); });

function setTouch() { if (!body.classList.contains('touch')) { body.classList.add('touch'); $('touch').hidden = false; } }
if (coarse) setTouch();
addEventListener('touchstart', setTouch, { passive: true, once: true });

// drag on the street to look around; a short tap or click on a sign enters
const cv = renderer.domElement, ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let drag = null;
cv.addEventListener('pointerdown', e => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: camYawT, pitch: camPitchT, moved: false }; });
cv.addEventListener('pointermove', e => {
  if (drag && e.pointerId === drag.id) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    // free 360° orbit around the player, a little up and down too
    if (drag.moved) { camYawT = drag.yaw - dx * 0.0065; camPitchT = THREE.MathUtils.clamp(drag.pitch + dy * 0.008, -0.9, 1.2); dragIdle = 0; }
  } else if (e.pointerType === 'mouse') {
    cv.style.cursor = pick(e) ? 'pointer' : '';
  }
});
cv.addEventListener('pointerup', e => {
  if (drag && e.pointerId === drag.id && !drag.moved) { const id = pick(e); if (id) enter(id); }
  drag = null;
});
function pick(e) {
  ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const h = ray.intersectObjects(world.clickables, false)[0];
  return h && h.distance < 45 ? h.object.userData.shop : null;
}

// quick nav
document.querySelectorAll('.quick a[data-shop]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); enter(a.dataset.shop, true); }));

function enter(id, jump) {
  const sh = world.shops.find(s => s.id === id);
  if (!sh) return;
  if (jump) { // walk-in from the menu: put the player in front of the door
    P.x = sh.door.x - Math.sign(sh.door.x) * 0.6; P.z = sh.door.z + 2.0; P.vx = P.vz = 0;
    P.head = Math.atan2(sh.look.x - P.x, sh.look.z - P.z);
  }
  focusShop = sh; keys.clear(); if (jump) snapCam = true;
  setTimeout(() => panels.open(id), jump ? 120 : 520);
}

// ---------- guide, sound, clock ----------
const guide = $('guide');
function openGuide() { guide.hidden = false; body.classList.add('guide-open'); guide.querySelector('.go').focus(); }
function closeGuide() { guide.hidden = true; body.classList.remove('guide-open'); try { localStorage.setItem('istiklal-guide', '1'); } catch (e) { } cv.focus({ preventScroll: true }); }
guide.querySelector('.go').addEventListener('click', closeGuide);
$('help').addEventListener('click', openGuide);

const snd = $('snd');
function setSound(on) {
  if (on && !sound.start()) on = false;
  if (!on) sound.stop();
  snd.setAttribute('aria-pressed', on); snd.title = snd.ariaLabel = on ? S.sound_on : S.sound_off;
  snd.setAttribute('aria-label', snd.title);
  try { localStorage.setItem('istiklal-sound', on ? '1' : '0'); } catch (e) { }
}
snd.addEventListener('click', () => setSound(!sound.on));

// ---------- resize, visibility ----------
function resize() {
  camera.aspect = innerWidth / innerHeight;
  // a narrow portrait screen needs a wider view to see both sides of the street
  camera.fov = camera.aspect < 0.8 ? 68 : 55;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  if (composer) { composer.setSize(innerWidth, innerHeight); bloom.resolution.set(innerWidth * Q.bloom, innerHeight * Q.bloom); }
}
addEventListener('resize', resize); resize();
let hidden = document.hidden;
document.addEventListener('visibilitychange', () => { hidden = document.hidden; if (!hidden) clock.getDelta(); });

// ---------- loop ----------
const clock = { last: performance.now(), getDelta() { const n = performance.now(), d = (n - this.last) / 1000; this.last = n; return d; } };
const camPos = new THREE.Vector3(P.x, 3.6, P.z + 7), camLook = new THREE.Vector3(P.x, 1.6, P.z - 6);
const tmpV = new THREE.Vector3(), tmpL = new THREE.Vector3();
let skipped = 0, snapCam = false, viewShift = 0, t = 0, skyT = 0, frame = 0, st = sky.update(new THREE.Vector3(P.x, 0, P.z)), fpsAcc = 0, fpsN = 0, dprStep = 0;
const clockEl = $('clock');
function showClock() { clockEl.textContent = (st.night > 0.5 ? '☾ ' : '☀ ') + st.label; clockEl.title = `${S.time_lbl} · ${st.night > 0.5 ? S.sky_night : S.sky_day}`; }
showClock();

function step(dt) {
  t += dt;
  // input → desired velocity, relative to the camera
  let ix = 0, iz = 0;
  if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
  if (keys.has('d') || keys.has('arrowright')) ix += 1;
  if (keys.has('w') || keys.has('arrowup')) iz -= 1;
  if (keys.has('s') || keys.has('arrowdown')) iz += 1;
  if (joy.on) { ix += joy.x; iz += joy.y; }
  let m = Math.hypot(ix, iz); if (m > 1) { ix /= m; iz /= m; m = 1; }
  if (panels.isOpen || !guide.hidden) { ix = iz = 0; m = 0; }
  const run = keys.has('shift') ? 1.7 : 1;
  const sp = 3.1 * run * m;
  // Open-world style: input is always read against the camera you see. The
  // frame is held only while the same direction is held and the camera is
  // swinging round on its own, so the path never bends; any new direction,
  // a drag, or walking away from the camera re-reads it at once.
  const inAng = Math.atan2(ix, iz);
  if (m > 0) {
    const turned = Math.abs(wrapA(inAng - lastInAng)) > 0.35;
    if (!hadInput || turned || dragIdle < 0.05) moveYaw = camYaw;
    else if (iz < -0.5 && Math.abs(ix) < 0.25) moveYaw += wrapA(camYaw - moveYaw) * Math.min(1, dt * 6); // forward: stay glued to the view
    lastInAng = inAng;
  }
  hadInput = m > 0;
  const c = Math.cos(moveYaw), s = Math.sin(moveYaw);
  const wx = ix * c + iz * s, wz = -ix * s + iz * c;
  const tvx = wx * 3.1 * run, tvz = wz * 3.1 * run;
  const acc = Math.min(1, dt * (m > 0 ? 8 : 10));
  P.vx += (tvx - P.vx) * acc; P.vz += (tvz - P.vz) * acc;
  P.x += P.vx * dt; P.z += P.vz * dt;
  P.speed = Math.hypot(P.vx, P.vz);
  if (P.speed > 0.15) {
    const want = Math.atan2(P.vx, P.vz);
    let d = want - P.head; d = Math.atan2(Math.sin(d), Math.cos(d));
    P.head += d * Math.min(1, dt * 10);
  }
  // collisions: building line, street ends, lamp posts, props, the tram
  P.x = THREE.MathUtils.clamp(P.x, -STREET.walk, STREET.walk);
  P.z = THREE.MathUtils.clamp(P.z, STREET.zMin + 8, STREET.zMax - 8);
  for (const col of world.colliders) if (col.type === 'c') {
    const dx = P.x - col.x, dz = P.z - col.z, d = Math.hypot(dx, dz), r = col.r + 0.3;
    if (d < r && d > 1e-4) { P.x = col.x + dx / d * r; P.z = col.z + dz / d * r; }
  }
  tram.push(P, 0.35);
  for (const o of crowd.people) { // don't walk through people
    const dx = P.x - o.x, dz = P.z - o.z, d = Math.hypot(dx, dz);
    if (d < 0.62 && d > 1e-4) { const push = (0.62 - d) / 2; P.x += dx / d * push; P.z += dz / d * push; o.x -= dx / d * push; o.z -= dz / d * push; }
  }
  player.position.set(P.x, 0, P.z); player.rotation.y = P.head;
  player.userData.animate(dt, P.speed);
  blob.position.set(P.x, 0.03, P.z);

  // nearest shop in reach
  let best = null, bd = 1e9;
  for (const sh of world.shops) {
    const d = Math.hypot(P.x - sh.door.x, (P.z - sh.door.z) * 0.6);
    if (d < 4.2 && Math.abs(P.z - sh.z) < sh.width / 2 + 1 && d < bd) { best = sh; bd = d; }
  }
  if (best !== nearShop) {
    nearShop = best;
    const pr = $('prompt'), act = $('act');
    if (best) {
      const label = SHOPS.find(x => x.id === best.id).label;
      pr.querySelector('span').textContent = `${label} · ${S.enter}`; pr.hidden = false;
      act.disabled = false; act.querySelector('span').textContent = label; act.setAttribute('aria-label', label);
    } else { pr.hidden = true; act.disabled = true; act.querySelector('span').textContent = S.tap_enter; }
  }
  for (const sh of world.shops) sh.focus += (((sh === nearShop || sh === focusShop) ? 1 : 0) - sh.focus) * Math.min(1, dt * 5);

  // the world
  skyT -= dt;
  if (skyT <= 0) { skyT = 1; st = sky.update(tmpV.set(P.x, 0, P.z)); showClock(); if (sky.sun.castShadow !== (Q.shadows && st.night < 0.97)) sky.sun.castShadow = Q.shadows && st.night < 0.97; }
  else { sky.sun.position.x += P.x - sky.sun.target.position.x; sky.sun.position.z += P.z - sky.sun.target.position.z; sky.sun.target.position.set(P.x, 0, P.z); sky.dome.position.set(P.x, 0, P.z); }
  world.update(st.night, tmpV.set(P.x, 0, P.z), t);
  tram.update(dt, st.night, P);
  crowd.update(dt, P, tram, camPos);
  for (const c of cats) { c.obj.userData.update(dt, P, world.colliders); c.pos.set(c.obj.position.x, 0.8, c.obj.position.z); }
  {
    const k = Math.max(melike.special.k, ...cats.map(c => c.obj.userData.love || 0));
    myLoveT += dt; const hk = ((myLoveT + 0.6) % 1.3) / 1.3;
    myLove.position.set(-Math.sin(myLoveT * 2) * 0.15, 2.1 + hk * 0.6, 0);
    myLove.material.opacity = Math.min(1, k) * Math.sin(hk * Math.PI);
  }
  sound.update(dt, Math.abs(tram.z - P.z), st.night);
  renderer.toneMappingExposure = 1.05 + st.night * 0.1;
  if (bloom) { bloom.strength = 0.15 + st.night * 0.5; bloom.threshold = 0.86 - st.night * 0.18; }

  // camera: behind and above the player; it eases back after you look around
  // like third-person games: look around freely; once you walk again and leave
  // the view alone for a moment, the camera eases back behind the player
  dragIdle += dt;
  // the camera only drifts behind you after you've left the mouse alone for a
  // while, and slowly, so it never fights the stick
  if (!drag && dragIdle > 1.5 && P.speed > 0.6) {
    let d = wrapA(P.head + Math.PI - camYawT);
    if (Math.abs(d) > 3.05) d = 3.05; // walking straight at the camera: pick one way round, never dither
    camYawT += d * Math.min(1, dt * 1.3 * Math.min(1, P.speed / 3));
    camPitchT += (0 - camPitchT) * Math.min(1, dt * 1.2);
  }
  camYaw += wrapA(camYawT - camYaw) * Math.min(1, dt * 7);
  camPitch += (camPitchT - camPitch) * Math.min(1, dt * 7);
  const portrait = camera.aspect < 0.8;
  const dist = (portrait ? 8.2 : 7.0) * (1 - camPitch * 0.12), hgt = (portrait ? 4.4 : 3.7) + camPitch * 3.2;
  if (focusShop) {
    const nrm = focusShop.side < 0 ? 1 : -1;
    tmpV.set(focusShop.look.x + nrm * (portrait ? 9.5 : 8.2), 3.1, focusShop.look.z + (portrait ? 2.0 : 3.2));
    tmpL.set(focusShop.look.x, 2.5, focusShop.look.z);
  } else {
    tmpV.set(P.x + Math.sin(camYaw) * dist, Math.max(0.8, hgt), P.z + Math.cos(camYaw) * dist);
    // don't let the camera sink into the facades when you look sideways
    const lim = STREET.half - 0.4;
    if (Math.abs(tmpV.x) > lim) { const f = Math.max(0.3, (Math.sign(tmpV.x) * lim - P.x) / (tmpV.x - P.x)); tmpV.x = THREE.MathUtils.clamp(P.x + (tmpV.x - P.x) * f, -lim, lim); tmpV.z = P.z + (tmpV.z - P.z) * f; }
    tmpL.set(P.x - Math.sin(camYaw) * 6, 1.5 - camPitch * 0.8, P.z - Math.cos(camYaw) * 6);
  }
  const k = snapCam ? 1 : Math.min(1, dt * (focusShop ? 3 : 5)); snapCam = false;
  camPos.lerp(tmpV, k); camLook.lerp(tmpL, k);
  camera.position.copy(camPos); camera.lookAt(camLook);
  // on wide screens the panel covers the right side, so slide the view left
  const shift = panels.isOpen && innerWidth > 700 ? Math.min(720, innerWidth) / 2 : 0;
  viewShift += (shift - viewShift) * Math.min(1, dt * 6);
  if (Math.abs(viewShift) > 0.5) camera.setViewOffset(innerWidth, innerHeight, viewShift, 0, innerWidth, innerHeight);
  else if (camera.view && camera.view.enabled) camera.clearViewOffset();
  camera.updateMatrixWorld(); placeTags();
}

function render() {
  if (composer) composer.render(); else renderer.render(scene, camera);
}

function loop() {
  requestAnimationFrame(loop);
  if (hidden) return;
  skipped += clock.getDelta();
  frame++;
  // with a panel open the street only needs a slow refresh, which saves battery
  if (panels.isOpen && frame % 4) return;
  const dt = Math.min(skipped, 0.1); skipped = 0;
  step(dt);
  render();
  // drop resolution if the device struggles in the first seconds
  if (t < 6 && t > 1.5) { fpsAcc += dt; fpsN++; }
  else if (fpsN && dprStep < 2) {
    const fps = fpsN / fpsAcc; fpsAcc = fpsN = 0;
    if (fps < 38) { dprStep++; const d = Math.max(Math.min(1, Q.dpr), renderer.getPixelRatio() * 0.8); renderer.setPixelRatio(d); if (composer) composer.setPixelRatio(d); resize(); }
  }
}

// warm up shaders, then reveal on the next frame so the loading screen has painted
performance.mark('c0');
const reveal = () => {
  performance.measure('compile', 'c0'); performance.mark('r0');
  render(); performance.measure('firstrender', 'r0'); performance.measure('sincestart');
  body.classList.add('gl', 'ready'); body.classList.remove('booting');
  loop();
};
renderer.compile(scene, camera);
requestAnimationFrame(reveal);
window.__istiklal = { scene, camera, P, world, tram, sky, panels, enter, tier, cats, crowd, get cam() { return { yaw: wrapA(camYaw), head: P.head }; } };

const h = location.hash.slice(1);
let seen = false; try { seen = localStorage.getItem('istiklal-guide') === '1'; } catch (e) { }
if (h) { const [id, sub] = h.split('/'); if (SHOPS.some(x => x.id === id)) { enter(id, true); if (sub) setTimeout(() => panels.open(id, sub), 200); } }
else if (!seen && !q.has('noguide')) openGuide();
try { if (localStorage.getItem('istiklal-sound') === '1') addEventListener('pointerdown', () => setSound(true), { once: true }); } catch (e) { }
