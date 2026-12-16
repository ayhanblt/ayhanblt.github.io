// A small helper that collects boxes and other shapes with a vertex colour,
// then merges them into one mesh per material. One draw call for a whole row
// of buildings keeps the street fast on phones.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const tmpC = new THREE.Color();

function paint(geo, color) {
  const n = geo.attributes.position.count, a = new Float32Array(n * 3);
  tmpC.set(color);
  for (let i = 0; i < n; i++) { a[i * 3] = tmpC.r; a[i * 3 + 1] = tmpC.g; a[i * 3 + 2] = tmpC.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return geo;
}

export class Batch {
  constructor() { this.parts = []; }
  // box centred at (x,y,z) with size (sx,sy,sz); optional rotation (rx,ry,rz)
  box(sx, sy, sz, x, y, z, color, rot) {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    if (rot) { g.rotateX(rot[0] || 0); g.rotateY(rot[1] || 0); g.rotateZ(rot[2] || 0); }
    g.translate(x, y, z);
    this.parts.push(paint(g.index ? g.toNonIndexed() : g, color));
    return this;
  }
  cyl(rt, rb, h, x, y, z, color, seg = 10, rot) {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg);
    if (rot) { g.rotateX(rot[0] || 0); g.rotateY(rot[1] || 0); g.rotateZ(rot[2] || 0); }
    g.translate(x, y, z);
    this.parts.push(paint(g.toNonIndexed(), color));
    return this;
  }
  sphere(r, x, y, z, color, seg = 10, sy = 1) {
    const g = new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.7 | 0));
    g.scale(1, sy, 1); g.translate(x, y, z);
    this.parts.push(paint(g.toNonIndexed(), color));
    return this;
  }
  // a box whose faces show one horizontal slice [u0, u0+du] of the texture
  boxUV(sx, sy, sz, x, y, z, color, u0, du) {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, u0 + uv.getX(i) * du);
    g.translate(x, y, z);
    this.parts.push(paint(g.toNonIndexed(), color));
    return this;
  }
  geo(g, color) { this.parts.push(paint(g.index ? g.toNonIndexed() : g, color)); return this; }
  mesh(material, { cast = true, receive = true } = {}) {
    if (!this.parts.length) return null;
    const g = mergeGeometries(this.parts, false);
    this.parts.forEach(p => p.dispose());
    this.parts = [];
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material);
    m.castShadow = cast; m.receiveShadow = receive;
    m.matrixAutoUpdate = false; m.updateMatrix();
    return m;
  }
}
