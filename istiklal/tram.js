// The red nostalgic tram. It runs the length of the avenue, waits at each
// end, rings its bell when it gets close to you, and lights up at night.
import * as THREE from 'three';
import { Batch } from './build.js';
import { tramBoard } from './textures.js';

const RED = '#b3202a', CREAM = '#efe3c6', DARK = '#1b1b1d', WOOD = '#6b4a30';

export class Tram {
  constructor(scene, quality) {
    this.group = new THREE.Group();
    const body = new Batch(), trim = new Batch(), glass = new Batch(), lit = new Batch();
    const Lb = 8.6, Wb = 2.2;
    body.box(Wb, 1.15, Lb, 0, 1.05, 0, RED);                         // lower panels
    body.box(Wb + 0.04, 0.16, Lb + 0.04, 0, 1.66, 0, CREAM);          // cream belt
    body.box(Wb, 0.25, Lb, 0, 2.86, 0, RED);                          // letterboard
    body.box(Wb + 0.02, 0.08, Lb + 0.02, 0, 2.7, 0, CREAM);
    const roof = new THREE.CylinderGeometry(1.3, 1.3, Lb + 0.3, 18, 1, false, Math.PI - 0.78, 1.56);
    roof.rotateX(Math.PI / 2); roof.scale(1, 0.35, 1); roof.translate(0, 2.6, 0);
    body.geo(roof, CREAM);
    body.box(1.0, 0.25, 4.2, 0, 3.15, 0, '#d9cdb0');                   // clerestory
    for (const e of [-1, 1]) {
      body.box(Wb * 0.92, 2.0, 0.5, 0, 1.7, e * (Lb / 2 + 0.2), RED);  // cab ends
      body.box(Wb * 0.7, 0.2, 0.7, 0, 0.55, e * (Lb / 2 + 0.3), DARK);
      body.box(Wb * 0.2, 0.15, 0.4, 0, 0.42, e * (Lb / 2 + 0.6), '#777');
    }
    // windows: side panes and cab windscreens
    const nWin = 7, ww = (Lb - 0.6) / nWin;
    for (const sx of [-1, 1]) for (let i = 0; i < nWin; i++) {
      const z = -Lb / 2 + 0.3 + ww * (i + 0.5);
      lit.box(0.04, 0.85, ww - 0.18, sx * (Wb / 2 + 0.005), 2.15, z, '#ffffff');
      trim.box(0.06, 0.95, 0.09, sx * (Wb / 2 + 0.01), 2.15, z + ww / 2, WOOD);
    }
    for (const e of [-1, 1]) {
      lit.box(Wb * 0.7, 0.8, 0.04, 0, 2.15, e * (Lb / 2 + 0.46), '#ffffff');
      trim.box(0.08, 0.9, 0.06, 0, 2.15, e * (Lb / 2 + 0.48), WOOD);
      body.box(Wb * 0.95, 0.12, 0.08, 0, 1.68, e * (Lb / 2 + 0.47), CREAM);       // belt across the cab
      body.box(Wb * 0.9, 0.18, 0.3, 0, 0.62, e * (Lb / 2 + 0.55), '#2a2a2a');     // fender
      body.box(Wb * 0.95, 0.1, 0.6, 0, 2.98, e * (Lb / 2 + 0.25), CREAM);         // roof edge over the cab
    }
    for (const sx of [-1, 1]) for (const z of [-2.6, 2.6]) body.box(0.05, 1.9, 1.0, sx * (Wb / 2 + 0.02), 1.55, z, '#5b1015'); // doors
    // bogies and wheels
    for (const e of [-1, 1]) {
      body.box(1.6, 0.4, 2.2, 0, 0.32, e * 2.6, DARK);
      for (const w of [-0.6, 0.6]) for (const sx of [-0.72, 0.72]) body.cyl(0.3, 0.3, 0.12, sx, 0.3, e * 2.6 + w, '#2b2b2b', 14, [0, 0, Math.PI / 2]);
    }
    // trolley pole up to the wire
    trim.box(0.08, 0.08, 4.0, 0, 4.6, 1.0, DARK, [0.62, 0, 0]);
    trim.box(0.4, 0.15, 0.6, 0, 3.32, 2.4, DARK);
    trim.box(0.2, 0.08, 0.2, 0, 5.8, -0.63, DARK);

    const mBody = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.15 });
    this.mLit = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0x3a4048, roughness: 0.15, metalness: 0.5, emissive: 0xffd9a0, emissiveIntensity: 0 });
    this.group.add(body.mesh(mBody), trim.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })), lit.mesh(this.mLit, { cast: false }));

    // destination boards and headlights at both ends
    const board = tramBoard();
    this.boardMat = new THREE.MeshStandardMaterial({ map: board, emissiveMap: board, emissive: 0xffffff, emissiveIntensity: 0.4 });
    this.heads = [];
    for (const e of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.24), this.boardMat);
      b.position.set(0, 2.86, e * (Lb / 2 + 0.47)); if (e < 0) b.rotation.y = Math.PI; this.group.add(b);
      const hm = new THREE.MeshStandardMaterial({ color: 0xfff6dd, emissive: 0xfff1c0, emissiveIntensity: 0.3 });
      const h = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), hm);
      h.position.set(0, 1.25, e * (Lb / 2 + 0.47)); if (e < 0) h.rotation.y = Math.PI; this.group.add(h);
      this.heads.push(hm);
    }
    if (quality.tramLight) {
      this.beam = new THREE.SpotLight(0xfff0c8, 0, 30, 0.5, 0.6, 1.2);
      this.beam.position.set(0, 1.3, -Lb / 2); this.beam.target.position.set(0, 0, -Lb / 2 - 12);
      this.group.add(this.beam, this.beam.target);
    }
    this.group.traverse(o => { if (o.isMesh) o.castShadow = true; });
    scene.add(this.group);

    this.z = -30; this.dir = 1; this.v = 0; this.wait = 0; this.half = Lb / 2 + 0.6;
    this.bellCooldown = 0;
    this.onBell = null;
  }

  update(dt, night, player) {
    const top = 88, speed = 4.2;
    if (this.wait > 0) { this.wait -= dt; this.v = 0; }
    else {
      const ahead = this.dir < 0 ? this.z + top : top - this.z; // distance to the end it's heading for
      const target = ahead < 8 ? Math.max(0.4, speed * ahead / 8) : speed;
      // slow down if someone is standing on the track in front
      const inFront = Math.abs(player.x) < 1.7 && (player.z - this.z) * this.dir > 0 && Math.abs(player.z - this.z) < this.half + 6;
      const want = inFront ? 0 : target;
      this.v += (want - this.v) * Math.min(1, dt * (want < this.v ? 2.4 : 0.8));
      this.z += this.dir * this.v * dt;
      if (Math.abs(this.z) >= top) { this.z = Math.sign(this.z) * top; this.dir *= -1; this.wait = 9; }
      if (inFront && this.bellCooldown <= 0) { this.onBell && this.onBell(1); this.bellCooldown = 5; }
    }
    this.bellCooldown -= dt;
    // a friendly ding when it's about to pass you
    const d = Math.abs(player.z - this.z);
    if (d < 22 && d > 18 && this.v > 1 && this.bellCooldown <= 0) { this.onBell && this.onBell(0.6); this.bellCooldown = 8; }
    this.group.position.set(0, 0, this.z);
    this.group.rotation.y = this.dir < 0 ? 0 : Math.PI;
    this.mLit.emissiveIntensity = 1.6 * THREE.MathUtils.smoothstep(night, 0.35, 1);
    this.boardMat.emissiveIntensity = 0.4 + 1.2 * night;
    this.heads[0].emissiveIntensity = 0.3 + 4 * night; this.heads[1].emissiveIntensity = 0.2 + 1.2 * night;
    if (this.beam) this.beam.intensity = 25 * night;
  }

  // keep the player out of the car body
  push(p, r) {
    const dz = p.z - this.z;
    if (Math.abs(dz) < this.half + r && Math.abs(p.x) < 1.15 + r) {
      const ox = (1.15 + r) - Math.abs(p.x), oz = (this.half + r) - Math.abs(dz);
      if (ox < oz) p.x = Math.sign(p.x || 1) * (1.15 + r);
      else p.z = this.z + Math.sign(dz || 1) * (this.half + r);
    }
  }
}
