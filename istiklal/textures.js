// Procedural canvas textures: cobbles, paving, signs. Everything is drawn here,
// so the street needs no image downloads.
import * as THREE from 'three';

function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function tex(c, repeat, aniso) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = aniso || 8;
  return t;
}

// Granite setts laid in rows, the paving of the avenue. Returns colour + bump.
export function cobbles(aniso) {
  const N = 512, c = canvas(N, N), b = canvas(N, N);
  const g = c.getContext('2d'), h = b.getContext('2d');
  const r = rnd(7);
  g.fillStyle = '#4f4943'; g.fillRect(0, 0, N, N);
  h.fillStyle = '#000'; h.fillRect(0, 0, N, N);
  const rows = 16, rh = N / rows;
  for (let y = 0; y < rows; y++) {
    let x = (y % 2) * -rh * 0.6;
    while (x < N) {
      const w = rh * (0.95 + r() * 0.7);
      const tone = 0.55 + r() * 0.3, warm = r() * 14;
      const col = `rgb(${(172 * tone + warm) | 0},${(162 * tone + warm * 0.6) | 0},${(146 * tone) | 0})`;
      for (const off of [0, N]) {
        for (const [ctx, fill] of [[g, col], [h, `rgb(${(180 + r() * 60) | 0},0,0)`]]) {
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.roundRect(x + 2.2 - off, y * rh + 2.2, w - 4.4, rh - 4.4, 6);
          ctx.fill();
        }
      }
      // a few speckles and a soft highlight on each stone
      g.fillStyle = 'rgba(255,245,225,0.09)';
      g.fillRect(x + 5, y * rh + 5, w * 0.5, rh * 0.25);
      for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(0,0,0,${0.08 + r() * 0.1})`; g.fillRect(x + r() * w, y * rh + r() * rh, 2, 2); }
      x += w;
    }
  }
  return { map: tex(c, null, aniso), bump: tex(b, null, aniso) };
}

// Large square stone slabs along the building line.
export function slabs(aniso) {
  const N = 256, c = canvas(N, N), g = c.getContext('2d'), r = rnd(3);
  g.fillStyle = '#6d665d'; g.fillRect(0, 0, N, N);
  const s = N / 2;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const t = 0.82 + r() * 0.14;
    g.fillStyle = `rgb(${(178 * t) | 0},${(170 * t) | 0},${(156 * t) | 0})`;
    g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
  }
  return tex(c, null, aniso);
}

// A painted shop sign. bg/fg are CSS colours; gold adds a gilt border.
export function signTexture(text, opts = {}) {
  const W = opts.w || 1024, H = opts.h || 192;
  const c = canvas(W, H), g = c.getContext('2d');
  g.fillStyle = opts.bg || '#1d2a24'; g.fillRect(0, 0, W, H);
  if (opts.gold !== false) {
    g.strokeStyle = opts.edge || '#d9a441'; g.lineWidth = H * 0.05;
    g.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H - H * 0.14);
  }
  g.fillStyle = opts.fg || '#f3d27a';
  let size = H * (opts.scale || 0.46);
  g.font = `${opts.weight || 700} ${size}px ${opts.font || '"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif'}`;
  while (g.measureText(text).width > W * 0.86 && size > 10) { size *= 0.94; g.font = g.font.replace(/\d+(\.\d+)?px/, size + 'px'); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowOffsetY = H * 0.02; g.shadowBlur = 0;
  g.fillText(text, W / 2, H / 2 + (opts.sub ? -H * 0.1 : H * 0.02));
  if (opts.sub) {
    g.font = `600 ${H * 0.17}px "Avenir Next","Segoe UI",system-ui,sans-serif`;
    g.fillStyle = opts.subColor || 'rgba(255,255,255,0.75)';
    g.fillText(opts.sub, W / 2, H * 0.76);
  }
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// Round blade-sign emblem drawn with a simple icon.
export function emblem(kind, bg, fg) {
  // drawn at 2x so the round sign stays crisp up close
  const c = canvas(512, 512), g = c.getContext('2d'); g.scale(2, 2);
  const N = 256;
  g.fillStyle = bg; g.beginPath(); g.arc(N / 2, N / 2, N / 2 - 4, 0, 7); g.fill();
  g.strokeStyle = '#d9a441'; g.lineWidth = 10; g.beginPath(); g.arc(N / 2, N / 2, N / 2 - 14, 0, 7); g.stroke();
  g.strokeStyle = fg; g.fillStyle = fg; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
  const m = N / 2;
  g.beginPath();
  if (kind === 'projects') { // gear
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.moveTo(m + Math.cos(a) * 44, m + Math.sin(a) * 44); g.lineTo(m + Math.cos(a) * 66, m + Math.sin(a) * 66); }
    g.stroke(); g.beginPath(); g.arc(m, m, 44, 0, 7); g.stroke(); g.beginPath(); g.arc(m, m, 16, 0, 7); g.fill();
  } else if (kind === 'blog') { // open book
    g.moveTo(m, 92); g.quadraticCurveTo(m - 40, 76, 62, 86); g.lineTo(62, 174); g.quadraticCurveTo(m - 40, 164, m, 180);
    g.quadraticCurveTo(m + 40, 164, 194, 174); g.lineTo(194, 86); g.quadraticCurveTo(m + 40, 76, m, 92); g.lineTo(m, 180); g.stroke();
  } else if (kind === 'cv') { // briefcase
    g.strokeRect(64, 96, 128, 84); g.beginPath(); g.moveTo(104, 96); g.lineTo(104, 78); g.lineTo(152, 78); g.lineTo(152, 96); g.stroke();
    g.beginPath(); g.moveTo(64, 128); g.lineTo(192, 128); g.stroke();
  } else { // envelope
    g.strokeRect(60, 84, 136, 92); g.beginPath(); g.moveTo(60, 84); g.lineTo(m, 138); g.lineTo(196, 84); g.stroke();
  }
  const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}

// Destination board for the tram.
export function tramBoard() {
  return signTexture('TÜNEL  ⟷  TAKSİM', { w: 512, h: 80, bg: '#101010', fg: '#ffcf5a', gold: false, scale: 0.6, font: '"Avenir Next","Segoe UI",system-ui,sans-serif', weight: 800 });
}

// Soft round glow used for lamp light pools and haloes.
export function glow() {
  const N = 128, c = canvas(N, N), g = c.getContext('2d');
  const gr = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, N, N);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// What you see through a shop window. Four kinds side by side in one
// texture: goods on shelves, a café, a clothes shop and a florist.
export function shopInterior() {
  const V = 512, W = V * 4, H = 256, c = canvas(W, H), g = c.getContext('2d'), r = rnd(11);
  const hsl = (h, s, l) => `hsl(${h | 0},${s | 0}%,${l | 0}%)`;
  for (let v = 0; v < 4; v++) {
    const x0 = v * V;
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, ['#6a5a48', '#5d4636', '#55504a', '#4e5a44'][v]); gr.addColorStop(1, '#2e251e');
    g.fillStyle = gr; g.fillRect(x0, 0, V, H);
    if (v === 0) { // shelves of goods
      for (let row = 0; row < 3; row++) {
        const y = 40 + row * 62;
        g.fillStyle = '#2a211a'; g.fillRect(x0, y + 44, V, 6);
        for (let x = 6; x < V - 10;) { const w = 10 + r() * 22, h = 18 + r() * 24; g.fillStyle = hsl(20 + r() * 40, 30 + r() * 30, 30 + r() * 30); g.fillRect(x0 + x, y + 44 - h, w, h); x += w + 2 + r() * 6; }
      }
      g.fillStyle = '#2b1f16'; g.fillRect(x0 + V * 0.3, H - 46, V * 0.4, 46);
    } else if (v === 1) { // café: pendant lamps, tables, chairs
      for (let i = 0; i < 4; i++) { const x = x0 + 60 + i * 130; g.strokeStyle = '#1b1410'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 60); g.stroke(); g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(x, 66, 12, Math.PI, 0); g.fill();
        g.fillStyle = '#2a1d14'; g.fillRect(x - 34, 182, 68, 8); g.fillRect(x - 3, 190, 6, 50); g.fillRect(x - 60, 170, 6, 70); g.fillRect(x + 54, 170, 6, 70); }
      g.fillStyle = '#3b2a1f'; g.fillRect(x0, 120, V, 6); for (let i = 0; i < 30; i++) { g.fillStyle = hsl(30, 40, 30 + r() * 30); g.fillRect(x0 + 10 + i * 16, 98, 10, 22); }
    } else if (v === 2) { // clothes on a rail
      g.fillStyle = '#1e1a18'; g.fillRect(x0 + 20, 60, V - 40, 5);
      for (let x = 30; x < V - 40; x += 26) { g.fillStyle = hsl(r() * 360, 25 + r() * 30, 30 + r() * 30); g.beginPath(); g.moveTo(x0 + x, 66); g.lineTo(x0 + x + 22, 66); g.lineTo(x0 + x + 26, 170 + r() * 30); g.lineTo(x0 + x - 4, 170 + r() * 30); g.fill(); }
      g.fillStyle = '#d8cbb5'; g.beginPath(); g.ellipse(x0 + V - 70, 120, 18, 22, 0, 0, 7); g.fill(); g.fillRect(x0 + V - 90, 140, 40, 80);
    } else { // florist: buckets of flowers
      for (let i = 0; i < 14; i++) { const x = x0 + 20 + i * 35, y = 150 + (i % 2) * 30; g.fillStyle = '#5a6a6a'; g.fillRect(x, y, 26, 40);
        for (let k = 0; k < 9; k++) { g.fillStyle = hsl([0, 330, 45, 280, 15, 55][(r() * 6) | 0], 60, 55 + r() * 15); g.beginPath(); g.arc(x + 4 + r() * 18, y - 8 - r() * 40, 6 + r() * 5, 0, 7); g.fill(); } }
      g.fillStyle = '#3e5a32'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(x0 + 40 + i * 85, 40, 34, 22, 0, 0, 7); g.fill(); }
    }
    const lg = g.createRadialGradient(x0 + V / 2, 30, 0, x0 + V / 2, 30, 220); lg.addColorStop(0, 'rgba(255,230,180,0.35)'); lg.addColorStop(1, 'rgba(255,230,180,0)');
    g.fillStyle = lg; g.fillRect(x0, 0, V, H);
    g.fillStyle = 'rgba(255,255,255,0.09)'; // reflections on the glass
    g.beginPath(); g.moveTo(x0 + V * 0.1, 0); g.lineTo(x0 + V * 0.22, 0); g.lineTo(x0 + V * 0.02, H); g.lineTo(x0, H); g.fill();
    g.beginPath(); g.moveTo(x0 + V * 0.6, 0); g.lineTo(x0 + V * 0.66, 0); g.lineTo(x0 + V * 0.5, H); g.lineTo(x0 + V * 0.46, H); g.fill();
  }
  const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}

// Faint plaster grain so walls don't look like flat plastic.
export function plaster() {
  const N = 256, c = canvas(N, N), g = c.getContext('2d'), r = rnd(5);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 9000; i++) { const v = 225 + r() * 30 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * N, r() * N, 1 + r() * 2, 1 + r() * 2); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(120,110,95,${0.03 + r() * 0.05})`; g.beginPath(); g.ellipse(r() * N, r() * N, 6 + r() * 30, 3 + r() * 18, r() * 3, 0, 7); g.fill(); }
  return tex(c);
}
