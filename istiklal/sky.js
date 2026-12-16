// Day and night from Istanbul's local clock. The sky, sun, fog and street
// lights all read one value, `night` (0 = full day, 1 = full night).
import * as THREE from 'three';

const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });

// Hours since Istanbul midnight, and the day of the year. `?t=21.5` pins the
// clock for testing.
export function istanbulTime() {
  const q = new URLSearchParams(location.search).get('t');
  const p = Object.fromEntries(fmt.formatToParts(new Date()).map(x => [x.type, x.value]));
  const doy = Math.floor((Date.UTC(+p.year, +p.month - 1, +p.day) - Date.UTC(+p.year, 0, 0)) / 864e5);
  const h = q !== null && !isNaN(+q) ? (+q % 24 + 24) % 24 : +p.hour + p.minute / 60 + p.second / 3600;
  return { h, doy, label: (q !== null ? String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.round((h % 1) * 60)).padStart(2, '0') : p.hour + ':' + p.minute) };
}

// Sun height for Istanbul (41° N): day length runs from about 9 h in
// December to 15 h in June, and solar noon is near 13:00 local time.
export function sunState(h, doy) {
  const len = 12.1 + 2.95 * Math.sin(2 * Math.PI * (doy - 80) / 365);
  const noon = 13.0 - 0.13 * Math.sin(4 * Math.PI * (doy - 3) / 365);
  const rise = noon - len / 2, set = noon + len / 2;
  const maxEl = 90 - 41 + 23.44 * Math.sin(2 * Math.PI * (doy - 80) / 365);
  // elevation follows a cosine through the day, scaled so it crosses 0 at sunrise and sunset
  const w = Math.PI / len;
  const c0 = Math.cos(w * (len / 2)), el = maxEl * (Math.cos(w * (h - noon)) - c0) / (1 - c0);
  const elev = THREE.MathUtils.clamp(el, -40, 90);
  // azimuth: east in the morning, south at noon, west at evening
  const az = THREE.MathUtils.clamp((h - noon) / (len / 2 + 2), -1.2, 1.2) * 110;
  const night = THREE.MathUtils.smoothstep(-elev, -4, 7);
  return { elev, az, night, rise, set };
}

function mix(a, b, t) { return new THREE.Color(a).lerp(new THREE.Color(b), t); }

export class Sky {
  constructor(scene, quality) {
    this.scene = scene;
    const geo = new THREE.SphereGeometry(400, 32, 16);
    this.u = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, night: { value: 0 } };
    this.dome = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: this.u, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform vec3 top,mid,bot,sunDir,sunCol; uniform float night; varying vec3 vP;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        void main(){
          float y = vP.y;
          vec3 c = y > 0.0 ? mix(mid, top, pow(smoothstep(0.0, 0.6, y), 0.8)) : mix(mid, bot, smoothstep(0.0, -0.3, y));
          float d = max(dot(vP, sunDir), 0.0);
          c += sunCol * (pow(d, 600.0) * 3.0 + pow(d, 12.0) * 0.35);
          // stars
          vec2 g = floor(vec2(atan(vP.z, vP.x) * 160.0, y * 160.0));
          float s = step(0.996, h(g)) * smoothstep(0.08, 0.4, y) * night;
          c += vec3(s) * (0.6 + 0.4 * h(g + 1.7));
          gl_FragColor = vec4(c, 1.0);
        }`,
    }));
    this.dome.renderOrder = -1;
    scene.add(this.dome);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x554433, 1);
    scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 2);
    this.sun.castShadow = quality.shadows;
    if (quality.shadows) {
      const s = this.sun.shadow; s.mapSize.set(2048, 2048);
      Object.assign(s.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 180 });
      // softer shade: the street in building shadow stays close to the sunlit
      // stretch far away, which the shadow map no longer reaches
      s.intensity = 0.7;
      s.bias = -0.0005; s.normalBias = 0.04;
    }
    scene.add(this.sun, this.sun.target);
    this.moon = new THREE.DirectionalLight(0x8fa3d6, 0.0);
    this.moon.position.set(-40, 80, 30);
    scene.add(this.moon);
    scene.fog = new THREE.Fog(0x000000, 40, 175);
    this.state = null;
  }

  update(focus) {
    const t = istanbulTime();
    const s = sunState(t.h, t.doy);
    this.state = { ...s, label: t.label, h: t.h };
    const n = s.night;
    const dusk = Math.max(0, 1 - Math.abs(s.elev - 2) / 14) * (1 - n * 0.6); // golden hour

    const top = mix('#3f7fd0', '#0a1030', n).lerp(new THREE.Color('#4a5fa0'), dusk * 0.4);
    const midc = mix('#bcd8ee', '#1c2346', n).lerp(new THREE.Color('#f3a36b'), dusk * 0.75);
    const bot = mix('#d9d2c2', '#141828', n);
    this.u.top.value.copy(top); this.u.mid.value.copy(midc); this.u.bot.value.copy(bot); this.u.night.value = n;

    const el = THREE.MathUtils.degToRad(Math.max(s.elev, -10)), az = THREE.MathUtils.degToRad(s.az);
    // the avenue runs roughly north-south, so -z points to Taksim (north)
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
    this.u.sunDir.value.copy(dir);
    this.u.sunCol.value.copy(mix('#fff1d6', '#ff9a50', dusk)).multiplyScalar(1 - n);

    this.sun.color.copy(mix('#fff4e2', '#ffae6b', dusk));
    this.sun.intensity = 2.6 * (1 - n) * THREE.MathUtils.smoothstep(s.elev, -2, 8);
    this.sun.position.copy(focus).addScaledVector(dir, 80);
    this.sun.target.position.copy(focus);
    this.hemi.color.copy(mix('#cfe3ff', '#38467a', n));
    this.hemi.groundColor.copy(mix('#8a7457', '#1a1720', n));
    this.hemi.intensity = THREE.MathUtils.lerp(1.9, 0.42, n);
    this.moon.intensity = 0.35 * n;
    this.scene.fog.color.copy(midc).lerp(bot, 0.3);
    this.dome.position.copy(focus);
    return this.state;
  }
}
